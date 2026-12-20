import { Flame, Shield, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-950 border-t border-gray-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <Flame className="w-5 h-5 text-white" />
                </div>
                <Shield className="w-4 h-4 text-blue-400 absolute -top-1 -right-1" />
              </div>
              <div>
                <p className="text-white font-bold">GasGuard Pro</p>
                <p className="text-gray-500 text-xs">Smart Safety System</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              Advanced LPG and commercial gas leak detection platform. Protecting homes and businesses with real-time monitoring, instant alerts, and intelligent safety controls.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {['Twitter', 'LinkedIn', 'GitHub'].map(s => (
                <div key={s} className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-700 hover:text-white cursor-pointer transition-all text-xs font-bold">
                  {s[0]}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Product</h3>
            <ul className="space-y-2.5">
              {['Features', 'How It Works', 'Pricing', 'API Docs', 'Changelog'].map(item => (
                <li key={item}>
                  <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <Phone className="w-4 h-4 text-orange-500 flex-shrink-0" />
                +1 (800) GAS-SAFE
              </li>
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <Mail className="w-4 h-4 text-orange-500 flex-shrink-0" />
                support@gasguard.io
              </li>
              <li className="flex items-start gap-2 text-gray-400 text-sm">
                <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                123 Safety Ave, Tech City, TC 00001
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} GasGuard Pro. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {['Privacy Policy', 'Terms of Service', 'Safety Guidelines'].map(item => (
              <a key={item} href="#" className="text-gray-500 hover:text-gray-300 text-xs transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
