import { useState, useEffect } from 'react';
import { Settings, User, Bell, Sliders, Save, CheckCircle, Loader, Shield, Phone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useGasData } from '../hooks/useGasData';
import { supabase } from '../lib/supabase';

export default function SettingsPage() {
  const { user } = useAuth();
  const { sensors, updateSensorThresholds } = useGasData();
  const [activeTab, setActiveTab] = useState<'profile' | 'sensors' | 'notifications'>('profile');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [thresholds, setThresholds] = useState<Record<string, { warning: number; danger: number }>>({});

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setFullName(data.full_name ?? '');
        setPhone(data.phone ?? '');
        setAddress(data.address ?? '');
        setEmergencyContact(data.emergency_contact ?? '');
      }
    });
  }, [user]);

  useEffect(() => {
    const init: Record<string, { warning: number; danger: number }> = {};
    sensors.forEach(s => { init[s.id] = { warning: s.threshold_warning, danger: s.threshold_danger }; });
    setThresholds(init);
  }, [sensors]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    await supabase.from('profiles').upsert({
      id: user.id,
      full_name: fullName,
      phone,
      address,
      emergency_contact: emergencyContact,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const saveThresholds = async (sensorId: string) => {
    const t = thresholds[sensorId];
    if (!t) return;
    await updateSensorThresholds(sensorId, t.warning, t.danger);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'sensors', label: 'Sensor Config', icon: Sliders },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-gray-950 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-400" />
            Settings
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage your account, sensors, and notification preferences</p>
        </div>

        {saved && (
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 mb-6">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <p className="text-green-400 text-sm font-medium">Changes saved successfully!</p>
          </div>
        )}

        <div className="flex items-center gap-2 mb-8 border-b border-gray-800 pb-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'profile' | 'sensors' | 'notifications')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-4 pb-5 border-b border-gray-700">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center text-2xl text-white font-black">
                {(fullName || user?.email || 'U')[0].toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold">{fullName || 'Your Name'}</p>
                <p className="text-gray-400 text-sm">{user?.email}</p>
                <p className="text-gray-600 text-xs mt-1">Member since {new Date(user?.created_at ?? '').toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all text-sm"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 pl-10 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all text-sm"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-gray-400 text-sm font-medium mb-2">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all text-sm"
                  placeholder="123 Main Street, City, State"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  <span className="flex items-center gap-2">
                    Emergency Contact
                    <span className="text-orange-400 text-xs bg-orange-500/10 px-2 py-0.5 rounded-full">Important</span>
                  </span>
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={e => setEmergencyContact(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all text-sm"
                  placeholder="Name · Phone Number"
                />
              </div>
            </div>

            <button
              onClick={saveProfile}
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all"
            >
              {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        )}

        {activeTab === 'sensors' && (
          <div className="space-y-4">
            {sensors.map(sensor => (
              <div key={sensor.id} className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h3 className="text-white font-semibold">{sensor.name}</h3>
                    <p className="text-gray-400 text-sm">{sensor.location} · {sensor.gas_type}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${sensor.is_active ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-500'}`}>
                    {sensor.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-orange-400 text-xs font-semibold mb-2 uppercase tracking-wider">Warning Threshold (ppm)</label>
                    <input
                      type="number"
                      min="50"
                      max="1000"
                      value={thresholds[sensor.id]?.warning ?? sensor.threshold_warning}
                      onChange={e => setThresholds(prev => ({ ...prev, [sensor.id]: { ...prev[sensor.id], warning: parseInt(e.target.value) || sensor.threshold_warning } }))}
                      className="w-full bg-gray-900 border border-orange-500/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 transition-all text-sm font-mono"
                    />
                    <p className="text-gray-600 text-xs mt-1">Triggers warning alert</p>
                  </div>
                  <div>
                    <label className="block text-red-400 text-xs font-semibold mb-2 uppercase tracking-wider">Danger Threshold (ppm)</label>
                    <input
                      type="number"
                      min="100"
                      max="2000"
                      value={thresholds[sensor.id]?.danger ?? sensor.threshold_danger}
                      onChange={e => setThresholds(prev => ({ ...prev, [sensor.id]: { ...prev[sensor.id], danger: parseInt(e.target.value) || sensor.threshold_danger } }))}
                      className="w-full bg-gray-900 border border-red-500/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20 transition-all text-sm font-mono"
                    />
                    <p className="text-gray-600 text-xs mt-1">Triggers danger alarm</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <button
                    onClick={() => saveThresholds(sensor.id)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Thresholds
                  </button>
                  <div className="text-gray-600 text-xs">
                    Default: Warning {sensor.threshold_warning} · Danger {sensor.threshold_danger} ppm
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-orange-400" />
                Alert Preferences
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Danger Level Alarm', desc: 'Play audible alarm when danger threshold exceeded', defaultOn: true },
                  { label: 'Warning Notifications', desc: 'Show notification on warning threshold reached', defaultOn: true },
                  { label: 'Sensor Offline Alerts', desc: 'Alert when a sensor goes offline', defaultOn: true },
                  { label: 'Daily Summary', desc: 'Receive a daily safety summary report', defaultOn: false },
                ].map(item => (
                  <div key={item.label} className="flex items-start justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700/50">
                    <div>
                      <p className="text-white text-sm font-medium">{item.label}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0 ml-4 mt-0.5 ${item.defaultOn ? 'bg-blue-600' : 'bg-gray-700'}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${item.defaultOn ? 'left-6' : 'left-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
              <p className="text-orange-400 font-semibold text-sm mb-1 flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Browser Notifications
              </p>
              <p className="text-gray-400 text-xs mb-3">Enable browser notifications for real-time alerts even when the app is in the background.</p>
              <button
                onClick={() => 'Notification' in window && Notification.requestPermission()}
                className="bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-400 text-sm px-4 py-2 rounded-lg transition-all font-medium"
              >
                Enable Browser Notifications
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
