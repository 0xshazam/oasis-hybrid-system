import numpy as np
import gymnasium as gym
from gymnasium import spaces
from stable_baselines3 import PPO
from stable_baselines3.common.vec_env import DummyVecEnv, VecNormalize

class RLAgentService:
    def __init__(self, model_path="models/agent", scaler_path="scalers/vecnorm_best.pkl"):
        print("⏳ [RL-ENGINE] Initializing Agent & Scaler...")
        
        # 1. Create Dummy Env to satisfy VecNormalize requirements
        def make_dummy_env():
            env = gym.make("CartPole-v1")
            env.observation_space = spaces.Box(
                low=-np.inf, high=np.inf, shape=(10,), dtype=np.float32
            )
            return env

        try:
            # 2. Load the Scaler
            env_dummy = DummyVecEnv([make_dummy_env])
            self.env_norm = VecNormalize.load(scaler_path, env_dummy)
            self.env_norm.training = False
            self.env_norm.norm_reward = False
            
            # 3. Load the Model
            self.model = PPO.load(model_path)
            print("✅ [RL-ENGINE] Model & Scaler loaded successfully!")
        except Exception as e:
            print(f"❌ [RL-ENGINE] CRITICAL ERROR: {e}")

    def _decode_actions(self, raw: list) -> dict:
        """Internal helper to turn raw floats into physical units."""
        flow_batt_raw, resistor_raw, valve_raw = raw
        return {
            "flow_batt_kw": round(flow_batt_raw * 700, 1),
            "batt_mode": "DÉCHARGE" if flow_batt_raw < 0 else "CHARGE",
            "resistor_pct": round((resistor_raw + 1.0) / 2.0 * 100, 1),
            "valve_pct": round((valve_raw + 1.0) / 2.0 * 100, 1),
        }

    def get_decision(self, sensors: dict) -> dict:
        """Main method called by server.py to get the energy strategy."""
        # Ensure exact order of the 10-feature observation vector
        obs = np.array([[
            sensors["SOC"],
            sensors["T_core"],
            sensors["T_shell"],
            sensors["PV_kw"],
            sensors["Elec_demand"],
            sensors["Heat_demand"],
            sensors["Net_Energy"],
            sensors["Ambient_Temp"],
            sensors["sin_year"],
            sensors["cos_year"],
        ]], dtype=np.float32)

        # 1. Normalize the inputs using the loaded scaler
        obs_normalized = self.env_norm.normalize_obs(obs)
        
        # 2. Predict the action (deterministic=True for stable control)
        raw_action, _ = self.model.predict(obs_normalized, deterministic=True)
        
        # 3. Process output (raw_action[0] because of the batch dimension)
        raw_list = raw_action[0].tolist()
        decoded = self._decode_actions(raw_list)

        return {
            "raw": raw_list,
            "decoded": decoded,
            "sensors": sensors,
        }

# --- Local Test Block ---
if __name__ == "__main__":
    service = RLAgentService()
    test_sensors = {
        "SOC": 0.23, "T_core": 350.0, "T_shell": 210.0,
        "PV_kw": 0.0, "Elec_demand": 80.0, "Heat_demand": 120.0,
        "Net_Energy": -80.0, "Ambient_Temp": -5.0,
        "sin_year": -0.9, "cos_year": 0.1,
    }
    result = service.get_decision(test_sensors)
    print(f"Raw     : {result['raw']}")
    print(f"Decoded : {result['decoded']}")