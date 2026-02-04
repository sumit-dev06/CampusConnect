// src/app/login/page.tsx
'use client';
import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from '@/lib/firebase'; 
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔒 CONFIGURATION: Change this to your college domain
  const COLLEGE_DOMAIN = 'nith.ac.in'; 
  // Tip: For testing, you can allow gmail too: const ALLOWED_DOMAINS = ['nith.ac.in', 'gmail.com'];

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const email = user.email || '';

      // 🛑 SECURITY CHECK
      if (!email.endsWith(COLLEGE_DOMAIN)) {
        await signOut(auth); // Log them out immediately
        setError(`Sorry! Access is restricted to ${COLLEGE_DOMAIN} emails only.`);
        setLoading(false);
        return;
      }

      // ✅ Success
      router.push('/dashboard');
      
    } catch (err: any) {
      console.error(err);
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="w-full max-w-md bg-white p-8 shadow-2xl rounded-2xl text-center border border-gray-100">
        
        {/* Logo / Icon Area */}
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl">🎓</span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Login</h1>
        <p className="text-gray-500 mb-8">
          Exclusive Marketplace for <span className="font-semibold text-blue-600">NIT Hamirpur</span>
        </p>

        {/* The Error Box */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-6">
            ⚠️ {error}
          </div>
        )}

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 text-gray-700 font-bold py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-sm"
        >
          {loading ? (
             <span>Verifying ID...</span>
          ) : (
            <>
              <img 
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                alt="Google" 
                className="w-6 h-6"
              />
              <span>Continue with College ID</span>
            </>
          )}
        </button>

        <p className="mt-6 text-xs text-gray-400">
          By continuing, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
}