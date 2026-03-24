import grpc
import contract_pb2
import contract_pb2_grpc

def run_test():
    # 1. Connect to the Oasis Brain running in Docker
    channel = grpc.insecure_channel('localhost:50051')
    
    # 2. Create the stubs (The "Phones" to call the services)
    model_stub = contract_pb2_grpc.OasisModelServiceStub(channel)
    agent_stub = contract_pb2_grpc.OasisAgentServiceStub(channel)

    print("--- [CONNECTING TO OASIS ENGINE] ---")

    # --- TEST 1: AGENT DECISION (The Brain + Mistral Voice) ---
    print("\n🧠 Testing Agent (Scenario: Nuit d'hiver critique)...")
    agent_request = contract_pb2.AgentActionRequest(
        soc=0.23,             # 23% SOC
        t_core=350.0,         # 350°C (Normal)
        t_shell=210.0,
        pv_kw=0.0,            # It's night
        elec_demand=80.0,
        therm_demand=120.0,
        net_energy=-80.0,
        ambient_temp=-5.0,
        sin_year=-0.9,
        cos_year=0.1
    )
    
    try:
        response = agent_stub.GetAgentAction(agent_request)
        print(f"✅ ACTION: {response.flow_batt} kW")
        print(f"✅ RESISTOR: {response.resistor_switch}%")
        print(f"✅ VALVE: {response.valve_pct}%")
        print(f"💬 EXPLANATION: {response.explanation}")
    except Exception as e:
        print(f"❌ Agent Error: {e}")

    # --- TEST 2: SOLAR PREDICTION ---
    print("\n☀️ Testing Solar Prediction...")
    solar_req = contract_pb2.SolarRequest(irradiance=800, temperature=25, hour=12, month=6)
    try:
        solar_res = model_stub.PredictSolarProduction(solar_req)
        print(f"✅ Predicted Solar: {solar_res.predicted_kwh:.2f} kWh")
    except Exception as e:
        print(f"❌ Solar Error: {e}")

if __name__ == '__main__':
    run_test()