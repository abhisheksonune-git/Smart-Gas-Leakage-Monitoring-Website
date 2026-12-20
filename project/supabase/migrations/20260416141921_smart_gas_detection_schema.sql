
/*
  # Smart Gas Leakage Detection System - Database Schema

  1. New Tables
    - `profiles` - Extended user profiles linked to auth.users
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text)
      - `phone` (text)
      - `address` (text)
      - `emergency_contact` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `gas_sensors` - Virtual/physical sensor configurations per user
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text) - e.g. "Kitchen Sensor"
      - `location` (text) - e.g. "Kitchen"
      - `gas_type` (text) - LPG, CNG, Methane, etc.
      - `threshold_warning` (integer) - ppm warning level
      - `threshold_danger` (integer) - ppm danger level
      - `is_active` (boolean)
      - `created_at` (timestamp)

    - `gas_readings` - Historical sensor readings
      - `id` (uuid, primary key)
      - `sensor_id` (uuid, references gas_sensors)
      - `user_id` (uuid, references auth.users)
      - `value` (numeric) - ppm value
      - `status` (text) - normal/warning/danger
      - `recorded_at` (timestamp)

    - `gas_alerts` - Alert event history
      - `id` (uuid, primary key)
      - `sensor_id` (uuid, references gas_sensors)
      - `user_id` (uuid, references auth.users)
      - `sensor_name` (text)
      - `gas_type` (text)
      - `value` (numeric) - ppm at time of alert
      - `level` (text) - warning/danger
      - `acknowledged` (boolean)
      - `acknowledged_at` (timestamp)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data

  3. Functions
    - Auto-create profile on user signup trigger
*/

-- PROFILES TABLE
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  emergency_contact text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- GAS SENSORS TABLE
CREATE TABLE IF NOT EXISTS gas_sensors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Gas Sensor',
  location text NOT NULL DEFAULT 'Unknown',
  gas_type text NOT NULL DEFAULT 'LPG',
  threshold_warning integer NOT NULL DEFAULT 300,
  threshold_danger integer NOT NULL DEFAULT 600,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gas_sensors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sensors"
  ON gas_sensors FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sensors"
  ON gas_sensors FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sensors"
  ON gas_sensors FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sensors"
  ON gas_sensors FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- GAS READINGS TABLE
CREATE TABLE IF NOT EXISTS gas_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id uuid NOT NULL REFERENCES gas_sensors(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  value numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'normal',
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE gas_readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own readings"
  ON gas_readings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own readings"
  ON gas_readings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- GAS ALERTS TABLE
CREATE TABLE IF NOT EXISTS gas_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id uuid NOT NULL REFERENCES gas_sensors(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sensor_name text NOT NULL DEFAULT '',
  gas_type text NOT NULL DEFAULT 'LPG',
  value numeric NOT NULL DEFAULT 0,
  level text NOT NULL DEFAULT 'warning',
  acknowledged boolean NOT NULL DEFAULT false,
  acknowledged_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gas_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON gas_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts"
  ON gas_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON gas_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- INDEX FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_gas_readings_sensor_id ON gas_readings(sensor_id);
CREATE INDEX IF NOT EXISTS idx_gas_readings_user_id ON gas_readings(user_id);
CREATE INDEX IF NOT EXISTS idx_gas_readings_recorded_at ON gas_readings(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_gas_alerts_user_id ON gas_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_gas_alerts_created_at ON gas_alerts(created_at DESC);
