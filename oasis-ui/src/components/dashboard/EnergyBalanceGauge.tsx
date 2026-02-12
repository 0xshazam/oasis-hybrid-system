import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EnergyBalanceGaugeProps {
  production: number;
  demand: number;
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
    <Card className="backdrop-blur-md bg-white/90 dark:bg-[rgba(28,37,65,0.7)] border-gray-200 dark:border-[rgba(45,61,105,0.5)] hover:border-gray-300 dark:hover:border-[rgba(45,61,105,0.8)] hover:shadow-xl hover:shadow-black/20 transition-all duration-300">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Energy Balance</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 pb-3">
        <div className="flex items-center gap-3">
          {/* Compact gauge */}
          <div className="relative w-16 h-29 flex-shrink-0">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <path
                d="M 10 50 A 40 40 0 0 1 90 50"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              
              <path
                d="M 10 50 A 40 40 0 0 1 90 50"
                fill="none"
                stroke={status.color}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${((balance + 100) / 200) * 126} 126`}
                style={{ 
                  filter: `drop-shadow(0 0 4px ${status.color}40)`,
                  transition: 'all 0.5s ease'
                }}
              />
              
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="15"
                stroke={status.color}
                strokeWidth="2"
                strokeLinecap="round"
                transform={`rotate(${rotation} 50 50)`}
                style={{ transition: 'transform 0.5s ease' }}
              />
              
              <circle cx="50" cy="50" r="2.5" fill={status.color} />
            </svg>
          </div>

          {/* Status and metrics in a compact layout */}
          <div className="flex-1 space-y-1.5">
            <div className="flex items-baseline gap-2">
              <p className="text-base font-bold" style={{ color: status.color }}>
                {status.text}
              </p>
              <p className="text-xs text-gray-400 font-medium">
                {balance > 0 ? '+' : ''}{balance.toFixed(1)}%
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-1.5 rounded bg-gray-100 dark:bg-white/5">
                <p className="text-xs text-gray-600 dark:text-gray-400">Production</p>
                <p className="text-sm font-bold text-[#FDB813]">
                  {production.toFixed(1)}
                  <span className="text-xs text-gray-500 dark:text-gray-500 ml-0.5">kWh</span>
                </p>
              </div>
              <div className="p-1.5 rounded bg-gray-100 dark:bg-white/5">
                <p className="text-xs text-gray-600 dark:text-gray-400">Demand</p>
                <p className="text-sm font-bold text-[#00D4FF]">
                  {demand.toFixed(1)}
                  <span className="text-xs text-gray-500 dark:text-gray-500 ml-0.5">kW</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
