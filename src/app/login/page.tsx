// src/app/login/page.tsx
'use client';
import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from '@/lib/firebase'; 
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  
  // State
  const [isRegistering, setIsRegistering] = useState(true); // Default to Register screen
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form Data
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [hostel, setHostel] = useState('');
  const [phone, setPhone] = useState('');

  const COLLEGE_DOMAIN = 'nith.ac.in'; 
  
  // Hostel List (Your specific list)
  const HOSTELS = [
    "Kailash", "Himadri", "Udaygiri", "Neelkanth", 
    "Dhauladhar", "Vindhyachal", "Shivalik", 
    "Ambika", "Parvati", "Mani-Mahesh", "Aravali", "Satpura"
  ];

  // --- 1. HANDLE REGISTRATION (Form + Google) ---
  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate Form First
    if (!fullName || !rollNo || !hostel) {
      setError("Please fill all required fields before signing in.");
      setLoading(false);
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // 1. Domain Check
      if (!user.email?.endsWith(COLLEGE_DOMAIN)) {
        await signOut(auth);
        setError(`Access restricted to ${COLLEGE_DOMAIN} emails only.`);
        setLoading(false);
        return;
      }

      // 2. Save Full Profile to Database
      // We use setDoc with merge:true to avoid overwriting if they double-clicked
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: fullName,
        rollNo: rollNo,
        hostel: hostel,
        phone: phone || "Not Provided",
        createdAt: new Date(),
        role: "student"
      }, { merge: true });

      // 3. Redirect
      router.push('/dashboard');

    } catch (err: any) {
      console.error(err);
      setError("Registration failed. " + err.message);
      setLoading(false);
    }
  };

  // --- 2. HANDLE EXISTING LOGIN (Google Only) ---
  const handleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // 1. Domain Check
      if (!user.email?.endsWith(COLLEGE_DOMAIN)) {
        await signOut(auth);
        setError(`Access restricted to ${COLLEGE_DOMAIN} emails only.`);
        setLoading(false);
        return;
      }

      // 2. Check if Profile Exists
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists()) {
        // User Found -> Go to Dashboard
        router.push('/dashboard');
      } else {
        // User Not Found -> Force them to Register
        await signOut(auth);
        setError("Account not found. Please fill the Registration form first.");
        setIsRegistering(true); // Switch tab to Register
        setLoading(false);
      }

    } catch (err: any) {
      setError("Login failed. " + err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* --- TOGGLE TABS --- */}
        <div className="flex bg-gray-100 p-1 m-2 rounded-2xl">
          <button 
            onClick={() => { setIsRegistering(true); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${isRegistering ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            New Student Registration
          </button>
          <button 
            onClick={() => { setIsRegistering(false); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${!isRegistering ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Existing User Login
          </button>
        </div>

        <div className="p-8 pt-6">
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold text-gray-900">
              {isRegistering ? "Create Profile" : "Welcome Back"}
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              {isRegistering ? "Fill details to enable Google Sign-In" : "Continue to CampusConnect"}
            </p>
          </div>

          {/* ERROR ALERT */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl font-bold flex items-start gap-2">
              <span className="mt-0.5">⚠️</span> 
              <span>{error}</span>
            </div>
          )}

          {/* --- FORM SECTION (Only for Registration) --- */}
          {isRegistering ? (
            <form onSubmit={handleRegistration} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Full Name</label>
                <input 
                  type="text" required 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition text-gray-900" 
                  placeholder="e.g. Sumit Singh"
                  value={fullName} onChange={e => setFullName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Roll No</label>
                  <input 
                    type="text" required 
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition text-gray-900" 
                    placeholder="25ECE..."
                    value={rollNo} onChange={e => setRollNo(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Hostel</label>
                  <select 
                    required 
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition text-gray-900 appearance-none"
                    value={hostel} onChange={e => setHostel(e.target.value)}
                  >
                    <option value="">Select...</option>
                    {HOSTELS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Phone (Optional)</label>
                <input 
                  type="tel" 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition text-gray-900" 
                  placeholder="98765..."
                  value={phone} onChange={e => setPhone(e.target.value)}
                />
              </div>

              {/* REGISTER BUTTON */}
              <button 
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black transition shadow-lg flex items-center justify-center gap-3"
              >
                {loading ? 'Creating Profile...' : (
                  <>
                    <span>Sign Up with Google</span>
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 bg-white rounded-full p-0.5" alt="G" />
                  </>
                )}
              </button>

            </form>
          ) : (
            
            /* --- LOGIN SECTION (Only Button) --- */
            <div className="py-8">
               <button 
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-white border-2 border-gray-200 text-gray-800 font-bold py-4 rounded-xl hover:bg-gray-50 hover:border-blue-500 transition flex items-center justify-center gap-3"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="G" />
                <span>Continue with Google</span>
              </button>
              <p className="text-center text-xs text-gray-400 mt-6">
                Only for students with registered profiles.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}