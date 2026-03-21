import { useEffect, useRef, useState } from 'react';
import {
  activateLocation,
  fetchDashboardCurrent,
  fetchLocations,
  type ActiveLocation,
  type KPIMetrics,
  type Location,
  type WeatherData,
} from '@/lib/api';

// One streamed data point for the chart
export interface StreamPoint {
  time: string;   // "HH:mm:ss"
  solar: number;
  electrical: number;
  thermal: number;
}

const MAX_POINTS = 60;  // keep last 60 readings (~5 minutes at 5 s/poll)

export function useLiveStream() {
  // rolling chart buffer lives in a ref so it survives re-renders without triggering them
  const bufferRef  = useRef<StreamPoint[]>([]);
  const [points,   setPoints]   = useState<StreamPoint[]>([]);
  const [kpis,     setKpis]     = useState<KPIMetrics | null>(null);
  const [weather,  setWeather]  = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<ActiveLocation | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [switching, setSwitching] = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(true);

  // Initial location list fetch
  useEffect(() => {
    fetchLocations()
      .then(setLocations)
      .catch(() => {/* non-fatal */});
  }, []);

  // Main 5-second polling loop
  useEffect(() => {
    let alive = true;

    const poll = async () => {
      try {
        const data = await fetchDashboardCurrent();

        if (!alive) return;

        // Build new chart point from KPIs
        const now = new Date();
        const timeLabel = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        const newPoint: StreamPoint = {
          time:       timeLabel,
          solar:      data.kpis.solarProduction,
          electrical: data.kpis.electricalDemand,
          thermal:    data.kpis.thermalDemand,
        };

        // Accumulate into rolling buffer
        bufferRef.current = [...bufferRef.current, newPoint].slice(-MAX_POINTS);

        setPoints([...bufferRef.current]);
        setKpis(data.kpis);
        setWeather(data.weather);
        setLocation(data.activeLocation);
        setError(null);
        setLoading(false);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Connection error');
      }
    };

    poll();  // immediate first poll
    const timer = setInterval(poll, 5000);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  // Switch location — calls backend, resets chart buffer
  const switchLocation = async (id: number) => {
    setSwitching(true);
    try {
      await activateLocation(id);
      // Refresh location list
      const locs = await fetchLocations();
      setLocations(locs);
      // Reset chart buffer so the new location starts fresh
      bufferRef.current = [];
      setPoints([]);
    } catch {
      // non-fatal — next poll will update the active location if backend succeeded
    } finally {
      setSwitching(false);
    }
  };

  return { points, kpis, weather, location, locations, error, loading, switching, switchLocation };
}
