# ==========================================
# Fichier : translator.py
# Rôle : Traduire les décisions de l'IA en langage naturel
# ==========================================

from langchain_ollama import ChatOllama
from langchain_core.prompts import FewShotPromptTemplate, PromptTemplate

class LangChainTranslator:
    def __init__(self):
        print("⏳ Connexion au modèle linguistique Mistral via Docker...")
        # L'URL pointe vers le service 'ollama' du docker-compose
        self.llm = ChatOllama(
            model="mistral", 
            temperature=0.0, 
            base_url="http://ollama:11434"
        )
        
        # ── 1. Les 4 exemples Few-Shot (Identiques à ton document)
        self.exemples = [
            {
                "situation": "SOC=23%, PV=0kW (nuit), T_core=350°C (normal), déficit=-80kW | DÉCHARGE -700kW, résistance=100%, vanne=21.3%",
                "explication": "L'agent décharge la batterie au maximum à -700kW car le SOC est critique à 23% et la production solaire est nulle cette nuit, tout en limitant le chauffage à 21.3% pour préserver l'énergie restante.",
            },
            {
                "situation": "SOC=90%, PV=850kW (jour d'été), T_core=200°C (froid), surplus=790kW | CHARGE +595kW, résistance=85%, vanne=10%",
                "explication": "L'agent profite du surplus solaire de 790kW pour charger la batterie à 595kW et chauffer la batterie à sable via la résistance à 85%, la demande en chauffage étant faible.",
            },
            {
                "situation": "SOC=100%, PV=920kW, T_core=745°C (danger > 700°C), surplus=865kW | CHARGE 0kW, résistance=0%, vanne=95%",
                "explication": "L'agent arrête la charge et coupe la résistance car la batterie est pleine à 100% et le sable atteint 745°C — proche de la limite structurelle — tout en ouvrant la vanne à 95% pour dissiper la chaleur.",
            },
            {
                "situation": "SOC=95%, PV=40kW (matin d'hiver), T_core=580°C (chaud, normal), déficit=-30kW | DÉCHARGE -150kW, résistance=0%, vanne=80%",
                "explication": "L'agent effectue une décharge modérée de -150kW car la batterie est bien chargée à 95%, et ouvre la vanne à 80% pour extraire la chaleur stockée dans le sable à 580°C afin de couvrir la demande thermique.",
            },
        ]

        # ── 2. Configuration du Prompt
        self.exemple_template = PromptTemplate(
            input_variables=["situation", "explication"],
            template="Situation : {situation}\nExplication : {explication}"
        )

        self.prompt = FewShotPromptTemplate(
            examples=self.exemples,
            example_prompt=self.exemple_template,
            prefix="""Tu es un traducteur technique pour un micro-réseau hybride isolé à Khénifra, Maroc.
RÈGLES : T_core > 700°C = danger. SOC < 20% = critique. Décris UNIQUEMENT la décision et le POURQUOI.\n""",
            suffix="Situation : SOC={soc}%, PV={pv}kW, T_core={t_core}, énergie={energie} | {batt_mode} {flow_batt}kW, résistance={resistor}%, vanne={valve}%\nExplication :",
            input_variables=["soc", "pv", "t_core", "energie", "batt_mode", "flow_batt", "resistor", "valve"]
        )

        self.traducteur = self.prompt | self.llm
        print("✅ Modèle Mistral connecté !")

    def generer_explication(self, sensors: dict, decoded_actions: dict) -> str:
        """Fonction appelée par server.py"""
        try:
            net = sensors.get("Net_Energy", 0)
            energie_label = f"surplus={net}kW" if net > 0 else f"déficit={net}kW"

            t_core = sensors.get("T_core", 0)
            if t_core < 200: t_statut = "(froid)"
            elif t_core < 500: t_statut = "(normal)"
            elif t_core < 700: t_statut = "(chaud, surveiller)"
            else: t_statut = "(DANGER > 700°C)"

            reponse = self.traducteur.invoke({
                "soc"      : round(sensors.get("SOC", 0) * 100, 1),
                "pv"       : sensors.get("PV_kw", 0),
                "t_core"   : f"{t_core}°C {t_statut}",
                "energie"  : energie_label,
                "batt_mode": decoded_actions.get("batt_mode"),
                "flow_batt": decoded_actions.get("flow_batt_kw"),
                "resistor" : decoded_actions.get("resistor_pct"),
                "valve"    : decoded_actions.get("valve_pct"),
            })
            return reponse.content.strip()
        except Exception as e:
            return f"Erreur XAI : {str(e)}"