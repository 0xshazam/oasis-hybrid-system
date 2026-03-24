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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ModeToggle } from '@/components/mode-toggle';

import {
  Activity,
  Battery,
  BrainCircuit,
  FlaskConical,
  Flame,
  Gauge,
  Loader2,
  RotateCcw,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';

// ─── Shared card class ──────────────────────────────────
const cardClass =
  'backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-blue-900/20 transition-all duration-300';

// ─── Types ──────────────────────────────────────────────
interface SimulationRequest {
  ambientTemp: number;
  irradiance: number;
  humidity: number;
  windSpeed: number;
  hour: number;
  month: number;
  season: string;
  dayType: string;
  soc: number;
  tCore: number;
  tShell: number;
}

interface AgentAction {
  flowBatt: number;
  resistorSwitch: number;
  valvePct: number;
  explanation: string;
}

interface SimulationResult {
  inputs: SimulationRequest;
  solarPredictionKwh: number;
  electricalDemandKw: number;
  thermalDemandKw: number;
  systemEfficiencyPct: number;
  agentAction: AgentAction;
}

// ─── Scenario presets ───────────────────────────────────
const SCENARIO_PRESETS: { label: string; emoji: string; desc: string; params: SimulationRequest }[] = [
  {
    label: 'Nuit d\'Hiver',
    emoji: '🌙',
    desc: 'SOC critique, nuit froide, aucune production solaire',
    params: {
      ambientTemp: -5, irradiance: 0, humidity: 70, windSpeed: 8,
      hour: 2, month: 1, season: 'winter', dayType: 'weekday',
      soc: 0.23, tCore: 350, tShell: 210,
    },
  },
  {
    label: 'Surplus d\'Été',
    emoji: '☀️',
    desc: 'Batterie haute, fort soleil, surplus massif',
    params: {
      ambientTemp: 38, irradiance: 850, humidity: 25, windSpeed: 2,
      hour: 13, month: 7, season: 'summer', dayType: 'weekday',
      soc: 0.90, tCore: 200, tShell: 150,
    },
  },
  {
    label: 'Surchauffe 745°C',
    emoji: '🔥',
    desc: 'T_Core critique > 700°C — danger structurel',
    params: {
      ambientTemp: 40, irradiance: 920, humidity: 20, windSpeed: 1,
      hour: 12, month: 8, season: 'summer', dayType: 'weekend',
      soc: 1.0, tCore: 745, tShell: 400,
    },
  },
  {
    label: 'Matin d\'Hiver',
    emoji: '❄️',
    desc: 'Batterie pleine, demande thermique élevée',
    params: {
      ambientTemp: 3, irradiance: 40, humidity: 80, windSpeed: 5,
      hour: 8, month: 12, season: 'winter', dayType: 'weekday',
      soc: 0.95, tCore: 580, tShell: 300,
    },
  },
];

// ─── Loading messages (rotating) ────────────────────────
const LOADING_MESSAGES = [
  "L'IA Oasis analyse les paramètres techniques…",
  'Modèles solaire et thermique en cours d\'inférence…',
  'L\'agent RL calcule la stratégie optimale…',
  'Mistral génère l\'explication en langage naturel…',
];

// ─── Custom slider ──────────────────────────────────────
function Slider({
  label, value, min, max, step, unit, onChange, danger,
}: {
  label: string; value: number; min: number; max: number;
  step: number; unit: string; onChange: (v: number) => void; danger?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">
          {label}
        </span>
        <span className={`text-xs font-bold tabular-nums ${danger ? 'text-red-400' : 'text-blue-400'}`}>
          {value}{' '}
          <span className="text-gray-500 font-normal">{unit}</span>
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className={`w-full h-1.5 rounded-full appearance-none cursor-pointer bg-gray-200 dark:bg-[#0A1628] ${danger ? 'accent-red-500' : 'accent-blue-500'}`}
      />
      <div className="flex justify-between text-[9px] text-gray-400 select-none">
        <span>{min}</span><span>{max} {unit}</span>
      </div>
    </div>
  );
}

// ─── Result metric card ─────────────────────────────────
function ResultCard({
  label, value, unit, color, icon: Icon,
}: {
  label: string; value: number; unit: string; color: string; icon: React.ElementType;
}) {
  return (
    <Card className={`group relative overflow-hidden ${cardClass}`}>
      <div
        className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          boxShadow: `0 2px 12px ${color}40`,
        }}
      />
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">
            {label}
          </span>
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon className="h-4 w-4" style={{ color }} />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold tracking-tight" style={{ color }}>
            {value.toFixed(2)}
          </span>
          <span className="text-sm font-medium text-gray-500">{unit}</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Agent decision mini-card ───────────────────────────
function AgentMetricCard({
  label, value, unit, color, icon: Icon, subtitle,
}: {
  label: string; value: string; unit: string; color: string;
  icon: React.ElementType; subtitle?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-xl backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 p-4 transition-all duration-300 hover:shadow-lg dark:hover:shadow-blue-900/20`}>
      <div
        className="absolute top-0 inset-x-0 h-[2px] opacity-80"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
      />
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400 truncate">
            {label}
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold tracking-tight" style={{ color }}>
              {value}
            </span>
            <span className="text-xs text-gray-500">{unit}</span>
          </div>
          {subtitle && (
            <p className="text-[10px] font-medium mt-0.5" style={{ color }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ─── PAGE ─────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════
export default function SimulationPage() {
  const API = 'http://localhost:8080';

  const [params, setParams] = useState<SimulationRequest>({
    ambientTemp: 32, irradiance: 750, humidity: 40, windSpeed: 3.5,
    hour: 12, month: 7, season: 'summer', dayType: 'weekday',
    soc: 0.85, tCore: 450, tShell: 250,
  });

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState(0);

  const set = <K extends keyof SimulationRequest>(k: K, v: SimulationRequest[K]) =>
    setParams(p => ({ ...p, [k]: v }));

  const applyPreset = (preset: SimulationRequest) => {
    setParams(preset);
    setResult(null);
    setError(null);
  };

  const run = async () => {
    setLoading(true);
    setError(null);
    setLoadingMsg(0);

    // Rotate loading messages every 2.5s
    const msgInterval = setInterval(() => {
      setLoadingMsg(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 2500);

    try {
      const r = await fetch(`${API}/api/simulation/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!r.ok) throw new Error(`Erreur serveur: ${r.status}`);
      setResult(await r.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      clearInterval(msgInterval);
      setLoading(false);
    }
  };

  // Derived values from agent
  const battMode = result?.agentAction
    ? result.agentAction.flowBatt < 0 ? 'DÉCHARGE' : 'CHARGE'
    : null;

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
                  <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    OASIS
                  </h1>
                  <span className="text-lg font-light text-gray-500 dark:text-gray-400">
                    Simulation
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 tracking-[0.2em] uppercase mt-0.5">
                  Digital Twin — What-If Scenario Engine
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/25">
                <Activity className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
                <span className="text-[10px] font-bold text-blue-400 tracking-[0.15em]">SIM</span>
              </div>
              <Button
                variant="outline" size="sm"
                className="border-gray-300 dark:border-[#2D3D69]/60 hover:bg-blue-500/10 hover:border-blue-400/30 hover:text-blue-400 transition-all"
                asChild
              >
                <a href="/">← Dashboard</a>
              </Button>
              <ModeToggle />
            </div>
          </div>
        </header>

        {/* ═══ SCENARIO PRESETS ═══ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {SCENARIO_PRESETS.map(preset => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset.params)}
              className="group relative overflow-hidden text-left rounded-xl backdrop-blur-xl bg-white/90 dark:bg-[#152238]/60 border border-gray-200/60 dark:border-[#2D3D69]/50 p-4 transition-all duration-300 hover:shadow-lg dark:hover:shadow-blue-900/30 hover:border-blue-400/40 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/5 group-hover:to-cyan-500/5 transition-all duration-500 pointer-events-none" />
              <div className="relative">
                <span className="text-2xl">{preset.emoji}</span>
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-1.5">
                  {preset.label}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 leading-tight">
                  {preset.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* ═══ BODY ═══ */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

          {/* ──── Left: Parameters ──── */}
          <div className="xl:col-span-2 space-y-5">

            {/* Weather & Time */}
            <Card className={cardClass}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Wind className="h-4 w-4 text-blue-400" /> Paramètres Météo & Temps
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  Conditions environnementales du scénario.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-5">
                <Slider label="Température" value={params.ambientTemp} min={-5} max={50} step={0.5} unit="°C" onChange={v => set('ambientTemp', v)} />
                <Slider label="Irradiance" value={params.irradiance} min={0} max={1200} step={10} unit="W/m²" onChange={v => set('irradiance', v)} />
                <Slider label="Humidité" value={params.humidity} min={0} max={100} step={1} unit="%" onChange={v => set('humidity', v)} />
                <Slider label="Vitesse Vent" value={params.windSpeed} min={0} max={30} step={0.5} unit="m/s" onChange={v => set('windSpeed', v)} />
                <Slider label="Heure" value={params.hour} min={0} max={23} step={1} unit="h" onChange={v => set('hour', v)} />
                <Slider label="Mois" value={params.month} min={1} max={12} step={1} unit="/12" onChange={v => set('month', v)} />

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Saison</span>
                    <Select value={params.season} onValueChange={v => set('season', v)}>
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-[#0A1628]/60 border-gray-200 dark:border-[#2D3D69]/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="winter">Hiver</SelectItem>
                        <SelectItem value="spring">Printemps</SelectItem>
                        <SelectItem value="summer">Été</SelectItem>
                        <SelectItem value="autumn">Automne</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Type de Jour</span>
                    <Select value={params.dayType} onValueChange={v => set('dayType', v)}>
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-[#0A1628]/60 border-gray-200 dark:border-[#2D3D69]/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekday">Semaine</SelectItem>
                        <SelectItem value="weekend">Weekend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Battery System */}
            <Card className={cardClass}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Battery className="h-4 w-4 text-emerald-400" /> Système de Stockage
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  État de la batterie Li-ion et du stockage thermique à sable.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pb-5">
                <Slider
                  label="SOC — État de Charge"
                  value={parseFloat((params.soc * 100).toFixed(0))}
                  min={0} max={100} step={1} unit="%"
                  onChange={v => set('soc', v / 100)}
                  danger={params.soc < 0.2}
                />
                <Slider
                  label="T Core — Sable"
                  value={params.tCore}
                  min={100} max={800} step={5} unit="°C"
                  onChange={v => set('tCore', v)}
                  danger={params.tCore > 700}
                />
                {params.tCore > 700 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/25">
                    <Flame className="h-3.5 w-3.5 text-red-400 animate-pulse" />
                    <span className="text-[10px] font-bold text-red-400 tracking-wide">
                      ⚠ DANGER — T_Core &gt; 700°C — Risque structurel
                    </span>
                  </div>
                )}
                <Slider
                  label="T Shell — Enveloppe"
                  value={params.tShell}
                  min={100} max={500} step={5} unit="°C"
                  onChange={v => set('tShell', v)}
                />
              </CardContent>
            </Card>

            {/* Run / Reset */}
            <div className="flex gap-2">
              <Button
                className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm font-bold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300"
                disabled={loading}
                onClick={run}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Analyse en cours…
                  </>
                ) : (
                  <>
                    <BrainCircuit className="h-4 w-4 mr-2" />
                    Lancer la Simulation
                  </>
                )}
              </Button>
              <Button
                variant="outline" size="icon"
                className="h-12 w-12 border-gray-300 dark:border-[#2D3D69]/60 hover:bg-red-500/10 hover:border-red-400/30 hover:text-red-400 transition-all"
                onClick={() => { setResult(null); setError(null); }}
                title="Réinitialiser"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* ──── Right: Results ──── */}
          <div className="xl:col-span-3 flex flex-col gap-5">

            {/* Error */}
            {error && (
              <Card className="border-red-500/30 bg-red-500/5">
                <CardContent className="py-4 text-red-400 text-sm">⚠️ {error}</CardContent>
              </Card>
            )}

            {/* Empty state */}
            {!result && !loading && !error && (
              <Card className="border-dashed border-2 dark:border-[#2D3D69]/50 bg-white/50 dark:bg-[#152238]/30">
                <CardContent className="flex flex-col items-center justify-center h-72 gap-4">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                    <BrainCircuit className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-500">Prêt à Simuler</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Choisissez un scénario ou ajustez les paramètres, puis cliquez{' '}
                      <span className="font-bold text-blue-400">Lancer la Simulation</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Loading "Think" state */}
            {loading && (
              <Card className={`${cardClass} border-blue-500/20`}>
                <CardContent className="flex flex-col items-center justify-center h-72 gap-5">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
                    <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                      <BrainCircuit className="h-8 w-8 text-blue-400 animate-pulse" />
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm font-semibold text-gray-300">
                      {LOADING_MESSAGES[loadingMsg]}
                    </p>
                    <div className="flex items-center justify-center gap-1.5">
                      {[0, 1, 2, 3].map(i => (
                        <div
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            i <= loadingMsg
                              ? 'w-6 bg-blue-400'
                              : 'w-1.5 bg-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-gray-500 tracking-widest uppercase">
                      Solar · Demand · RL Agent · Mistral LLM
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Results */}
            {result && !loading && (
              <>
                {/* Input recap badges */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    `${result.inputs.ambientTemp}°C`,
                    `${result.inputs.irradiance} W/m²`,
                    `${result.inputs.humidity}%`,
                    `${result.inputs.windSpeed} m/s`,
                    `H${result.inputs.hour}`,
                    result.inputs.season,
                    result.inputs.dayType,
                    `SOC ${((result.inputs.soc ?? 0) * 100).toFixed(0)}%`,
                    `T_Core ${result.inputs.tCore ?? '—'}°C`,
                    `T_Shell ${result.inputs.tShell ?? '—'}°C`,
                  ].map(t => (
                    <Badge
                      key={t}
                      variant="outline"
                      className="text-[10px] font-mono border-gray-300 dark:border-[#2D3D69]/60 text-gray-600 dark:text-gray-400"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>

                {/* Tabbed results: Predictions | Agent AI */}
                <Tabs defaultValue="predictions" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-white/50 dark:bg-[#152238]/50 border border-gray-200/60 dark:border-[#2D3D69]/50 rounded-xl p-1">
                    <TabsTrigger value="predictions" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-[#0A1628]/80 data-[state=active]:shadow-sm">
                      <Zap className="h-3.5 w-3.5 mr-1.5" /> Prédictions Énergie
                    </TabsTrigger>
                    <TabsTrigger value="agent" className="rounded-lg text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-[#0A1628]/80 data-[state=active]:shadow-sm">
                      <BrainCircuit className="h-3.5 w-3.5 mr-1.5" /> Décision Agent IA
                    </TabsTrigger>
                  </TabsList>

                  {/* ── Tab: Energy Predictions ── */}
                  <TabsContent value="predictions" className="mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <ResultCard label="Production Solaire" value={result.solarPredictionKwh} unit="kWh" color="#F59E0B" icon={Sun} />
                      <ResultCard label="Demande Électrique" value={result.electricalDemandKw} unit="kW" color="#3B82F6" icon={Zap} />
                      <ResultCard label="Demande Thermique" value={result.thermalDemandKw} unit="kW" color="#EF4444" icon={Thermometer} />

                      {/* Net Energy Balance card */}
                      {(() => {
                        const totalDemand = Math.abs(result.electricalDemandKw) + Math.abs(result.thermalDemandKw);
                        const netEnergy = result.solarPredictionKwh - totalDemand;
                        const isSurplus = netEnergy >= 0;
                        const color = isSurplus ? '#10B981' : '#F59E0B';
                        return (
                          <Card className={`group relative overflow-hidden ${cardClass}`}>
                            <div
                              className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
                              style={{
                                background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                                boxShadow: `0 2px 12px ${color}40`,
                              }}
                            />
                            <CardContent className="pt-5 pb-4 px-5">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">
                                  Bilan Énergétique
                                </span>
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
                                  <Gauge className="h-4 w-4" style={{ color }} />
                                </div>
                              </div>
                              <div className="flex items-baseline gap-1.5 mb-1">
                                <span className="text-3xl font-extrabold tracking-tight" style={{ color }}>
                                  {isSurplus ? '+' : ''}{netEnergy.toFixed(1)}
                                </span>
                                <span className="text-sm font-medium text-gray-500">kW</span>
                              </div>
                              <span className="text-[10px] font-semibold tracking-wide" style={{ color }}>
                                {isSurplus ? '▲ SURPLUS' : '▼ DÉFICIT'}
                              </span>
                            </CardContent>
                          </Card>
                        );
                      })()}
                    </div>
                  </TabsContent>

                  {/* ── Tab: Agent Decision ── */}
                  <TabsContent value="agent" className="mt-4 space-y-4">
                    {result.agentAction ? (
                      <>
                        {/* Agent metric cards row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <AgentMetricCard
                            label="Flux Batterie"
                            value={Math.abs(result.agentAction.flowBatt).toFixed(1)}
                            unit="kW"
                            color={battMode === 'DÉCHARGE' ? '#F59E0B' : '#10B981'}
                            icon={Battery}
                            subtitle={battMode ?? '—'}
                          />
                          <AgentMetricCard
                            label="Résistance"
                            value={result.agentAction.resistorSwitch.toFixed(1)}
                            unit="%"
                            color="#EF4444"
                            icon={Flame}
                          />
                          <AgentMetricCard
                            label="Vanne Thermique"
                            value={result.agentAction.valvePct.toFixed(1)}
                            unit="%"
                            color="#8B5CF6"
                            icon={Gauge}
                          />
                        </div>

                        {/* Battery mode indicator bar */}
                        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
                          battMode === 'DÉCHARGE'
                            ? 'bg-amber-500/5 border-amber-500/25'
                            : 'bg-emerald-500/5 border-emerald-500/25'
                        }`}>
                          <Battery
                            className={`h-5 w-5 ${
                              battMode === 'DÉCHARGE' ? 'text-amber-400' : 'text-emerald-400'
                            }`}
                          />
                          <div>
                            <p className={`text-sm font-bold ${
                              battMode === 'DÉCHARGE' ? 'text-amber-400' : 'text-emerald-400'
                            }`}>
                              Mode: {battMode}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              {battMode === 'DÉCHARGE'
                                ? 'La batterie fournit de l\'énergie au réseau'
                                : 'La batterie absorbe le surplus d\'énergie'}
                            </p>
                          </div>
                          <div className="ml-auto">
                            <span className={`text-lg font-extrabold tabular-nums ${
                              battMode === 'DÉCHARGE' ? 'text-amber-400' : 'text-emerald-400'
                            }`}>
                              {result.agentAction.flowBatt > 0 ? '+' : ''}{result.agentAction.flowBatt.toFixed(1)}
                            </span>
                            <span className="text-xs text-gray-500 ml-1">kW</span>
                          </div>
                        </div>

                        {/* Mistral explanation */}
                        {result.agentAction.explanation && (
                          <Card className={`relative overflow-hidden ${cardClass} border-purple-500/20`}>
                            <div
                              className="absolute top-0 inset-x-0 h-[3px] opacity-80"
                              style={{
                                background: 'linear-gradient(90deg, transparent, #8B5CF6, #06B6D4, transparent)',
                                boxShadow: '0 2px 12px rgba(139,92,246,0.3)',
                              }}
                            />
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-purple-400" />
                                Explication Mistral
                                <Badge className="ml-auto text-[9px] bg-purple-500/15 text-purple-400 border-purple-500/25 hover:bg-purple-500/20">
                                  LLM · Mistral 7B
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pb-5">
                              <div className="relative p-4 rounded-xl bg-gray-50 dark:bg-[#0A1628]/60 border border-gray-200/40 dark:border-[#2D3D69]/30">
                                <div className="absolute top-3 left-3 w-1 h-[calc(100%-24px)] rounded-full bg-gradient-to-b from-purple-500 to-cyan-500 opacity-60" />
                                <p className="pl-4 text-sm leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                  {result.agentAction.explanation}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </>
                    ) : (
                      <Card className="border-dashed border-2 dark:border-[#2D3D69]/50 bg-white/50 dark:bg-[#152238]/30">
                        <CardContent className="flex flex-col items-center justify-center h-48 gap-3">
                          <BrainCircuit className="h-8 w-8 text-gray-400" />
                          <p className="text-sm text-gray-500">
                            Aucune décision agent — l'agent n'a pas répondu.
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
