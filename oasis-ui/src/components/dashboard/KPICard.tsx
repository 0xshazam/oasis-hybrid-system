import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getEnergyColor } from '@/lib/utils';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number;
  unit: 'kWh' | 'kW' | '%';
  type: 'solar' | 'electrical' | 'thermal';
  trend?: number;
  sparklineData?: number[];
  status?: 'normal' | 'warning' | 'critical';
}

export function KPICard({
  title,
  value,
  unit,
  type,
  trend = 0,
  status = 'normal',
}: KPICardProps) {
  const color = getEnergyColor(type);
  
  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp className="h-4 w-4" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4" />;
    return <Minus className="h-4 w-4" />;
  };

  const getTrendColor = () => {
    if (type === 'solar') {
      return trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-gray-500';
    } else {
      return trend < 0 ? 'text-green-400' : trend > 0 ? 'text-red-400' : 'text-gray-500';
    }
  };

  const getStatusBadge = () => {
    const statusColors = {
      normal: 'bg-green-500/10 text-green-400 border-green-500/30',
      warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
      critical: 'bg-red-500/10 text-red-400 border-red-500/30',
    };
    
    return (
      <Badge variant="outline" className={`${statusColors[status]} text-xs font-medium`}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <Card className="group relative overflow-hidden backdrop-blur-xl bg-white/95 dark:bg-[#152238]/60 border border-gray-200/60 dark:border-[#2D3D69]/60 hover:border-gray-300 dark:hover:border-[#3B82F6]/40 hover:shadow-2xl hover:shadow-black/10 dark:hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-1">
      {/* Animated gradient accent bar with glow */}
      <div 
        className="absolute top-0 left-0 right-0 h-1 opacity-90"
        style={{ 
          background: `linear-gradient(90deg, ${color}00 0%, ${color} 50%, ${color}00 100%)`,
          animation: 'pulse 3s ease-in-out infinite',
          boxShadow: `0 2px 8px ${color}40`
        }}
      />
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-6">
        <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-400 tracking-wider uppercase">
          {title}
        </CardTitle>
        {getStatusBadge()}
      </CardHeader>
      
      <CardContent className="pb-5">
        <div className="flex items-baseline justify-between mb-3">
          <div className="flex items-baseline gap-2">
            <span 
              className="text-4xl font-bold tracking-tight"
              style={{ color }}
            >
              {value.toFixed(2)}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-500 font-medium">{unit}</span>
          </div>
          
          {trend !== 0 && (
            <div className={`flex items-center gap-1 ${getTrendColor()}`}>
              {getTrendIcon()}
              <span className="text-sm font-semibold">
                {Math.abs(trend).toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        {/* Enhanced sparkline */}
        <div className="mt-4 h-10 flex items-end gap-1">
          {[...Array(16)].map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t transition-all duration-500"
              style={{
                height: `${30 + Math.random() * 70}%`,
                backgroundColor: `${color}60`,
                opacity: 0.4 + (i / 16) * 0.6,
              }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
