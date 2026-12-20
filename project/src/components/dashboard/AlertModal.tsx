import { AlertTriangle, X, Volume2, VolumeX, Phone, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GasAlert } from '../../types';
import { stopAlarm } from '../../lib/audioAlert';

interface AlertModalProps {
  alert: GasAlert;
  onDismiss: () => void;
}

export default function AlertModal({ alert, onDismiss }: AlertModalProps) {
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleMute = () => {
    if (!muted) stopAlarm();
    setMuted(!muted);
  };

  const isDanger = alert.level === 'danger';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div className={`relative w-full max-w-md rounded-2xl border overflow-hidden ${
        isDanger ? 'border-red-500 bg-gray-900' : 'border-orange-500 bg-gray-900'
      }`}>
        <div className={`h-1.5 w-full ${isDanger ? 'bg-gradient-to-r from-red-600 to-red-400' : 'bg-gradient-to-r from-orange-500 to-yellow-500'}`} />

        <div className={`px-6 py-4 flex items-center justify-between ${isDanger ? 'bg-red-500/10' : 'bg-orange-500/10'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isDanger ? 'bg-red-500/20' : 'bg-orange-500/20'
            }`}>
              <AlertTriangle className={`w-6 h-6 ${isDanger ? 'text-red-400 animate-bounce' : 'text-orange-400'}`} />
            </div>
            <div>
              <h2 className={`font-bold text-lg ${isDanger ? 'text-red-400' : 'text-orange-400'}`}>
                {isDanger ? 'DANGER: Gas Leak Detected!' : 'WARNING: Gas Level High!'}
              </h2>
              <p className="text-gray-400 text-sm">{alert.sensor_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 transition-all"
              title={muted ? 'Unmute alarm' : 'Mute alarm'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-pulse" />}
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">Gas Type</p>
              <p className="text-white font-bold text-lg">{alert.gas_type}</p>
            </div>
            <div className={`rounded-xl p-3 ${isDanger ? 'bg-red-500/10 border border-red-500/30' : 'bg-orange-500/10 border border-orange-500/30'}`}>
              <p className="text-gray-500 text-xs mb-1">Detected Level</p>
              <p className={`font-bold text-lg ${isDanger ? 'text-red-400' : 'text-orange-400'}`}>
                {alert.value} <span className="text-sm font-normal">ppm</span>
              </p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">Location</p>
              <p className="text-white font-semibold text-sm">{alert.sensor_name}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">Duration</p>
              <p className="text-white font-mono font-semibold">
                {Math.floor(elapsed / 60).toString().padStart(2, '0')}:{(elapsed % 60).toString().padStart(2, '0')}
              </p>
            </div>
          </div>

          {isDanger && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-2">
              <p className="text-red-400 font-semibold text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Immediate Actions Required
              </p>
              <ul className="space-y-1.5 text-sm text-gray-300">
                <li className="flex items-center gap-2"><Wind className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" /> Ventilate the area immediately</li>
                <li className="flex items-center gap-2"><span className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 text-center font-bold">!</span> Do NOT switch electrical appliances</li>
                <li className="flex items-center gap-2"><span className="w-3.5 h-3.5 text-red-400 flex-shrink-0 text-center font-bold">!</span> Close main gas valve</li>
                <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Evacuate and call emergency services</li>
              </ul>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onDismiss}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
                isDanger
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-orange-500 hover:bg-orange-600 text-white'
              }`}
            >
              Acknowledge Alert
            </button>
            <button
              onClick={() => window.open('tel:911')}
              className="px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-all"
            >
              <Phone className="w-4 h-4" />
              911
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
