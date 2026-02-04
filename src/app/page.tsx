// src/app/page.tsx
'use client';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white">
      
      {/* Navigation */}
      <nav className="flex justify-between items-center p-6 max-w-6xl mx-auto">
        <div className="text-2xl font-bold text-blue-600 tracking-tighter">CampusConnect</div>
        <button 
          onClick={() => router.push('/login')}
          className="text-gray-600 font-medium hover:text-blue-600 transition"
        >
          Login
        </button>
      </nav>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 pt-10 pb-20 text-center">
        <div className="inline-block bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
          🚀 Exclusively for NIT Hamirpur
        </div>
        
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
          The Trusted Way to <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Buy & Sell on Campus.
          </span>
        </h1>
        
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Don't get scammed by outsiders. Buy books, electronics, and furniture directly from your seniors and batchmates. Verified student emails only.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => router.push('/login')}
            className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg hover:shadow-blue-500/30"
          >
            Start Selling Now
          </button>
          <button 
             onClick={() => router.push('/dashboard')} // Just to browse
             className="bg-gray-100 text-gray-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-200 transition"
          >
            Browse Items
          </button>
        </div>
      </main>

      {/* Features Grid */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-10">
            
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Verified Students</h3>
              <p className="text-gray-500">Only students with a valid college email ID can list items. No fake profiles.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Quick Connect</h3>
              <p className="text-gray-500">Find something you like? Connect directly via email and meet on campus.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Zero Commission</h3>
              <p className="text-gray-500">We don't charge any fees. You keep 100% of the sale price.</p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-10 text-gray-400 text-sm">
        Built with ❤️ for Campus
      </footer>
    </div>
  );
}
