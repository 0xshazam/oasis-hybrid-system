/**
 * API Client for Oasis Digital Twin Dashboard
 * Handles all HTTP requests to the backend API
 */

const API_BASE = 'http://localhost:8080/api/dashboard';

export interface KPIMetrics {
  solarProduction: number;
  electricalDemand: number;
  thermalDemand: number;
  efficiency: number;
}

export interface WeatherData {
  temperature: number;
  irradiance: number;
  humidity: number;
  windSpeed: number;
}

export interface SystemStatus {
  kafka: 'connected' | 'disconnected' | 'degraded';
  grpc: 'connected' | 'disconnected' | 'degraded';
  database: 'connected' | 'disconnected' | 'degraded';
  lastUpdate: string;
}

export interface DashboardCurrentData {
  kpis: KPIMetrics;
  weather: WeatherData;
  systemStatus: SystemStatus;
}

export interface ForecastEntry {
  timestamp: string;
  solarKwh: number;
  electricalKw: number;
  thermalKw: number;
}

/**
 * Fetch current dashboard data (KPIs, weather, system status)
 */
export async function fetchDashboardCurrent(): Promise<DashboardCurrentData> {
  const response = await fetch(`${API_BASE}/current`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * Fetch 24-hour energy forecast
 */
export async function fetchForecast(): Promise<ForecastEntry[]> {
  const response = await fetch(`${API_BASE}/forecast`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch forecast: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * Fetch current weather data
 */
export async function fetchWeather(): Promise<WeatherData> {
  const response = await fetch(`${API_BASE}/weather`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch weather: ${response.statusText}`);
  }
  
  return response.json();
}
