import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, RotateCcw, Power } from 'lucide-react';
import GasGauge from './GasGauge';
import { GasSensor, GasStatus } from '../../types';

interface SensorCardProps {
  sensor: GasSensor;
  readings: number[];
  onSimulateLeak: (id: string) => void;
  onReset: (id: string) => void;
  onToggle: (id: string) => void;
}

function MiniChart({ data, status }: { data: number[]; status: GasStatus }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 100);
  const w = 120;
  const h = 30;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - (v / max) * h;
    return `${x},${y}`;
  });
  const color = status === 'danger' ? '#ef4444' : status === 'warning' ? '#f97316' : '#22c55e';
  const fillColor = status === 'danger' ? 'rgba(239,68,68,0.15)' : status === 'warning' ? 'rgba(249,115,22,0.15)' : 'rgba(34,197,94,0.15)';
  const fillPath = `M 0,${h} L ${pts[0]} L ${pts.join(' L ')} L ${w},${h} Z`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <path d={fillPath} fill={fillColor} />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const GAS_TYPE_COLORS: Record<string, string> = {
  LPG: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  CNG: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Methane: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
};

export default function SensorCard({ sensor, readings, onSimulateLeak, onReset, onToggle }: SensorCardProps) {
  const status = sensor.status ?? 'normal';
  const value = sensor.currentValue ?? 0;

  const borderColor = !sensor.is_active
    ? 'border-gray-700'
    : status === 'danger'
    ? 'border-red-500/60 shadow-red-500/20 shadow-lg'
    : status === 'warning'
    ? 'border-orange-500/60 shadow-orange-500/20 shadow-lg'
    : 'border-gray-700 hover:border-gray-600';

  const StatusIcon = !sensor.is_active
    ? XCircle
    : status === 'danger'
    ? AlertTriangle
    : status === 'warning'
    ? AlertTriangle
    : CheckCircle;

  const statusColor = !sensor.is_active
    ? 'text-gray-500'
    : status === 'danger'
    ? 'text-red-400'
    : status === 'warning'
    ? 'text-orange-400'
    : 'text-green-400';

  const statusLabel = !sensor.is_active ? 'Inactive' : status === 'danger' ? 'DANGER' : status === 'warning' ? 'WARNING' : 'Normal';

  const gasColorClass = GAS_TYPE_COLORS[sensor.gas_type] ?? 'bg-gray-500/20 text-gray-400 border-gray-500/30';

  return (
    <div className={`bg-gray-800/60 border rounded-2xl p-5 transition-all duration-300 ${borderColor} ${status === 'danger' ? 'animate-pulse-slow' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-sm">{sensor.name}</h3>
          <p className="text-gray-500 text-xs mt-0.5">{sensor.location}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${gasColorClass}`}>
            {sensor.gas_type}
          </span>
          <button
            onClick={() => onToggle(sensor.id)}
            className={`p-1.5 rounded-lg transition-all ${sensor.is_active ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-gray-700 text-gray-500 hover:bg-gray-600'}`}
            title={sensor.is_active ? 'Deactivate sensor' : 'Activate sensor'}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col items-center">
          {sensor.is_active ? (
            <GasGauge
              value={value}
              max={sensor.threshold_danger * 1.5}
              warning={sensor.threshold_warning}
              danger={sensor.threshold_danger}
              size={120}
            />
          ) : (
            <div className="w-[120px] h-[120px] flex items-center justify-center">
              <div className="text-center">
                <XCircle className="w-10 h-10 text-gray-600 mx-auto mb-1" />
                <p className="text-gray-600 text-xs">Offline</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 pl-4 space-y-3">
          <div className={`flex items-center gap-1.5 ${statusColor}`}>
            <StatusIcon className="w-4 h-4" />
            <span className="text-sm font-semibold">{statusLabel}</span>
            {status !== 'normal' && sensor.is_active && (
              <span className="w-2 h-2 rounded-full bg-current animate-ping ml-1" />
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Warning</span>
              <span className="text-orange-400 font-mono">{sensor.threshold_warning} ppm</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Danger</span>
              <span className="text-red-400 font-mono">{sensor.threshold_danger} ppm</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <Activity className="w-3 h-3 text-gray-500" />
              <span className="text-xs text-gray-500">Last 30 readings</span>
            </div>
            <MiniChart data={readings} status={status} />
          </div>
        </div>
      </div>

      {sensor.is_active && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700/50">
          <button
            onClick={() => onSimulateLeak(sensor.id)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs py-2 rounded-lg transition-all font-medium"
          >
            <Zap className="w-3.5 h-3.5" />
            Simulate Leak
          </button>
          <button
            onClick={() => onReset(sensor.id)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 text-gray-400 text-xs py-2 rounded-lg transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
