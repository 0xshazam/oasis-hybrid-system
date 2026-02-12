// TypeScript types for the Oasis Digital Twin Dashboard

export type EnergyType = 'SOLAR' | 'ELECTRICAL' | 'THERMAL';

export interface EnergyPrediction {
  timestamp: string;
  solarKwh: number;
  electricalKw: number;
  thermalKw: number;
}

export interface WeatherData {
  temperature: number;        // T2M (°C)
  irradiance: number;          // ALLSKY_SFC_SW_DWN (W/m²)
  humidity: number;            // RH2M (%)
  windSpeed: number;           // WS10M (m/s)
}

export interface KPIMetrics {
  solarProduction: number;
  electricalDemand: number;
  thermalDemand: number;
  energyBalance: number;       // surplus (+) or deficit (-)
  efficiency: number;          // percentage
}

export interface SystemStatus {
  kafka: 'connected' | 'disconnected' | 'degraded';
  grpc: 'connected' | 'disconnected' | 'degraded';
  database: 'connected' | 'disconnected' | 'degraded';
  lastUpdate: string;
}

export interface DashboardData {
  current: EnergyPrediction;
  forecast24h: EnergyPrediction[];
  weather: WeatherData;
  kpis: KPIMetrics;
  systemStatus: SystemStatus;
}

export type DashboardMode = 'NORMAL' | 'SIMULATION' | 'HISTORICAL';

export interface SimulationParameters {
  temperature?: number;
  irradiance?: number;
  humidity?: number;
  windSpeed?: number;
  season?: 'WINTER' | 'SPRING' | 'SUMMER' | 'AUTUMN';
  dayType?: 'WEEKDAY' | 'WEEKEND';
}
