import { useState } from 'react';
import { BarChart2, TrendingUp, TrendingDown, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';
import { useGasData } from '../hooks/useGasData';

function ReadingsChart({ sensorId, readings }: { sensorId: string; readings: number[] }) {
  if (readings.length < 2) return <div className="h-20 flex items-center justify-center text-gray-600 text-sm">No data yet</div>;
  const max = Math.max(...readings, 100);
  const w = 400;
  const h = 80;
  const pts = readings.map((v, i) => {
    const x = (i / (readings.length - 1)) * w;
    const y = h - (v / max) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = readings[readings.length - 1];
  const prev = readings[readings.length - 2] ?? last;
  const trend = last - prev;
  const color = last > 600 ? '#ef4444' : last > 300 ? '#f97316' : '#22c55e';
  const fill = last > 600 ? 'rgba(239,68,68,0.1)' : last > 300 ? 'rgba(249,115,22,0.1)' : 'rgba(34,197,94,0.1)';
  const fillPath = `M 0,${h} L ${pts[0]} L ${pts.join(' L ')} L ${w},${h} Z`;

  return (
    <div className="relative" key={sensorId}>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} className="overflow-visible" preserveAspectRatio="none">
        <path d={fillPath} fill={fill} />
        <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={(readings.length - 1) / (readings.length - 1) * w} cy={h - (last / max) * h} r="4" fill={color} />
      </svg>
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-500">← 30 readings ago</span>
        <div className="flex items-center gap-2">
          {trend > 0 ? (
            <TrendingUp className="w-3.5 h-3.5 text-red-400" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-green-400" />
          )}
          <span style={{ color }} className="text-xs font-mono font-bold">{last} ppm</span>
        </div>
        <span className="text-xs text-gray-500">Now →</span>
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { sensors, alerts, readings } = useGasData();
  const [activeTab, setActiveTab] = useState<'charts' | 'log'>('charts');

  const today = new Date().toDateString();
  const todayAlerts = alerts.filter(a => new Date(a.created_at).toDateString() === today);
  const dangerCount = alerts.filter(a => a.level === 'danger').length;
  const warningCount = alerts.filter(a => a.level === 'warning').length;

  function formatTime(iso: string) {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <BarChart2 className="w-6 h-6 text-blue-400" />
            History & Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1">Gas level trends and complete event log</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Alerts', value: alerts.length, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
            { label: 'Danger Events', value: dangerCount, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
            { label: 'Warnings', value: warningCount, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
            { label: 'Today\'s Alerts', value: todayAlerts.length, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} border rounded-xl p-4`}>
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-gray-500 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-6">
          {[
            { id: 'charts', label: 'Live Charts' },
            { id: 'log', label: 'Event Log' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'charts' | 'log')}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sensors.map(sensor => (
              <div key={sensor.id} className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold text-sm">{sensor.name}</h3>
                    <p className="text-gray-500 text-xs">{sensor.location} · {sensor.gas_type}</p>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    sensor.status === 'danger' ? 'bg-red-500/20 text-red-400' :
                    sensor.status === 'warning' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {sensor.status ?? 'normal'}
                  </div>
                </div>
                <ReadingsChart sensorId={sensor.id} readings={readings[sensor.id] ?? []} />
                <div className="flex justify-between text-xs text-gray-600 mt-2 pt-2 border-t border-gray-700/50">
                  <span>Warning: {sensor.threshold_warning} ppm</span>
                  <span>Danger: {sensor.threshold_danger} ppm</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'log' && (
          <div className="bg-gray-800/40 border border-gray-700 rounded-2xl overflow-hidden">
            {alerts.length === 0 ? (
              <div className="py-16 text-center">
                <CheckCircle className="w-12 h-12 text-green-500/30 mx-auto mb-3" />
                <p className="text-gray-400">No events recorded yet</p>
                <p className="text-gray-600 text-sm mt-1">Events appear here when gas levels trigger alerts</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-700/50">
                <div className="grid grid-cols-5 gap-2 px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <span className="col-span-2">Sensor / Location</span>
                  <span>Level</span>
                  <span>Value</span>
                  <span>Time</span>
                </div>
                {alerts.map(a => (
                  <div key={a.id} className="grid grid-cols-5 gap-2 px-5 py-3 hover:bg-gray-700/20 transition-colors items-center">
                    <div className="col-span-2 flex items-center gap-2">
                      {a.acknowledged ? (
                        <CheckCircle className="w-4 h-4 text-gray-600 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${a.level === 'danger' ? 'text-red-400' : 'text-orange-400'}`} />
                      )}
                      <div>
                        <p className="text-white text-xs font-medium">{a.sensor_name}</p>
                        <p className="text-gray-500 text-xs">{a.gas_type}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full w-fit ${
                      a.level === 'danger'
                        ? a.acknowledged ? 'bg-gray-700 text-gray-400' : 'bg-red-500/20 text-red-400'
                        : a.acknowledged ? 'bg-gray-700 text-gray-400' : 'bg-orange-500/20 text-orange-400'
                    }`}>
                      {a.level}
                    </span>
                    <span className={`text-xs font-mono font-bold ${a.acknowledged ? 'text-gray-500' : a.level === 'danger' ? 'text-red-400' : 'text-orange-400'}`}>
                      {a.value} ppm
                    </span>
                    <div className="flex items-center gap-1 text-gray-500 text-xs">
                      <Calendar className="w-3 h-3" />
                      {formatTime(a.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
