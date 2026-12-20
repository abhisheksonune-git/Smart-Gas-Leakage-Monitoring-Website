import { Activity, AlertTriangle, CheckCircle, Wifi, Clock } from 'lucide-react';
import { GasSensor, GasAlert } from '../../types';

interface StatsBarProps {
  sensors: GasSensor[];
  alerts: GasAlert[];
}

export default function StatsBar({ sensors, alerts }: StatsBarProps) {
  const activeSensors = sensors.filter(s => s.is_active).length;
  const dangerSensors = sensors.filter(s => s.status === 'danger').length;
  const warningSensors = sensors.filter(s => s.status === 'warning').length;
  const unacknowledged = alerts.filter(a => !a.acknowledged).length;
  const todayAlerts = alerts.filter(a => {
    const today = new Date().toDateString();
    return new Date(a.created_at).toDateString() === today;
  }).length;

  const stats = [
    {
      label: 'Active Sensors',
      value: `${activeSensors}/${sensors.length}`,
      icon: Wifi,
      color: activeSensors === sensors.length ? 'text-green-400' : 'text-yellow-400',
      bg: activeSensors === sensors.length ? 'bg-green-500/10 border-green-500/20' : 'bg-yellow-500/10 border-yellow-500/20',
    },
    {
      label: 'System Status',
      value: dangerSensors > 0 ? 'DANGER' : warningSensors > 0 ? 'WARNING' : 'Normal',
      icon: dangerSensors > 0 ? AlertTriangle : CheckCircle,
      color: dangerSensors > 0 ? 'text-red-400' : warningSensors > 0 ? 'text-orange-400' : 'text-green-400',
      bg: dangerSensors > 0 ? 'bg-red-500/10 border-red-500/20' : warningSensors > 0 ? 'bg-orange-500/10 border-orange-500/20' : 'bg-green-500/10 border-green-500/20',
    },
    {
      label: 'Unacknowledged',
      value: unacknowledged.toString(),
      icon: AlertTriangle,
      color: unacknowledged > 0 ? 'text-red-400' : 'text-gray-400',
      bg: unacknowledged > 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-gray-700/50 border-gray-600',
    },
    {
      label: "Today's Alerts",
      value: todayAlerts.toString(),
      icon: Clock,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      label: 'Monitoring',
      value: '24/7',
      icon: Activity,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map(stat => (
        <div key={stat.label} className={`${stat.bg} border rounded-xl p-4 flex items-center gap-3`}>
          <div className={`${stat.color} flex-shrink-0`}>
            <stat.icon className="w-5 h-5" />
          </div>
          <div>
            <p className={`font-bold text-lg leading-tight ${stat.color}`}>{stat.value}</p>
            <p className="text-gray-500 text-xs leading-tight mt-0.5">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
