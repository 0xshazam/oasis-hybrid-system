import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ModeToggle } from '@/components/mode-toggle';

import {
  Activity,
  FlaskConical,
  Gauge,
  Loader2,
  RotateCcw,
  Sun,
  Thermometer,
  Zap,
} from 'lucide-react';

// ─── Shared card class ──────────────────────────────────
const cardClass = 'backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-blue-900/20 transition-all duration-300';

// ─── Types ──────────────────────────────────────────────
interface SimulationRequest {
  ambientTemp: number; irradiance: number; humidity: number; windSpeed: number;
  hour: number; month: number; season: string; dayType: string;
}
interface SimulationResult {
  inputs: SimulationRequest; solarPredictionKwh: number;
  electricalDemandKw: number; thermalDemandKw: number; systemEfficiencyPct: number;
}

// ─── Slider ─────────────────────────────────────────────
function Slider({ label, value, min, max, step, unit, onChange }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-xs font-bold text-blue-400 tabular-nums">{value} <span className="text-gray-500 font-normal">{unit}</span></span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-gray-200 dark:bg-[#0A1628] accent-blue-500"
      />
      <div className="flex justify-between text-[9px] text-gray-400 select-none">
        <span>{min}</span><span>{max} {unit}</span>
      </div>
    </div>
  );
}

// ─── Result card ────────────────────────────────────────
function ResultCard({ label, value, unit, color, icon: Icon }: {
  label: string; value: number; unit: string; color: string; icon: React.ElementType;
}) {
  return (
    <Card className={`group relative overflow-hidden ${cardClass}`}>
      <div className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`, boxShadow: `0 2px 12px ${color}40` }} />
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">{label}</span>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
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

// ─── Page ───────────────────────────────────────────────
export default function SimulationPage() {
  const API = 'http://localhost:8080';

  const [params, setParams] = useState<SimulationRequest>({
    ambientTemp: 32, irradiance: 750, humidity: 40, windSpeed: 3.5,
    hour: 12, month: 7, season: 'summer', dayType: 'weekday',
  });
  const [result, setResult]   = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const set = <K extends keyof SimulationRequest>(k: K, v: SimulationRequest[K]) =>
    setParams(p => ({ ...p, [k]: v }));

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const r = await fetch(`${API}/api/simulation/run`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params),
      });
      if (!r.ok) throw new Error(`${r.status}`);
      setResult(await r.json());
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-slate-100 dark:from-[#0A1628] dark:via-[#101d33] dark:to-[#0A1628] font-['Inter']">
      <div className="max-w-[1480px] mx-auto px-5 py-5 space-y-5">

        {/* ═══ HEADER ═══ */}
        <header className="relative overflow-hidden backdrop-blur-2xl bg-gradient-to-r from-white/60 via-white/40 to-white/60 dark:from-[#152238]/60 dark:via-[#1A2942]/50 dark:to-[#152238]/60 border border-gray-200/60 dark:border-[#2D3D69]/50 rounded-2xl px-6 py-5 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-cyan-500/5 pointer-events-none" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center shadow-lg shadow-blue-500/10">
                <FlaskConical className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">OASIS</h1>
                  <span className="text-lg font-light text-gray-500 dark:text-gray-400">Simulation</span>
                </div>
                <p className="text-[10px] text-gray-500 tracking-[0.2em] uppercase mt-0.5">What-If Scenario Engine</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/25">
                <Activity className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
                <span className="text-[10px] font-bold text-blue-400 tracking-[0.15em]">SIM</span>
              </div>
              <Button variant="outline" size="sm" className="border-gray-300 dark:border-[#2D3D69]/60 hover:bg-blue-500/10 hover:border-blue-400/30 hover:text-blue-400 transition-all" asChild>
                <a href="/">← Dashboard</a>
              </Button>
              <ModeToggle />
            </div>
          </div>
        </header>

        {/* ═══ BODY ═══ */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

          {/* Left: Parameters */}
          <div className="xl:col-span-2">
            <Card className={cardClass}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-blue-400" /> Scenario Parameters
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">Adjust conditions, then press Run.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pb-5">
                <Slider label="Temperature"  value={params.ambientTemp} min={-5}  max={50}   step={0.5} unit="°C"   onChange={v => set('ambientTemp', v)} />
                <Slider label="Irradiance"   value={params.irradiance}  min={0}   max={1200} step={10}  unit="W/m²" onChange={v => set('irradiance', v)} />
                <Slider label="Humidity"      value={params.humidity}    min={0}   max={100}  step={1}   unit="%"    onChange={v => set('humidity', v)} />
                <Slider label="Wind Speed"    value={params.windSpeed}   min={0}   max={30}   step={0.5} unit="m/s"  onChange={v => set('windSpeed', v)} />
                <Slider label="Hour"          value={params.hour}        min={0}   max={23}   step={1}   unit="h"    onChange={v => set('hour', v)} />
                <Slider label="Month"         value={params.month}       min={1}   max={12}   step={1}   unit="/12"  onChange={v => set('month', v)} />

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Season</span>
                    <Select value={params.season} onValueChange={v => set('season', v)}>
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-[#0A1628]/60 border-gray-200 dark:border-[#2D3D69]/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="winter">Winter</SelectItem>
                        <SelectItem value="spring">Spring</SelectItem>
                        <SelectItem value="summer">Summer</SelectItem>
                        <SelectItem value="autumn">Autumn</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Day Type</span>
                    <Select value={params.dayType} onValueChange={v => set('dayType', v)}>
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-[#0A1628]/60 border-gray-200 dark:border-[#2D3D69]/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekday">Weekday</SelectItem>
                        <SelectItem value="weekend">Weekend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white" disabled={loading} onClick={run}>
                    {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-1.5" /> Running…</> : <><FlaskConical className="h-4 w-4 mr-1.5" /> Run Simulation</>}
                  </Button>
                  <Button variant="outline" size="icon" className="border-gray-300 dark:border-[#2D3D69]/60" onClick={() => { setResult(null); setError(null); }} title="Reset">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Results */}
          <div className="xl:col-span-3 flex flex-col gap-5">

            {error && (
              <Card className="border-red-500/30 bg-red-500/5">
                <CardContent className="py-4 text-red-400 text-sm">⚠️ {error}</CardContent>
              </Card>
            )}

            {!result && !loading && !error && (
              <Card className={`border-dashed border-2 dark:border-[#2D3D69]/50 bg-white/50 dark:bg-[#152238]/30`}>
                <CardContent className="flex flex-col items-center justify-center h-64 gap-3">
                  <FlaskConical className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                  <p className="text-sm font-semibold text-gray-500">Ready to Simulate</p>
                  <p className="text-xs text-gray-400">Adjust parameters and click <span className="font-bold text-blue-400">Run Simulation</span></p>
                </CardContent>
              </Card>
            )}

            {loading && (
              <Card className={cardClass}>
                <CardContent className="flex flex-col items-center justify-center h-64 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                  <p className="text-sm text-gray-400">Querying AI models…</p>
                </CardContent>
              </Card>
            )}

            {result && !loading && (
              <>
                {/* Input badges */}
                <div className="flex flex-wrap gap-1.5">
                  {[`${result.inputs.ambientTemp}°C`, `${result.inputs.irradiance} W/m²`, `${result.inputs.humidity}%`, `${result.inputs.windSpeed} m/s`, `H${result.inputs.hour}`, result.inputs.season, result.inputs.dayType].map(t => (
                    <Badge key={t} variant="outline" className="text-[10px] font-mono border-gray-300 dark:border-[#2D3D69]/60 text-gray-600 dark:text-gray-400">{t}</Badge>
                  ))}
                </div>

                {/* Result cards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ResultCard label="Solar Production"  value={result.solarPredictionKwh} unit="kWh" color="#F59E0B" icon={Sun} />
                  <ResultCard label="Electrical Demand" value={result.electricalDemandKw} unit="kW"  color="#3B82F6" icon={Zap} />
                  <ResultCard label="Thermal Demand"    value={result.thermalDemandKw}    unit="kW"  color="#EF4444" icon={Thermometer} />

                  {/* Efficiency card */}
                  <Card className={`group relative overflow-hidden ${cardClass}`}>
                    <div className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
                      style={{ background: 'linear-gradient(90deg, transparent, #10B981, transparent)', boxShadow: '0 2px 12px rgba(16,185,129,0.3)' }} />
                    <CardContent className="pt-5 pb-4 px-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Efficiency</span>
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500/15">
                          <Gauge className="h-4 w-4 text-emerald-400" />
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1.5 mb-3">
                        <span className="text-3xl font-extrabold tracking-tight text-emerald-400">{result.systemEfficiencyPct.toFixed(1)}</span>
                        <span className="text-sm font-medium text-gray-500">%</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200 dark:bg-[#0A1628] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700 shadow-lg shadow-emerald-500/20"
                          style={{ width: `${Math.min(result.systemEfficiencyPct, 100)}%` }} />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
