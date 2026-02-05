// src/app/page.tsx
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function LandingPage() {
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [router]);

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-100">
      
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-500/30">
              C
            </div>
            <span className="text-xl font-extrabold text-gray-900 tracking-tight hidden sm:block">
              Campus<span className="text-blue-600">Connect</span>
            </span>
          </div>

          {/* Login Button */}
          <button 
            onClick={() => router.push('/login')} 
            className="group relative px-6 py-2.5 bg-gray-900 text-white font-bold rounded-full overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
          >
            <span className="relative z-10 flex items-center gap-2">
              Login <span className="text-gray-400 group-hover:text-white transition">→</span>
            </span>
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        
        {/* Badge */}
        <div className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-bold mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Exclusively for NIT Hamirpur
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight mb-6 leading-tight">
          The Campus <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Marketplace
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-gray-500 max-w-2xl mb-10 leading-relaxed">
          Don't let your old gear gather dust. Buy, sell, and trade books, electronics, and hostel essentials within your college community.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button onClick={() => router.push('/login')} className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-xl shadow-blue-500/30 transition-all hover:scale-105 active:scale-95">
            Start Selling
          </button>
          <button onClick={() => router.push('/login')} className="px-8 py-4 bg-white border-2 border-gray-100 hover:border-blue-100 text-gray-700 font-bold text-lg rounded-2xl transition-all hover:bg-gray-50">
            Browse Items
          </button>
        </div>

        {/* Stats / Trust */}
        <div className="mt-16 pt-8 border-t border-gray-100 grid grid-cols-3 gap-8 md:gap-20">
          <Stat label="Students" value="15+" />
          <Stat label="Items Listed" value="20+" />
          <Stat label="Money Saved" value="₹XXX" />
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="bg-gray-50 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Everything you need</h2>
            <p className="text-gray-500 mt-2">Built specifically for hostel life.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon="⚡️" 
              title="Lightning Fast" 
              desc="List an item in under 30 seconds. No complex forms, just snap and sell."
            />
            <FeatureCard 
              icon="🤝" 
              title="Direct Deals" 
              desc="Connect directly with buyers via WhatsApp. No middlemen, no commissions."
            />
            <FeatureCard 
              icon="🔐" 
              title="Verified Only" 
              desc="Safe environment. Only students with valid college emails can access."
            />
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-white py-12 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm font-medium">
            © 2026 CampusConnect. Built with ❤️ at NITH.
          </p>
          <div className="flex gap-6">
             <a href="#" className="text-gray-400 hover:text-blue-600 transition text-sm font-bold">Privacy</a>
             <a href="#" className="text-gray-400 hover:text-blue-600 transition text-sm font-bold">Terms</a>
             <a href="#" className="text-gray-400 hover:text-blue-600 transition text-sm font-bold">Contact</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

// --- SUB COMPONENTS ---

function Stat({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-2xl md:text-4xl font-black text-gray-900">{value}</span>
      <span className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-wide mt-1">{label}</span>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string, title: string, desc: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
      <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-500 leading-relaxed font-medium">
        {desc}
      </p>
    </div>
  );
}
