import { useEffect, useState } from 'react';

import { AuthProvider, useAuth } from './hooks/useAuth';

import Navbar from './components/layout/Navbar';

import HomePage from './pages/HomePage';

import LoginPage from './pages/LoginPage';

import RegisterPage from './pages/RegisterPage';

import DashboardPage from './pages/DashboardPage';

import AlertsPage from './pages/AlertsPage';

import HistoryPage from './pages/HistoryPage';

import SettingsPage from './pages/SettingsPage';

import { Page } from './types';

import { supabase } from './lib/supabase';

function AppContent() {

const { user, loading } = useAuth();

const [currentPage, setCurrentPage] = useState<Page>('home');

const [unreadAlerts, setUnreadAlerts] = useState(0);

useEffect(() => {

if (loading) return;

if (user) {

if (currentPage === 'home' || currentPage === 'login' || currentPage === 'register') {

  setCurrentPage('dashboard');

}

} else {

if (['dashboard', 'alerts', 'history', 'settings'].includes(currentPage)) {

  setCurrentPage('login');

}

}

}, [user, loading, currentPage]);

useEffect(() => {

if (!user || !['dashboard', 'alerts'].includes(currentPage)) return;

const fetchAlerts = async () => {

try {

  const { count, error } = await supabase

    .from('gas_alerts')

    .select('id', { count: 'exact', head: true })

    .eq('user_id', user.id)

    .eq('acknowledged', false);



  if (error) {

    console.error(error.message);

    return;

  }



  setUnreadAlerts(count ?? 0);

} catch (err) {

  console.error("Fetch error:", err);

}

};

fetchAlerts();

}, [user, currentPage]);

const navigate = (page: Page) => {

if (['dashboard', 'alerts', 'history', 'settings'].includes(page) && !user) {

  setCurrentPage('login');

  return;

}

setCurrentPage(page);

window.scrollTo({ top: 0, behavior: 'smooth' });

};

if (loading) {

return (

  <div className="min-h-screen bg-gray-950 flex items-center justify-center">

    <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />

  </div>

);

}

const isApp = user && ['dashboard', 'alerts', 'history', 'settings'].includes(currentPage);

return (

<div className="min-h-screen bg-gray-950">

  <Navbar

    currentPage={currentPage}

    onNavigate={navigate}

    unreadAlerts={unreadAlerts}

  />



  {currentPage === 'home' && <HomePage onNavigate={navigate} />}

  {currentPage === 'login' && <LoginPage onNavigate={navigate} />}

  {currentPage === 'register' && <RegisterPage onNavigate={navigate} />}

  {isApp && currentPage === 'dashboard' && <DashboardPage />}

  {isApp && currentPage === 'alerts' && <AlertsPage />}

  {isApp && currentPage === 'history' && <HistoryPage />}

  {isApp && currentPage === 'settings' && <SettingsPage />}

</div>

);

}

export default function App() {

return (

<AuthProvider>

  <AppContent />

</AuthProvider>

);

}