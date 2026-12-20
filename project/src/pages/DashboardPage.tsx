import { RefreshCw, Activity, Volume2, VolumeX } from 'lucide-react';
import SensorCard from '../components/dashboard/SensorCard';
import StatsBar from '../components/dashboard/StatsBar';
import AlertModal from '../components/dashboard/AlertModal';
import { useGasData } from '../hooks/useGasData';
import { useAuth } from '../hooks/useAuth';
import { isAlarmPlaying, stopAlarm } from '../lib/audioAlert';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    sensors, alerts, readings, activeAlert, alarmActive,
    loading, dismissActiveAlert, simulateLeakForSensor,
    resetSensor, toggleSensor,
  } = useGasData();

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'User';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Initializing sensors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-16">
      {activeAlert && (
        <AlertModal alert={activeAlert} onDismiss={dismissActiveAlert} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, <span className="text-orange-400">{firstName}</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <p className="text-gray-400 text-sm">All sensors active · Last updated just now</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {alarmActive && (
              <button
                onClick={() => { stopAlarm(); }}
                className="flex items-center gap-2 bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/30 transition-all animate-pulse"
              >
                <VolumeX className="w-4 h-4" />
                Stop Alarm
              </button>
            )}
            {!alarmActive && isAlarmPlaying() && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <Volume2 className="w-4 h-4" />
                Alarm off
              </div>
            )}
            <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 px-3 py-2 rounded-lg">
              <Activity className="w-4 h-4 text-blue-400" />
              <span className="text-gray-300 text-sm">Live</span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            </div>
          </div>
        </div>

        <div className="mb-8">
          <StatsBar sensors={sensors} alerts={alerts} />
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Sensor Overview</h2>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
            Auto-refresh every 2s
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
          {sensors.map(sensor => (
            <SensorCard
              key={sensor.id}
              sensor={sensor}
              readings={readings[sensor.id] ?? []}
              onSimulateLeak={simulateLeakForSensor}
              onReset={resetSensor}
              onToggle={toggleSensor}
            />
          ))}
        </div>

        <div className="mt-10 bg-gray-800/40 border border-gray-700/50 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Quick Reference — Gas Safety Thresholds
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Normal Range', range: '0 – threshold', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', desc: 'Safe ambient levels. No action needed.' },
              { label: 'Warning Level', range: 'Threshold set', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', desc: 'Elevated reading. Investigate area.' },
              { label: 'Danger Level', range: 'Danger set', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', desc: 'Hazardous. Evacuate and call emergency.' },
            ].map(item => (
              <div key={item.label} className={`${item.bg} border rounded-xl p-4`}>
                <p className={`font-semibold text-sm ${item.color} mb-1`}>{item.label}</p>
                <p className="text-gray-500 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
