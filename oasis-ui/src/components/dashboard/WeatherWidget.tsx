import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { WeatherData } from '@/lib/types';
import { Droplets, Sun, Thermometer, Wind } from 'lucide-react';

interface WeatherWidgetProps {
  weather: WeatherData;
}

export function WeatherWidget({ weather }: WeatherWidgetProps) {
  const metrics = [
    {
      icon: Sun,
      label: 'Irradiance',
      value: weather.irradiance.toFixed(0),
      unit: 'W/m²',
      color: '#FDB813',
    },
    {
      icon: Thermometer,
      label: 'Temperature',
      value: weather.temperature.toFixed(1),
      unit: '°C',
      color: '#FF6B35',
    },
    {
      icon: Droplets,
      label: 'Humidity',
      value: weather.humidity.toFixed(0),
      unit: '%',
      color: '#00D4FF',
    },
    {
      icon: Wind,
      label: 'Wind Speed',
      value: weather.windSpeed.toFixed(1),
      unit: 'm/s',
      color: '#A0AEC0',
    },
  ];

  return (
    <Card className="backdrop-blur-md bg-white/90 dark:bg-[rgba(28,37,65,0.7)] border-gray-200 dark:border-[rgba(45,61,105,0.5)] hover:border-gray-300 dark:hover:border-[rgba(45,61,105,0.8)] hover:shadow-xl hover:shadow-black/20 transition-all duration-300">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Weather Factors</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex items-center gap-3 p-2 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors duration-200">
            <div
              className="p-2.5 rounded-lg"
              style={{ backgroundColor: `${metric.color}20` }}
            >
              <metric.icon
                className="h-5 w-5"
                style={{ color: metric.color }}
              />
            </div>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">{metric.label}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {metric.value}
                <span className="text-xs text-gray-500 dark:text-gray-500 ml-1 font-normal">
                  {metric.unit}
                </span>
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
