import { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Filter, Bell, BellOff } from 'lucide-react';
import { useGasData } from '../hooks/useGasData';

export default function AlertsPage() {
  const { alerts, acknowledgeAlert } = useGasData();
  const [filter, setFilter] = useState<'all' | 'unread' | 'danger' | 'warning'>('all');

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.acknowledged;
    if (filter === 'danger') return a.level === 'danger';
    if (filter === 'warning') return a.level === 'warning';
    return true;
  });

  const unreadCount = alerts.filter(a => !a.acknowledged).length;

  function formatTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <Bell className="w-6 h-6 text-orange-400" />
              Alert History
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {unreadCount > 0 ? (
                <span className="text-orange-400 font-medium">{unreadCount} unacknowledged alert{unreadCount > 1 ? 's' : ''}</span>
              ) : (
                'All alerts acknowledged'
              )}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => alerts.filter(a => !a.acknowledged).forEach(a => acknowledgeAlert(a.id))}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              <CheckCircle className="w-4 h-4" />
              Acknowledge All
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {(['all', 'unread', 'danger', 'warning'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                filter === f
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {f === 'all' ? `All (${alerts.length})` : f === 'unread' ? `Unread (${unreadCount})` : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BellOff className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-gray-400 font-medium">No alerts found</p>
            <p className="text-gray-600 text-sm mt-1">
              {filter === 'all' ? 'All clear — no gas leaks detected.' : `No ${filter} alerts at this time.`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(alert => (
              <div
                key={alert.id}
                className={`bg-gray-800/60 border rounded-xl p-5 transition-all ${
                  !alert.acknowledged
                    ? alert.level === 'danger'
                      ? 'border-red-500/50 shadow-red-500/10 shadow-md'
                      : 'border-orange-500/50 shadow-orange-500/10 shadow-md'
                    : 'border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      alert.level === 'danger'
                        ? !alert.acknowledged ? 'bg-red-500/20' : 'bg-gray-700'
                        : !alert.acknowledged ? 'bg-orange-500/20' : 'bg-gray-700'
                    }`}>
                      <AlertTriangle className={`w-5 h-5 ${
                        alert.acknowledged ? 'text-gray-500' :
                        alert.level === 'danger' ? 'text-red-400' : 'text-orange-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${
                          alert.level === 'danger'
                            ? alert.acknowledged ? 'bg-gray-700 text-gray-400' : 'bg-red-500/20 text-red-400'
                            : alert.acknowledged ? 'bg-gray-700 text-gray-400' : 'bg-orange-500/20 text-orange-400'
                        }`}>
                          {alert.level.toUpperCase()}
                        </span>
                        <span className="text-white font-medium text-sm">{alert.sensor_name}</span>
                        <span className="text-gray-500 text-xs bg-gray-700 px-2 py-0.5 rounded-full">{alert.gas_type}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span className={`text-sm font-mono font-bold ${
                          alert.acknowledged ? 'text-gray-400' :
                          alert.level === 'danger' ? 'text-red-400' : 'text-orange-400'
                        }`}>
                          {alert.value} ppm
                        </span>
                        <span className="flex items-center gap-1 text-gray-500 text-xs">
                          <Clock className="w-3 h-3" />
                          {formatTime(alert.created_at)}
                        </span>
                      </div>
                      {alert.acknowledged && alert.acknowledged_at && (
                        <p className="text-green-500 text-xs mt-1 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Acknowledged {formatTime(alert.acknowledged_at)}
                        </p>
                      )}
                    </div>
                  </div>
                  {!alert.acknowledged && (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="flex-shrink-0 flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-3 py-1.5 rounded-lg transition-all"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
