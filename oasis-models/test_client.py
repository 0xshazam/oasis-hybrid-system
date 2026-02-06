import grpc
import contract_pb2
import contract_pb2_grpc


def run_sanity_check():
    channel = grpc.insecure_channel('localhost:50051')
    stub = contract_pb2_grpc.OasisModelServiceStub(channel)

    # --- TEST 1: WINTER NIGHT (From CSV Row 2) ---
    print("--- [TEST 1: WINTER NIGHT 1:00 AM] ---")
    req_winter = contract_pb2.DemandRequest(
        ambient_temp=7.46,
        irradiance=0.0,
        humidity=70.43,
        wind_speed=2.28,
        hour=1,
        month=1,
        day_type=contract_pb2.WEEKEND,
        season=contract_pb2.WINTER
    )
    res_winter = stub.PredictVillageDemand(req_winter)
    print(f"Elec: {res_winter.electrical_demand_kw:.2f} kW")
    print(f"Thermal: {res_winter.thermal_demand_kw:.2f} kW")

    # --- TEST 2: SPRING DAY ---
    print("\n--- [TEST 2: SPRING DAY 2:00 PM] ---")
    # Demand
    req_spring = contract_pb2.DemandRequest(
        ambient_temp=22.0,
        irradiance=750.0,
        humidity=40.0,
        wind_speed=3.5,
        hour=14,
        month=4,
        day_type=contract_pb2.WEEKDAY,
        season=contract_pb2.SPRING
    )
    res_spring_d = stub.PredictVillageDemand(req_spring)

    # Solar Production
    req_solar = contract_pb2.SolarRequest(
        irradiance=750.0,
        temperature=22,
        hour=14,
        month=4
    )
    res_spring_p = stub.PredictSolarProduction(req_solar)

    print(f"Solar Prod: {res_spring_p.predicted_kwh:.2f} kWh")
    print(f"Elec Demand: {res_spring_d.electrical_demand_kw:.2f} kW")
    print(f"Thermal Demand: {res_spring_d.thermal_demand_kw:.2f} kW")


if __name__ == '__main__':
    run_sanity_check()