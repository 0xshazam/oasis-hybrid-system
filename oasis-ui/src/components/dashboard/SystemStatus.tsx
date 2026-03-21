import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { SystemStatus as SystemStatusType } from '@/lib/types';
import { format } from 'date-fns';
import { Activity, Clock, Database, Wifi } from 'lucide-react';

const cardClass = 'backdrop-blur-xl bg-white/95 dark:bg-[#152238]/70 border border-gray-200/60 dark:border-[#2D3D69]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-blue-900/20 transition-all duration-300';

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
    { icon: Activity, label: 'Kafka', status: status.kafka },
    { icon: Wifi, label: 'gRPC', status: status.grpc },
    { icon: Database, label: 'Database', status: status.database },
  ];

  return (
    <Card className={cardClass}>
      <CardContent className="pt-5 pb-4 px-5 space-y-3">
        {/* Title row */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-gray-500 dark:text-gray-400">System Status</span>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Clock className="h-3 w-3" />
            <span className="font-mono">{format(new Date(status.lastUpdate), 'HH:mm:ss')}</span>
          </div>
        </div>

        {/* Service rows */}
        {services.map((service) => (
          <div key={service.label} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-100 dark:bg-[#0A1628]/50 hover:bg-gray-200 dark:hover:bg-[#0A1628]/80 transition-colors duration-200">
            <div className="flex items-center gap-2.5">
              <service.icon className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{service.label}</span>
            </div>
            <Badge variant="outline" className={`${getStatusColor(service.status)} capitalize text-[10px] font-semibold h-5`}>
              {service.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
