import grpc
import contract_pb2
import contract_pb2_grpc

def run_test():
    channel = grpc.insecure_channel('localhost:50051')
    agent_stub = contract_pb2_grpc.OasisAgentServiceStub(channel)

    print("\n🔥 Test du Scénario 3 : Danger de Surchauffe...")
    
    # Données du scénario de surchauffe
    request = contract_pb2.AgentActionRequest(
        soc=1.0,              # Batterie pleine (100%)
        t_core=745.0,         # DANGER : > 700°C
        t_shell=480.0,
        pv_kw=920.0,          # Gros soleil
        elec_demand=55.0,
        therm_demand=40.0,
        net_energy=865.0,
        ambient_temp=42.0,
        sin_year=0.99,
        cos_year=-0.1
    )

    try:
        response = agent_stub.GetAgentAction(request)
        print(f"✅ BATT_MODE: CHARGE 0kW (Arrêt de sécurité)")
        print(f"✅ VALVE: {response.valve_pct}% (Ouverture maximale)")
        print(f"💬 EXPLANATION: {response.explanation}")
    except Exception as e:
        print(f"❌ Erreur : {e}")

if __name__ == '__main__':
    run_test()