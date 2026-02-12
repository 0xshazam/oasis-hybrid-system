import { EnergyBalanceGauge } from '@/components/dashboard/EnergyBalanceGauge';
import { KPICard } from '@/components/dashboard/KPICard';
import { PredictionChart } from '@/components/dashboard/PredictionChart';
import { SystemStatus } from '@/components/dashboard/SystemStatus';
import { WeatherWidget } from '@/components/dashboard/WeatherWidget';
import { ModeToggle } from '@/components/mode-toggle';
import { useDashboardData } from '@/hooks/useDashboardData';
import { Activity, AlertCircle, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data, isLoading, error, isFetching } = useDashboardData();

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0B132B] dark:via-[#1C2541] dark:to-[#0B132B] p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#00D4FF] mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg">Loading Dashboard Data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0B132B] dark:via-[#1C2541] dark:to-[#0B132B] p-6 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Failed to Load Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error.message}</p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Make sure the backend server is running on <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">localhost:8080</code>
          </p>
        </div>
      </div>
    );
  }

  // Extract data (guaranteed to exist after loading/error checks)
  const { forecast24h, weather, kpis, systemStatus } = data!;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-slate-100 dark:from-[#0A1628] dark:via-[#152238] dark:to-[#0A1628] p-6">
      {/* Premium Modern Header */}
      <header className="mb-10">
        <div className="relative backdrop-blur-2xl bg-gradient-to-r from-white/50 via-white/40 to-white/50 dark:from-[#152238]/50 dark:via-[#1A2942]/40 dark:to-[#152238]/50 border border-gray-300/60 dark:border-[#2D3D69]/60 rounded-3xl p-8 shadow-2xl shadow-black/5 dark:shadow-black/30 overflow-hidden">
          {/* Subtle accent gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-blue-500/5 to-red-500/5 pointer-events-none" />
          
          <div className="relative flex items-center justify-between">
            {/* Left: Brand Section */}
            <div className="flex items-center gap-6">
              {/* Logo with gradient border */}
              <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 via-blue-500/20 to-red-500/20 p-[2px]">
                <div className="flex items-center justify-center w-full h-full rounded-2xl bg-white/90 dark:bg-[#152238]/90 backdrop-blur-xl">
                  <span className="text-4xl">🌴</span>
                </div>
              </div>
              
              {/* Title & Tagline */}
              <div>
                <div className="flex items-baseline gap-3">
                  <h1 className="text-5xl font-extrabold tracking-tight leading-none">
                    <span className="bg-gradient-to-r from-amber-500 via-blue-500 to-red-500 bg-clip-text text-transparent">
                      OASIS
                    </span>
                  </h1>
                  <span className="text-2xl font-light text-gray-600 dark:text-gray-300 tracking-wide">Digital Twin</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 tracking-widest uppercase font-medium">
                  Hybrid Village Energy Management System
                </p>
              </div>
            </div>

            {/* Right: Status & Controls */}
            <div className="flex items-center gap-6">
              {/* Live Indicator */}
              <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 dark:from-emerald-600/15 dark:to-emerald-700/10 border border-emerald-500/30 dark:border-emerald-600/30 shadow-lg shadow-emerald-500/20">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500 rounded-full blur-sm animate-pulse opacity-60" />
                  <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-300 relative animate-pulse" />
                </div>
                <div>
                  <div className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60 font-semibold uppercase tracking-widest">Status</div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 tracking-wide">LIVE</div>
                </div>
              </div>

              {/* Time Display */}
              <div className="px-5 py-3 rounded-2xl bg-white/60 dark:bg-[#152238]/60 border border-gray-300/50 dark:border-[#2D3D69]/50 backdrop-blur-xl shadow-lg">
                <div className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-widest mb-1">Current Time</div>
                <div className="text-sm text-gray-800 dark:text-gray-200 font-bold tabular-nums tracking-tight">
                  {new Date().toLocaleString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </div>
              </div>

              {/* Sync Status */}
              {isFetching && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-500/10 dark:bg-blue-600/10 border border-blue-500/30 dark:border-blue-600/30 backdrop-blur-xl shadow-lg shadow-blue-500/10">
                  <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-300 animate-spin" />
                  <span className="text-xs font-bold text-blue-700 dark:text-blue-300 tracking-wide">SYNC</span>
                </div>
              )}

              {/* Theme Toggle */}
              <ModeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* KPI Cards Row */}
        <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Solar Production"
            value={kpis.solarProduction}
            unit="kWh"
            type="solar"
            trend={12}
            status="normal"
          />
          <KPICard
            title="Electrical Demand"
            value={kpis.electricalDemand}
            unit="kW"
            type="electrical"
            trend={-5}
            status="normal"
          />
          <KPICard
            title="Thermal Demand"
            value={kpis.thermalDemand}
            unit="kW"
            type="thermal"
            trend={3}
            status="normal"
          />
          <KPICard
            title="System Efficiency"
            value={kpis.efficiency}
            unit="%"
            type="solar"
            trend={2}
            status="normal"
          />
        </div>

        {/* Main Prediction Chart */}
        <div className="lg:col-span-4">
          <PredictionChart 
            data={forecast24h} 
            title="24-Hour Energy Forecast"
            height={350}
          />
        </div>

        {/* Second Row: Smaller Charts */}
        <div className="lg:col-span-2">
          <PredictionChart 
            data={forecast24h.slice(0, 12)} 
            title="Solar Production - 12h"
            height={250}
          />
        </div>

        <div className="lg:col-span-2">
          <PredictionChart 
            data={forecast24h.slice(0, 12)} 
            title="Electrical Demand - 12h"
            height={250}
          />
        </div>

        {/* Bottom Row */}
        <div className="lg:col-span-2">
          <WeatherWidget weather={weather} />
        </div>

        <div className="lg:col-span-1">
          <SystemStatus status={systemStatus} />
        </div>

        <div className="lg:col-span-1">
          <EnergyBalanceGauge 
            production={kpis.solarProduction}
            demand={kpis.electricalDemand + kpis.thermalDemand}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-xs text-gray-600 dark:text-gray-500">
        <p>OASIS Hybrid Energy Orchestrator v0.1 | Digital Twin Mode</p>
      </footer>
    </div>
  );
}
