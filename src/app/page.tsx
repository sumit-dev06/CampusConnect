'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function LandingPage() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // 1. Check if user is already logged in
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/dashboard'); // 👈 AUTO REDIRECT
      }
    });

    // 2. Scroll Effect
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => {
      unsubscribe();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [router]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 overflow-x-hidden relative">
      
      {/* --- 🎨 ANIMATED BACKGROUND --- */}
      <div className="fixed inset-0 -z-10">
         <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-400/30 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-400/30 rounded-full blur-[120px] animate-pulse delay-700"></div>
         <div className="absolute top-[40%] left-[40%] w-[400px] h-[400px] bg-pink-300/20 rounded-full blur-[100px]"></div>
      </div>

      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/70 backdrop-blur-xl border-b border-white/50 py-4 shadow-sm' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-fuchsia-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">C</div>
            <span className="font-black text-xl tracking-tight">Connect.</span>
          </div>

          <div className="hidden md:flex gap-8">
             <button onClick={() => scrollToSection('features')} className="text-sm font-bold text-slate-500 hover:text-slate-900 transition">Features</button>
             <button onClick={() => scrollToSection('guidelines')} className="text-sm font-bold text-slate-500 hover:text-slate-900 transition">Guidelines</button>
             <button onClick={() => scrollToSection('contact')} className="text-sm font-bold text-slate-500 hover:text-slate-900 transition">Contact</button>
          </div>

          <button 
            onClick={() => router.push('/login')} 
            className="bg-slate-900 hover:bg-black text-white px-6 py-2.5 rounded-full font-bold text-sm hover:scale-105 transition shadow-xl shadow-slate-900/20"
          >
            Launch App 🚀
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-40 pb-20 relative">
        <div className="animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 border border-white/60 shadow-sm backdrop-blur-md mb-8">
              <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-600 tracking-wide uppercase">Live at NIT Hamirpur</span>
           </div>
           
           <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900 leading-[0.9] mb-6">
             Campus<br />
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-fuchsia-500 to-orange-500">
               Marketplace.
             </span>
           </h1>
           
           <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
             The exclusive platform for NITH students to buy, sell, and find items. 
             <span className="text-slate-900 font-bold"> No middlemen. No spam. Just us.</span>
           </p>

           <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
             <button 
               onClick={() => router.push('/login')} 
               className="px-8 py-4 bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-blue-500/30 transition-all hover:-translate-y-1 hover:shadow-fuchsia-500/40 w-full sm:w-auto"
             >
               Connect Now
             </button>
             <button 
               onClick={() => scrollToSection('features')}
               className="px-8 py-4 bg-white/50 backdrop-blur-md border border-white/60 text-slate-700 rounded-2xl font-bold text-lg hover:bg-white transition-all w-full sm:w-auto"
             >
               See Features ↓
             </button>
           </div>
        </div>
      </main>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="py-32 px-4 relative">
         <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-black text-center mb-16 text-slate-900 tracking-tight">Everything you need. <br/><span className="text-slate-400">Nothing you don't.</span></h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-[2rem] hover:shadow-xl transition-all hover:-translate-y-2 group">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition">🛒</div>
                  <h3 className="text-2xl font-bold mb-3">Marketplace</h3>
                  <p className="text-slate-500 leading-relaxed">Buy and sell coolers, drafters, and cycles. Chat instantly with sellers and meet at Nescafe to close the deal.</p>
               </div>
               
               <div className="bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-[2rem] hover:shadow-xl transition-all hover:-translate-y-2 group">
                  <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition">📢</div>
                  <h3 className="text-2xl font-bold mb-3">Lost & Found</h3>
                  <p className="text-slate-500 leading-relaxed">Lost your ID card? Found a key? Post it here. Our smart system helps reunite items with owners quickly.</p>
               </div>

               <div className="bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-[2rem] hover:shadow-xl transition-all hover:-translate-y-2 group">
                  <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition">💬</div>
                  <h3 className="text-2xl font-bold mb-3">Secure Chat</h3>
                  <p className="text-slate-500 leading-relaxed">No need to share phone numbers immediately. Chat securely within the app to negotiate prices.</p>
               </div>
            </div>
         </div>
      </section>

      {/* --- GUIDELINES --- */}
      <section id="guidelines" className="py-20 bg-slate-900 text-white rounded-[3rem] mx-4 mb-20 shadow-2xl relative overflow-hidden">
         <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
         <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
            <span className="text-blue-400 font-bold tracking-widest uppercase text-xs">Community Safety</span>
            <h2 className="text-3xl md:text-5xl font-black mt-4 mb-10">How we keep it safe.</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
               <div className="bg-white/10 p-6 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-xl mb-2 text-blue-300">✅ NITH Email Only</h4>
                  <p className="text-slate-300 text-sm">You must have an @nith.ac.in email to create an account. No outsiders allowed.</p>
               </div>
               <div className="bg-white/10 p-6 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-xl mb-2 text-purple-300">📍 Public Meetings</h4>
                  <p className="text-slate-300 text-sm">Always meet in public spots like Open Air Theatre (OAT) or Nescafe for exchanges.</p>
               </div>
            </div>
         </div>
      </section>

      {/* --- FOOTER --- */}
      <section id="contact" className="py-20 px-4 text-center">
         <h2 className="text-4xl font-black text-slate-900 mb-8">Built by Students, for Students.</h2>
         <a href="mailto:25bec102@nith.ac.in?subject=CampusConnect Inquiry" className="inline-flex items-center gap-4 bg-white border border-slate-200 px-8 py-6 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-white text-2xl group-hover:rotate-12 transition">✉️</div>
            <div className="text-left">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Have an issue?</p>
               <p className="text-xl font-bold text-slate-900">Contact the Developers</p>
            </div>
         </a>
      </section>

    </div>
  );
}