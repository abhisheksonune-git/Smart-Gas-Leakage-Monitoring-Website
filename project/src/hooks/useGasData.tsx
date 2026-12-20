import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { GasSensor, GasAlert, GasStatus } from '../types';
import { startAlarm, stopAlarm, playWarningBeep } from '../lib/audioAlert';
import { useAuth } from './useAuth';

const DEFAULT_SENSORS = [
  { name: 'Kitchen Sensor', location: 'Kitchen', gas_type: 'LPG', threshold_warning: 300, threshold_danger: 600 },
  { name: 'Utility Room', location: 'Utility Room', gas_type: 'CNG', threshold_warning: 250, threshold_danger: 500 },
  { name: 'Garage Sensor', location: 'Garage', gas_type: 'Methane', threshold_warning: 350, threshold_danger: 700 },
  { name: 'Basement Sensor', location: 'Basement', gas_type: 'LPG', threshold_warning: 300, threshold_danger: 600 },
];

function getStatus(value: number, warning: number, danger: number): GasStatus {
  if (value >= danger) return 'danger';
  if (value >= warning) return 'warning';
  return 'normal';
}

function randomFluctuation(base: number, range: number) {
  return Math.max(0, base + (Math.random() - 0.5) * range);
}

export function useGasData() {
  const { user } = useAuth();
  const [sensors, setSensors] = useState<GasSensor[]>([]);
  const [alerts, setAlerts] = useState<GasAlert[]>([]);
  const [readings, setReadings] = useState<Record<string, number[]>>({});
  const [activeAlert, setActiveAlert] = useState<GasAlert | null>(null);
  const [alarmActive, setAlarmActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const baseValues = useRef<Record<string, number>>({});
  const alertCooldowns = useRef<Record<string, number>>({});

  const loadSensors = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('gas_sensors')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at');

    if (data && data.length > 0) {
      const enriched = data.map(s => ({
        ...s,
        currentValue: baseValues.current[s.id] ?? 50,
        status: 'normal' as GasStatus,
      }));
      setSensors(enriched);
      data.forEach(s => {
        if (baseValues.current[s.id] === undefined) baseValues.current[s.id] = 50;
      });
    } else {
      await createDefaultSensors();
    }
    setLoading(false);
  }, [user]);

  const createDefaultSensors = async () => {
    if (!user) return;
    const toInsert = DEFAULT_SENSORS.map(s => ({ ...s, user_id: user.id, is_active: true }));
    const { data } = await supabase.from('gas_sensors').insert(toInsert).select();
    if (data) {
      const enriched = data.map(s => ({ ...s, currentValue: 50, status: 'normal' as GasStatus }));
      setSensors(enriched);
      data.forEach(s => { baseValues.current[s.id] = 50; });
    }
  };

  const loadAlerts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('gas_alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setAlerts(data);
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSensors();
      loadAlerts();
    }
  }, [user, loadSensors, loadAlerts]);

  useEffect(() => {
    if (sensors.length === 0) return;

    const interval = setInterval(async () => {
      setSensors(prev => {
        const now = Date.now();
        return prev.map(sensor => {
          if (!sensor.is_active) return sensor;
          const base = baseValues.current[sensor.id] ?? 50;
          const newVal = Math.round(randomFluctuation(base, 30));
          baseValues.current[sensor.id] = Math.max(10, Math.min(newVal, sensor.threshold_danger * 1.2));
          const status = getStatus(newVal, sensor.threshold_warning, sensor.threshold_danger);

          if (status !== 'normal') {
            const cooldown = alertCooldowns.current[sensor.id] ?? 0;
            if (now - cooldown > 15000) {
              alertCooldowns.current[sensor.id] = now;
              triggerAlert(sensor, newVal, status);
            }
          }

          return { ...sensor, currentValue: newVal, status };
        });
      });

      setReadings(prev => {
        const updated = { ...prev };
        sensors.forEach(sensor => {
          const val = baseValues.current[sensor.id] ?? 50;
          const arr = updated[sensor.id] ?? [];
          updated[sensor.id] = [...arr.slice(-29), Math.round(val)];
        });
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [sensors.length]);

  const triggerAlert = async (sensor: GasSensor, value: number, level: 'warning' | 'danger') => {
    if (!user) return;

    const alertData = {
      sensor_id: sensor.id,
      user_id: user.id,
      sensor_name: sensor.name,
      gas_type: sensor.gas_type,
      value,
      level,
      acknowledged: false,
    };

    const { data } = await supabase.from('gas_alerts').insert(alertData).select().maybeSingle();
    if (data) {
      setAlerts(prev => [data, ...prev]);
      setActiveAlert(data);
      if (level === 'danger') {
        startAlarm();
        setAlarmActive(true);
      } else {
        playWarningBeep();
      }
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    await supabase.from('gas_alerts')
      .update({ acknowledged: true, acknowledged_at: new Date().toISOString() })
      .eq('id', alertId);

    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, acknowledged: true } : a));
    if (activeAlert?.id === alertId) {
      setActiveAlert(null);
      stopAlarm();
      setAlarmActive(false);
    }
  };

  const dismissActiveAlert = () => {
    if (activeAlert) acknowledgeAlert(activeAlert.id);
    stopAlarm();
    setAlarmActive(false);
    setActiveAlert(null);
  };

  const simulateLeakForSensor = (sensorId: string) => {
    const sensor = sensors.find(s => s.id === sensorId);
    if (!sensor) return;
    baseValues.current[sensorId] = sensor.threshold_danger + 50;
  };

  const resetSensor = (sensorId: string) => {
    baseValues.current[sensorId] = 50;
    stopAlarm();
    setAlarmActive(false);
  };

  const updateSensorThresholds = async (sensorId: string, warning: number, danger: number) => {
    await supabase.from('gas_sensors')
      .update({ threshold_warning: warning, threshold_danger: danger })
      .eq('id', sensorId);
    setSensors(prev => prev.map(s => s.id === sensorId ? { ...s, threshold_warning: warning, threshold_danger: danger } : s));
  };

  const toggleSensor = async (sensorId: string) => {
    const sensor = sensors.find(s => s.id === sensorId);
    if (!sensor) return;
    await supabase.from('gas_sensors').update({ is_active: !sensor.is_active }).eq('id', sensorId);
    setSensors(prev => prev.map(s => s.id === sensorId ? { ...s, is_active: !s.is_active } : s));
  };

  return {
    sensors,
    alerts,
    readings,
    activeAlert,
    alarmActive,
    loading,
    acknowledgeAlert,
    dismissActiveAlert,
    simulateLeakForSensor,
    resetSensor,
    updateSensorThresholds,
    toggleSensor,
    refetchAlerts: loadAlerts,
  };
}
