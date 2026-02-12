import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { EnergyPrediction } from '@/lib/types';
import { format } from 'date-fns';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, XAxis, YAxis } from 'recharts';

interface PredictionChartProps {
  data: EnergyPrediction[];
  title?: string;
  height?: number;
}

const chartConfig = {
  solarKwh: {
    label: 'Solar Production',
    color: '#FDB813',
  },
  electricalKw: {
    label: 'Electrical Demand',
    color: '#00D4FF',
  },
  thermalKw: {
    label: 'Thermal Demand',
    color: '#FF006E',
  },
} satisfies ChartConfig;

export function PredictionChart({ 
  data, 
  title = '24-Hour Energy Forecast',
  height = 300 
}: PredictionChartProps) {
  const formattedData = data.map((item) => ({
    time: format(new Date(item.timestamp), 'HH:mm'),
    solar: item.solarKwh,
    electrical: item.electricalKw,
    thermal: item.thermalKw,
  }));

  return (
    <Card className="backdrop-blur-xl bg-white/95 dark:bg-[#152238]/60 border border-gray-200/60 dark:border-[#2D3D69]/60 hover:border-gray-300 dark:hover:border-[#3B82F6]/30 hover:shadow-2xl hover:shadow-black/10 dark:hover:shadow-blue-500/10 transition-all duration-500">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="w-full" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedData}>
              <defs>
                <linearGradient id="solarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FDB813" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FDB813" stopOpacity={0.05}/>
                </linearGradient>
                <linearGradient id="electricalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#00D4FF" stopOpacity={0.05}/>
                </linearGradient>
                <linearGradient id="thermalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF006E" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FF006E" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
              
              <XAxis
                dataKey="time"
                stroke="rgba(255,255,255,0.3)"
                tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
                tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
              />
              
              <YAxis
                stroke="rgba(255,255,255,0.3)"
                tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
                tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
                label={{ 
                  value: 'Power (kW/kWh)', 
                  angle: -90, 
                  position: 'insideLeft',
                  style: { fill: 'rgba(255,255,255,0.6)', fontSize: 12 }
                }}
              />
              
              <ChartTooltip content={<ChartTooltipContent />} />
              
              <Legend 
                wrapperStyle={{ color: 'rgba(255,255,255,0.8)', paddingTop: '10px' }}
                iconType="line"
              />
              
              <Area
                type="monotone"
                dataKey="solar"
                stroke="#FDB813"
                strokeWidth={2.5}
                fill="url(#solarGradient)"
                name="Solar (kWh)"
              />
              
              <Area
                type="monotone"
                dataKey="electrical"
                stroke="#00D4FF"
                strokeWidth={2.5}
                fill="url(#electricalGradient)"
                name="Electrical (kW)"
              />
              
              <Area
                type="monotone"
                dataKey="thermal"
                stroke="#FF006E"
                strokeWidth={2.5}
                fill="url(#thermalGradient)"
                name="Thermal (kW)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
