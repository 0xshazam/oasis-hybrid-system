/**
 * API Client for Oasis Digital Twin Dashboard
 * Handles all HTTP requests to the backend API
 */

const API_BASE       = 'http://localhost:8080/api/dashboard';
const LOCATIONS_BASE = 'http://localhost:8080/api/locations';

// ─── Dashboard types ───────────────────────────────────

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

export interface ActiveLocation {
  id: number | null;
  name: string;
  latitude: number;
  longitude: number;
}

export interface DashboardCurrentData {
  kpis: KPIMetrics;
  weather: WeatherData;
  systemStatus: SystemStatus;
  activeLocation: ActiveLocation;
}

export interface ForecastEntry {
  timestamp: string;
  solarKwh: number;
  electricalKw: number;
  thermalKw: number;
}

// ─── Location type ──────────────────────────────────────

export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  active: boolean;
}

// ─── Dashboard fetches ──────────────────────────────────

export async function fetchDashboardCurrent(): Promise<DashboardCurrentData> {
  const res = await fetch(`${API_BASE}/current`);
  if (!res.ok) throw new Error(`Failed to fetch dashboard: ${res.statusText}`);
  return res.json();
}

export async function fetchForecast(): Promise<ForecastEntry[]> {
  const res = await fetch(`${API_BASE}/forecast`);
  if (!res.ok) throw new Error(`Failed to fetch forecast: ${res.statusText}`);
  return res.json();
}

// ─── Location fetches ────────────────────────────────────

export async function fetchLocations(): Promise<Location[]> {
  const res = await fetch(LOCATIONS_BASE);
  if (!res.ok) throw new Error(`Failed to fetch locations: ${res.statusText}`);
  return res.json();
}

export async function activateLocation(id: number): Promise<Location> {
  const res = await fetch(`${LOCATIONS_BASE}/${id}/activate`, { method: 'PUT' });
  if (!res.ok) throw new Error(`Failed to activate location: ${res.statusText}`);
  return res.json();
}
