import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SystemStatus as SystemStatusType } from '@/lib/types';
import { format } from 'date-fns';
import { Activity, Clock, Database, Wifi } from 'lucide-react';

interface SystemStatusProps {
  status: SystemStatusType;
}

export function SystemStatus({ status }: SystemStatusProps) {
  const getStatusColor = (state: 'connected' | 'disconnected' | 'degraded') => {
    switch (state) {
      case 'connected':
        return 'bg-green-500/15 text-green-400 border-green-500/40';
      case 'degraded':
        return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40';
      case 'disconnected':
        return 'bg-red-500/15 text-red-400 border-red-500/40';
    }
  };

  const services = [
    {
      icon: Activity,
      label: 'Kafka',
      status: status.kafka,
    },
    {
      icon: Wifi,
      label: 'gRPC',
      status: status.grpc,
    },
    {
      icon: Database,
      label: 'Database',
      status: status.database,
    },
  ];

  return (
    <Card className="backdrop-blur-md bg-white/90 dark:bg-[rgba(28,37,65,0.7)] border-gray-200 dark:border-[rgba(45,61,105,0.5)] hover:border-gray-300 dark:hover:border-[rgba(45,61,105,0.8)] hover:shadow-xl hover:shadow-black/20 transition-all duration-300">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">System Status</CardTitle>
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <Clock className="h-3.5 w-3.5" />
            <span>{format(new Date(status.lastUpdate), 'HH:mm:ss')}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {services.map((service) => (
          <div key={service.label} className="flex items-center justify-between p-2 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors duration-200">
            <div className="flex items-center gap-3">
              <service.icon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-200">{service.label}</span>
            </div>
            <Badge 
              variant="outline" 
              className={`${getStatusColor(service.status)} capitalize text-xs font-semibold`}
            >
              {service.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
