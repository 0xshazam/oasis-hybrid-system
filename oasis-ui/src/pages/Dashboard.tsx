import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EnergyBalanceGauge } from '@/components/dashboard/EnergyBalanceGauge';
import { SystemStatus } from '@/components/dashboard/SystemStatus';
import { ModeToggle } from '@/components/mode-toggle';
import { useLiveStream } from '@/hooks/useLiveStream';
import { getEnergyColor } from '@/lib/utils';

import {
  Activity,
  AlertCircle,
  FlaskConical,
  Loader2,
  MapPin,
  Navigation,
  Sun,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

/* ═══════════════════════════════════════════════════════════
   Card style — reusable class strings
   ═══════════════════════════════════════════════════════════ */
const cardClass = 'backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-blue-900/20 transition-all duration-300';
const chartTickStyle = { fill: 'rgba(148,163,184,0.7)', fontSize: 10, fontFamily: 'Inter' };
const tooltipStyle = { background: '#1A2942', border: '1px solid rgba(45,61,105,0.6)', borderRadius: 10, fontSize: 12, fontFamily: 'Inter' };

/* ═══════════════════════════════════════════════════════════
   Chart Gradient Defs
   ═══════════════════════════════════════════════════════════ */
function ChartGradients() {
  return (
    <defs>
      <linearGradient id="gSolar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
        <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.03} />
      </linearGradient>
      <linearGradient id="gElec" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.03} />
      </linearGradient>
      <linearGradient id="gTherm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
        <stop offset="95%" stopColor="#EF4444" stopOpacity={0.03} />
      </linearGradient>
    </defs>
  );
}

/* ═══════════════════════════════════════════════════════════
   KPI Card
   ═══════════════════════════════════════════════════════════ */
function KPICard({
  label, value, unit, type, icon: Icon,
}: {
  label: string; value: number; unit: string;
  type: 'solar' | 'electrical' | 'thermal'; icon: React.ElementType;
}) {
  const color = getEnergyColor(type);
  return (
    <Card className={`group relative overflow-hidden ${cardClass} hover:-translate-y-0.5`}>
      {/* Accent bar */}
      <div className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`, boxShadow: `0 2px 12px ${color}40` }} />
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">{label}</span>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
            <Icon className="h-4 w-4" style={{ color }} />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold tracking-tight" style={{ color }}>{value.toFixed(2)}</span>
          <span className="text-sm font-medium text-gray-500">{unit}</span>
        </div>
      </CardContent>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════
   Weather row item
   ═══════════════════════════════════════════════════════════ */
function WeatherRow({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-gray-100/80 dark:bg-white/5 hover:bg-gray-200/80 dark:hover:bg-white/8 transition-colors">
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4" style={{ color }} />
        <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <span className="text-sm font-bold text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Main Dashboard
   ═══════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const { points, kpis, weather, location, locations, error, loading, switching, switchLocation } = useLiveStream();

  const solarData   = points.map(p => ({ time: p.time, solar: p.solar }));
  const demandData  = points.map(p => ({ time: p.time, electrical: p.electrical, thermal: p.thermal }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-slate-100 dark:from-[#0A1628] dark:via-[#101d33] dark:to-[#0A1628] font-['Inter']">
      <div className="max-w-[1480px] mx-auto px-5 py-5 space-y-5">

        {/* ═══════ HEADER ═══════ */}
        <header className="relative overflow-hidden backdrop-blur-2xl bg-gradient-to-r from-white/60 via-white/40 to-white/60 dark:from-[#152238]/60 dark:via-[#1A2942]/50 dark:to-[#152238]/60 border border-gray-200/60 dark:border-[#2D3D69]/50 rounded-2xl px-6 py-4 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-cyan-500/5 pointer-events-none" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            {/* Brand + Active Site (inline) */}
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                <Activity className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">OASIS</h1>
                  <span className="text-base font-light text-gray-500 dark:text-gray-400">Digital Twin</span>
                </div>
                {location ? (
                  <p className="text-[10px] text-gray-500 dark:text-gray-500 tracking-wide mt-0.5 flex items-center gap-1.5">
                    <Navigation className="h-3 w-3 text-emerald-400" />
                    <span className="font-semibold text-emerald-500 dark:text-emerald-400">{location.name}</span>
                    <span className="text-gray-400">·</span>
                    <span className="font-mono">{location.latitude.toFixed(4)}° N, {Math.abs(location.longitude).toFixed(4)}° W</span>
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-500 dark:text-gray-500 tracking-[0.2em] uppercase mt-0.5">Real-Time Energy Intelligence · Morocco</p>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span className="text-[10px] font-bold text-emerald-400 tracking-[0.15em]">LIVE</span>
              </div>
              <Button variant="outline" size="sm" className="border-gray-300 dark:border-[#2D3D69]/60 hover:bg-blue-500/10 hover:border-blue-400/30 hover:text-blue-400 transition-all" asChild>
                <a href="/simulation"><FlaskConical className="h-3.5 w-3.5 mr-1.5" />Simulation</a>
              </Button>
              <ModeToggle />
            </div>
          </div>
        </header>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error} — retrying every 5s…
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center h-40 gap-3 text-gray-400">
            <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
            <span className="text-sm">Connecting to live stream…</span>
          </div>
        )}

        {!loading && kpis && (
          <>
            {/* ═══ ROW 1 — KPI Cards ═══ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <KPICard label="Solar Production"  value={kpis.solarProduction}  unit="kWh" type="solar"      icon={Sun} />
              <KPICard label="Electrical Demand"  value={kpis.electricalDemand} unit="kW"  type="electrical" icon={Zap} />
              <KPICard label="Thermal Demand"     value={kpis.thermalDemand}    unit="kW"  type="thermal"    icon={Thermometer} />
            </div>

            {/* ═══ ROW 2 — Large Streaming Chart ═══ */}
            <Card className={cardClass}>
              <CardHeader className="pb-1">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold text-gray-900 dark:text-gray-100">Live Energy Stream</CardTitle>
                  <Badge variant="outline" className="text-[10px] font-mono border-gray-300 dark:border-[#2D3D69]/60">{points.length} samples</Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-4 pt-2">
                {points.length < 2 ? (
                  <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400">
                    <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
                    <p className="text-sm">Accumulating data points…</p>
                    <p className="text-xs text-gray-500">Lines will appear after 2+ readings</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={points}>
                      <ChartGradients />
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,61,105,0.3)" vertical={false} />
                      <XAxis dataKey="time" tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" interval={Math.max(0, Math.floor(points.length / 8))} />
                      <YAxis tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" width={40} domain={[0, 'auto']}
                        label={{ value: 'kW / kWh', angle: -90, position: 'insideLeft', style: { fill: 'rgba(148,163,184,0.5)', fontSize: 11 } }} />
                      <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
                      <Legend wrapperStyle={{ paddingTop: 10, fontSize: 11, fontFamily: 'Inter', color: 'rgba(148,163,184,0.8)' }} iconType="circle" iconSize={8} />
                      <Area isAnimationActive={false} type="monotone" dataKey="solar"      stroke="#F59E0B" strokeWidth={2.5} fill="url(#gSolar)" name="Solar (kWh)"    dot={false} />
                      <Area isAnimationActive={false} type="monotone" dataKey="electrical" stroke="#3B82F6" strokeWidth={2.5} fill="url(#gElec)"  name="Elec. (kW)"     dot={false} />
                      <Area isAnimationActive={false} type="monotone" dataKey="thermal"    stroke="#EF4444" strokeWidth={2.5} fill="url(#gTherm)" name="Thermal (kW)"   dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* ═══ ROW 3 — Two half-width charts ═══ */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Solar detail */}
              <Card className={cardClass}>
                <CardHeader className="pb-1">
                  <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100">Solar Production · Detail</CardTitle>
                </CardHeader>
                <CardContent className="pb-3 pt-2">
                  {solarData.length < 2 ? (
                    <div className="flex flex-col items-center justify-center h-44 gap-2 text-gray-400">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                      <p className="text-xs">Accumulating data points…</p>
                      <p className="text-[10px] text-gray-500">Lines will appear after 2+ readings</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={solarData}>
                        <ChartGradients />
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,61,105,0.3)" vertical={false} />
                        <XAxis dataKey="time" tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" interval={Math.max(0, Math.floor(solarData.length / 6))} />
                        <YAxis tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" width={35} domain={[0, 'auto']} />
                        <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
                        <Area isAnimationActive={false} type="monotone" dataKey="solar" stroke="#F59E0B" strokeWidth={2} fill="url(#gSolar)" name="kWh" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Demand detail */}
              <Card className={cardClass}>
                <CardHeader className="pb-1">
                  <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100">Demand · Electrical & Thermal</CardTitle>
                </CardHeader>
                <CardContent className="pb-3 pt-2">
                  {demandData.length < 2 ? (
                    <div className="flex flex-col items-center justify-center h-44 gap-2 text-gray-400">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                      <p className="text-xs">Accumulating data points…</p>
                      <p className="text-[10px] text-gray-500">Lines will appear after 2+ readings</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={demandData}>
                        <ChartGradients />
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,61,105,0.3)" vertical={false} />
                        <XAxis dataKey="time" tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" interval={Math.max(0, Math.floor(demandData.length / 6))} />
                        <YAxis tick={chartTickStyle} tickLine={false} stroke="rgba(45,61,105,0.4)" width={35} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
                        <Area isAnimationActive={false} type="monotone" dataKey="electrical" stroke="#3B82F6" strokeWidth={2} fill="url(#gElec)" name="Elec. (kW)" dot={false} />
                        <Area isAnimationActive={false} type="monotone" dataKey="thermal"    stroke="#EF4444" strokeWidth={2} fill="url(#gTherm)" name="Therm. (kW)" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* ═══ ROW 4 — Bottom panels ═══ */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

              {/* Energy Balance + Efficiency (merged) */}
              <EnergyBalanceGauge
                production={kpis.solarProduction}
                demand={kpis.electricalDemand + kpis.thermalDemand}
                efficiency={kpis.efficiency}
              />

              {/* System Status */}
              <SystemStatus
                status={{ kafka: 'connected', grpc: 'connected', database: 'connected', lastUpdate: new Date().toISOString() }}
              />

              {/* Location Switcher */}
              <Card className={cardClass}>
                <CardContent className="pt-5 pb-4 px-5 space-y-2">
                  <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-blue-400" /> Deployment Sites
                  </span>
                  {locations.map(loc => {
                    const isActive = location?.id === loc.id;
                    return (
                      <button
                        key={loc.id}
                        onClick={() => !isActive && switchLocation(loc.id)}
                        disabled={switching}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-blue-500/10 border-blue-500/30 font-bold text-blue-400'
                            : 'bg-white/50 dark:bg-white/5 border-gray-200/60 dark:border-[#2D3D69]/40 hover:border-blue-400/30 hover:bg-blue-500/5 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span>{loc.name}</span>
                          {isActive && (
                            <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/30 text-[9px] font-bold h-5">ACTIVE</Badge>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Weather */}
              <Card className={cardClass}>
                <CardContent className="pt-5 pb-4 px-5 space-y-2">
                  <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400 flex items-center gap-2">
                    <Sun className="h-3.5 w-3.5 text-amber-400" /> Weather Conditions
                  </span>
                  {weather ? (
                    <>
                      <WeatherRow icon={Thermometer} label="Temperature" value={`${weather.temperature.toFixed(1)} °C`} color="#EF4444" />
                      <WeatherRow icon={Sun}         label="Irradiance"  value={`${weather.irradiance.toFixed(0)} W/m²`} color="#F59E0B" />
                      <WeatherRow icon={Activity}    label="Humidity"    value={`${weather.humidity.toFixed(0)}%`}        color="#3B82F6" />
                      <WeatherRow icon={Wind}        label="Wind"        value={`${weather.windSpeed.toFixed(1)} m/s`}   color="#10B981" />
                    </>
                  ) : (
                    <p className="text-xs text-gray-500 text-center py-4">No weather data yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="text-center text-[11px] text-gray-400 dark:text-gray-600 py-2">
          OASIS Digital Twin · 4s Live Poll · {location ? `Monitoring ${location.name}` : '—'}
        </footer>
      </div>
    </div>
  );
}
