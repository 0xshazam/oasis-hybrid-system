import { fetchDashboardCurrent, fetchForecast, type DashboardCurrentData, type ForecastEntry } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export interface DashboardData {
  kpis: DashboardCurrentData['kpis'];
  weather: DashboardCurrentData['weather'];
  systemStatus: DashboardCurrentData['systemStatus'];
  forecast24h: ForecastEntry[];
}

/**
 * React Query hook for fetching dashboard data
 * Combines current data (KPIs, weather, status) with 24-hour forecast
 * Auto-refreshes every 30 seconds
 */
export function useDashboardData() {
  return useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async (): Promise<DashboardData> => {
      // Fetch both endpoints in parallel
      const [current, forecast] = await Promise.all([
        fetchDashboardCurrent(),
        fetchForecast()
      ]);
      
      return {
        kpis: current.kpis,
        weather: current.weather,
        systemStatus: current.systemStatus,
        forecast24h: forecast
      };
    },
    refetchInterval: 8000, // Refresh every 8 seconds
    staleTime: 6000, // Consider data stale after 6 seconds
    retry: 3, // Retry failed requests up to 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchIntervalInBackground: false // Only refresh when tab is active
  });
}