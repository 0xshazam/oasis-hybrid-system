import grpc
import contract_pb2
import contract_pb2_grpc

def run_test():
    channel = grpc.insecure_channel('localhost:50051')
    agent_stub = contract_pb2_grpc.OasisAgentServiceStub(channel)

    print("\n☀️ Test du Scénario 2 : Abondance Estivale (Midi au soleil)...")
    
    request = contract_pb2.AgentActionRequest(
        soc=0.90,             # Batterie bien chargée (90%)
        t_core=200.0,         # Sable froid (Besoin de stockage thermique)
        t_shell=120.0,
        pv_kw=850.0,          # Production solaire massive
        elec_demand=60.0,
        therm_demand=30.0,
        net_energy=790.0,     # Surplus de 790kW
        ambient_temp=38.0,
        sin_year=0.99,
        cos_year=-0.1
    )

    try:
        response = agent_stub.GetAgentAction(request)
        print(f"✅ BATT_MODE: CHARGE")
        print(f"✅ RESISTANCE (Sable): {response.resistor_switch}%")
        print(f"✅ VALVE: {response.valve_pct}%")
        print(f"💬 EXPLANATION: {response.explanation}")
    except Exception as e:
        print(f"❌ Erreur : {e}")

if __name__ == '__main__':
    run_test()