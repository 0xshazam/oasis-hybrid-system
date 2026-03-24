import { Card, CardContent } from '@/components/ui/card';
import { Activity } from 'lucide-react';

const cardClass = 'backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-blue-900/20 transition-all duration-300';

interface EnergyBalanceGaugeProps {
  production: number;
  demand: number;
  efficiency?: number; // kept for backward compat, not used
}

export function EnergyBalanceGauge({ production, demand }: EnergyBalanceGaugeProps) {
  const balance = ((production - demand) / Math.max(production, demand, 1)) * 100;

  const getStatus = () => {
    if (balance > 20) return { text: 'Surplus', color: '#10B981' };
    if (balance < -20) return { text: 'Deficit', color: '#EF4444' };
    return { text: 'Balanced', color: '#F59E0B' };
  };

  const status = getStatus();
  const rotation = (balance / 100) * 90;

  return (
    <Card className={cardClass}>
      <CardContent className="pt-5 pb-4 px-5 space-y-4">
        {/* Title row */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">Energy Balance</span>
          <span className="text-xs font-bold px-2 py-0.5 rounded-md" style={{ color: status.color, backgroundColor: `${status.color}15` }}>
            {status.text}
          </span>
        </div>

        {/* Gauge + values */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-12 flex-shrink-0">
            <svg className="w-full h-full" viewBox="0 0 100 60">
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="rgba(45,61,105,0.3)" strokeWidth="7" strokeLinecap="round" />
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={status.color} strokeWidth="7" strokeLinecap="round"
                strokeDasharray={`${((balance + 100) / 200) * 126} 126`}
                style={{ filter: `drop-shadow(0 0 4px ${status.color}40)`, transition: 'all 0.5s ease' }} />
              <line x1="50" y1="50" x2="50" y2="18" stroke={status.color} strokeWidth="2" strokeLinecap="round"
                transform={`rotate(${rotation} 50 50)`} style={{ transition: 'transform 0.5s ease' }} />
              <circle cx="50" cy="50" r="2.5" fill={status.color} />
            </svg>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-2">
            <div className="px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-[#0A1628]/50">
              <p className="text-[9px] text-gray-500 uppercase tracking-wider">Production</p>
              <p className="text-sm font-bold text-amber-400">{production.toFixed(1)} <span className="text-[10px] text-gray-500 font-normal">kWh</span></p>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-[#0A1628]/50">
              <p className="text-[9px] text-gray-500 uppercase tracking-wider">Demand</p>
              <p className="text-sm font-bold text-blue-400">{demand.toFixed(1)} <span className="text-[10px] text-gray-500 font-normal">kW</span></p>
            </div>
          </div>
        </div>

        {/* Solar Coverage bar (computed locally — backend efficiency is broken) */}
        {(() => {
          const absDemand = Math.abs(demand);
          const coverage = absDemand > 0 ? Math.min((production / absDemand) * 100, 100) : 0;
          const coverageColor = coverage > 80 ? '#10B981' : coverage > 40 ? '#F59E0B' : '#EF4444';
          return (
            <div>
              <div className="flex justify-between text-[10px] font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Activity className="h-3 w-3" style={{ color: coverageColor }} /> Couverture Solaire
                </span>
                <span style={{ color: coverageColor }}>{coverage.toFixed(1)}%</span>
              </div>
              <div className="h-2 rounded-full bg-gray-200 dark:bg-[#0A1628] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-400 to-emerald-500 transition-all duration-700 shadow-lg shadow-emerald-500/20"
                  style={{ width: `${coverage}%` }} />
              </div>
            </div>
          );
        })()}
      </CardContent>
    </Card>
  );
}
