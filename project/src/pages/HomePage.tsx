import { useState, useEffect } from 'react';
import {
  Shield, Zap, Bell, Activity, Lock, Wifi, ChevronRight,
  CheckCircle, AlertTriangle, Phone, Building, Home, Factory
} from 'lucide-react';
import Footer from '../components/layout/Footer';
import { Page } from '../types';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev + step >= target) { clearInterval(timer); return target; }
        return prev + step;
      });
    }, 25);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}{suffix}</span>;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [activeTab, setActiveTab] = useState(0);

  const features = [
    { icon: Activity, title: 'Real-Time Monitoring', desc: 'Continuous 24/7 gas level surveillance with millisecond response times. Never miss a critical reading.', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { icon: Bell, title: 'Instant Alerts', desc: 'Multi-channel notifications via app, SMS, and alarm. Wake up to danger before it escalates.', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    { icon: Zap, title: 'Smart Detection', desc: 'AI-powered gas signature recognition. Distinguishes LPG, CNG, Methane, and natural gas with 99.7% accuracy.', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { icon: Shield, title: 'Multi-Zone Protection', desc: 'Deploy sensors across multiple rooms and zones from one central dashboard with individual threshold controls.', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
    { icon: Wifi, title: 'IoT Connected', desc: 'Seamlessly integrates with your smart home ecosystem. Compatible with all major IoT platforms and protocols.', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
    { icon: Lock, title: 'Secure & Private', desc: 'End-to-end encrypted data with zero-knowledge architecture. Your safety data stays yours.', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
  ];

  const steps = [
    { step: '01', title: 'Install Sensors', desc: 'Place smart sensors in key areas — kitchen, utility room, garage. Quick 5-minute setup with no wiring required.' },
    { step: '02', title: 'Connect & Configure', desc: 'Link sensors to the GasGuard app. Set custom thresholds for warning and danger levels based on your space.' },
    { step: '03', title: 'Monitor Live', desc: 'Watch real-time gas readings on your dashboard. The system analyses patterns continuously for early detection.' },
    { step: '04', title: 'Receive Alerts', desc: 'Get instant alarms and notifications the moment anomalies are detected. Take action before disaster strikes.' },
  ];

  const useCases = [
    { icon: Home, title: 'Residential', desc: 'Protect your family from invisible gas leaks in kitchens, basements, and utility areas.' },
    { icon: Building, title: 'Commercial', desc: 'Safeguard restaurants, hotels, and office buildings with enterprise-grade monitoring.' },
    { icon: Factory, title: 'Industrial', desc: 'Industrial-strength detection for factories, warehouses, and chemical storage facilities.' },
  ];

  const gasTypes = [
    { name: 'LPG', desc: 'Liquefied Petroleum Gas', color: 'text-orange-400', threshold: '300 ppm warning · 600 ppm danger' },
    { name: 'CNG', desc: 'Compressed Natural Gas', color: 'text-blue-400', threshold: '250 ppm warning · 500 ppm danger' },
    { name: 'Methane', desc: 'CH4 / Natural Gas', color: 'text-cyan-400', threshold: '350 ppm warning · 700 ppm danger' },
    { name: 'Butane', desc: 'Commercial Gas', color: 'text-yellow-400', threshold: '300 ppm warning · 600 ppm danger' },
  ];

  return (
    <div className="bg-gray-950 min-h-screen">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/3 rounded-full blur-3xl" />
        </div>

        <div className="absolute inset-0 opacity-[0.03]">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="absolute border-b border-gray-500" style={{ top: `${i * 5.5}%`, left: 0, right: 0 }} />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="absolute border-r border-gray-500" style={{ left: `${i * 5.5}%`, top: 0, bottom: 0 }} />
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-orange-400 text-sm font-medium">System Active — Real-time Monitoring Enabled</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
            Smart Gas
            <span className="block bg-gradient-to-r from-orange-500 via-red-500 to-rose-500 bg-clip-text text-transparent">
              Leakage Detection
            </span>
          </h1>

          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Professional-grade IoT platform for detecting LPG, CNG, and household gas leaks.
            Instant alerts, real-time monitoring, and complete control from one dashboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => onNavigate('register')}
              className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 rounded-xl font-semibold text-base shadow-xl shadow-orange-500/25 transition-all hover:scale-105"
            >
              Start Monitoring Free
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-8 py-4 rounded-xl font-semibold text-base transition-all"
            >
              <Shield className="w-4 h-4" />
              Sign In
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[
              { v: 50000, s: '+', label: 'Protected Homes' },
              { v: 99, s: '.7%', label: 'Detection Accuracy' },
              { v: 500, s: 'ms', label: 'Response Time' },
              { v: 24, s: '/7', label: 'Monitoring' },
            ].map((stat, i) => (
              <div key={i} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4">
                <p className="text-2xl font-black text-white">
                  <AnimatedCounter target={stat.v} suffix={stat.s} />
                </p>
                <p className="text-gray-500 text-xs mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex items-start justify-center pt-2">
            <div className="w-1 h-2 bg-gray-400 rounded-full" />
          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-orange-400 text-sm font-semibold uppercase tracking-wider mb-3">Core Features</p>
            <h2 className="text-4xl font-bold text-white mb-4">Everything You Need to Stay Safe</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              A complete safety ecosystem built for homes, businesses, and industrial facilities of all sizes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className={`${f.bg} border rounded-2xl p-6 hover:scale-105 transition-transform duration-300`}>
                <div className={`w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-blue-400 text-sm font-semibold uppercase tracking-wider mb-3">Gas Detection</p>
            <h2 className="text-4xl font-bold text-white mb-4">Multi-Gas Detection Support</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Supports detection of all major commercial and household gas types with calibrated thresholds.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {gasTypes.map((g, i) => (
              <div key={i} className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-all">
                <p className={`text-3xl font-black mb-2 ${g.color}`}>{g.name}</p>
                <p className="text-white font-medium text-sm mb-3">{g.desc}</p>
                <p className="text-gray-500 text-xs leading-relaxed">{g.threshold}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-green-400 text-xs">Supported</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-24 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">Setup Guide</p>
            <h2 className="text-4xl font-bold text-white mb-4">Up and Running in Minutes</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Four simple steps to complete gas leak protection for your property.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-orange-500/30 via-blue-500/30 to-green-500/30" />
            {steps.map((s, i) => (
              <div key={i} className="relative text-center group">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-800 to-gray-700 border-2 border-gray-600 group-hover:border-orange-500/50 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all">
                  <span className="text-2xl font-black text-orange-400">{s.step}</span>
                </div>
                <h3 className="text-white font-semibold mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Built for Every Environment</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {useCases.map((u, i) => (
              <div key={i} className="bg-gradient-to-b from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-8 text-center hover:border-orange-500/30 transition-all group">
                <div className="w-16 h-16 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-orange-500/20 transition-all">
                  <u.icon className="w-8 h-8 text-orange-400" />
                </div>
                <h3 className="text-white font-bold text-xl mb-3">{u.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex items-center justify-center gap-3 mb-0 bg-red-500/5 border-y border-red-500/20 py-3">
        <AlertTriangle className="w-4 h-4 text-red-400" />
        <p className="text-red-300 text-sm font-medium">Emergency: Smell gas? Evacuate immediately and call 911 / your local emergency number</p>
        <Phone className="w-4 h-4 text-green-400" />
      </div>

      <section className="py-24 bg-gradient-to-b from-gray-900 to-gray-950">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Start Protecting Your Home Today</h2>
          <p className="text-gray-400 text-lg mb-8">Join thousands of families and businesses who trust GasGuard for their safety.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('register')}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-10 py-4 rounded-xl font-semibold text-base shadow-xl shadow-orange-500/25 transition-all hover:scale-105"
            >
              Create Free Account
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <p className="text-gray-600 text-sm mt-4">No credit card required — Full access, zero cost</p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
