import grpc
from concurrent import futures
import joblib
import numpy as np
import xgboost  # REQUIRED to unpickle the models!
import contract_pb2
import contract_pb2_grpc
import numpy as np
from services.rl_agent import RLAgentService
from services.translator import LangChainTranslator

class OasisMultiService(contract_pb2_grpc.OasisModelServiceServicer, contract_pb2_grpc.OasisAgentServiceServicer):
    def __init__(self):
        print("--- [INITIALIZING OASIS AI ENGINE] ---")
        try:
            # Load models
            self.solar_model = joblib.load('models/Solar.pkl')
            self.elec_model = joblib.load('models/Elec_Village.pkl')
            self.therm_model = joblib.load('models/Thermal_Village.pkl')

            # Load scalers ONLY for Demand models
            self.x_scaler_demand = joblib.load('scalers/x_scaler.pkl')
            self.y_scaler_elec = joblib.load('scalers/y_scaler_elec.pkl')
            self.y_scaler_therm = joblib.load('scalers/y_scaler_therm.pkl')
            print("--- [MODELS & DEMAND SCALERS LOADED SUCCESSFULLY] ---")

            # Load the Agent
            self.agent = RLAgentService(model_path="models/agent/", scaler_path="scalers/vecnorm_best.pkl")
            # Load the Translator (Mistral 7B)
            self.translator = LangChainTranslator()
            print("--- [OASIS BRAIN & VOICE LOADED] ---")
        except Exception as e:
            print(f"CRITICAL ERROR LOADING MODELS: {e}")

    def PredictSolarProduction(self, request, context):
        # RAW DATA - No scaling for Solar
        raw_features = np.array([[request.irradiance, request.temperature, request.hour, request.month]])
        prediction = self.solar_model.predict(raw_features)[0]

        print(f"Solar Request -> {prediction:.2f} kWh")
        return contract_pb2.SolarResponse(predicted_kwh=float(prediction))

    def PredictVillageDemand(self, request, context):
        # A. Calculate Cyclical Features (Hour and Month)
        hr_sin = np.sin(2 * np.pi * request.hour / 24.0)
        hr_cos = np.cos(2 * np.pi * request.hour / 24.0)
        mo_sin = np.sin(2 * np.pi * (request.month - 1) / 12.0)
        mo_cos = np.cos(2 * np.pi * (request.month - 1) / 12.0)

        # B. Map DayType and Weekend flag
        # WEEKDAY=1, WEEKEND=2 in .proto
        is_weekend = 1 if request.day_type == 2 else 0
        dow = 6 if is_weekend else 0  # Simplified mapping

        # C. One-Hot Encoding for Seasons (autumn, spring, summer, winter)
        # Proto: WINTER=1, SPRING=2, SUMMER=3, AUTUMN=4
        s_autumn = 1 if request.season == 4 else 0
        s_spring = 1 if request.season == 2 else 0
        s_summer = 1 if request.season == 3 else 0
        s_winter = 1 if request.season == 1 else 0

        # D. Construct the 14-feature vector (EXACT ORDER FROM Models.pdf)
        # ['T2M', 'ALLSKY_SFC_SW_DWN', 'RH2M', 'WS10M', 'dow', 'is_weekend',
        #  'hr_sin', 'hr_cos', 'mo_sin', 'mo_cos', 's_autumn', 's_spring', 's_summer', 's_winter']
        full_features = np.array([[
            request.ambient_temp,
            request.irradiance,  # Ensure you added this to DemandRequest in .proto!
            request.humidity,
            request.wind_speed,
            dow,
            is_weekend,
            hr_sin, hr_cos,
            mo_sin, mo_cos,
            s_autumn, s_spring, s_summer, s_winter
        ]])

        # 1. Scale inputs using the 14-feature MinMaxScaler
        scaled_features = self.x_scaler_demand.transform(full_features)

        # 2. Predict (returns normalized values between 0 and 1)
        # elec_scaled = self.elec_model.predict(scaled_features)[0]
        # therm_scaled = self.therm_model.predict(scaled_features)[0]
        final_elec = self.elec_model.predict(scaled_features)[0]
        final_therm = self.therm_model.predict(scaled_features)[0]

        # 3. Inverse Scale back to real-world kW
        # final_elec = self.y_scaler_elec.inverse_transform([[elec_scaled]])[0][0]
        # final_therm = self.y_scaler_therm.inverse_transform([[therm_scaled]])[0][0]

        print(f"Demand Prediction: {final_elec:.2f} kW Elec, {final_therm:.2f} kW Therm")

        return contract_pb2.DemandResponse(
            electrical_demand_kw=float(final_elec),
            thermal_demand_kw=float(final_therm)
        )
    def GetAgentAction(self, request, context):
        print(f"--- [RL INFERENCE] Processing request for SOC: {request.soc:.2f} ---")
        
        # 1. Prepare the sensor dictionary for the agent
        sensors = {
            "SOC": request.soc,
            "T_core": request.t_core,
            "T_shell": request.t_shell,
            "PV_kw": request.pv_kw,
            "Elec_demand": request.elec_demand,
            "Heat_demand": request.therm_demand,
            "Net_Energy": request.net_energy,
            "Ambient_Temp": request.ambient_temp,
            "sin_year": request.sin_year,
            "cos_year": request.cos_year
        }
        
        try:
            # 2. Call the agent (now uses self.agent and get_decision)
            result = self.agent.get_decision(sensors) 
            
            # 3. Call the translator (now uses self.translator and generer_explication)
            explanation = self.translator.generer_explication(sensors, result["decoded"])
            
            print(f"✅ Decision: {result['decoded']['batt_mode']} | Explanation generated.")
            
            return contract_pb2.AgentActionResponse(
                flow_batt=float(result["decoded"]["flow_batt_kw"]),
                resistor_switch=float(result["decoded"]["resistor_pct"]),
                valve_pct=float(result["decoded"]["valve_pct"]),
                explanation=explanation
            )
        except Exception as e:
            print(f"❌ Error during agent inference: {e}")
            context.set_details(str(e))
            context.set_code(grpc.StatusCode.INTERNAL)
            return contract_pb2.AgentActionResponse()


def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    # We register BOTH services to the same server
    engine = OasisMultiService()
    contract_pb2_grpc.add_OasisModelServiceServicer_to_server(engine, server)
    contract_pb2_grpc.add_OasisAgentServiceServicer_to_server(engine, server)
    server.add_insecure_port('[::]:50051')
    print("Oasis Multi-Service Engine standing by on port 50051")
    server.start()
    server.wait_for_termination()


if __name__ == '__main__':
    serve()