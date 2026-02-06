'use client';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'firebase/auth'; // 👈 Added onAuthStateChanged
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

// 🏫 The Official Hostel List
const HOSTELS = [
  "Satpura Hostel",
  "Himgiri Hostel",
  "Kailash Hostel (Girls)",
  "Mani Mahesh Hostel",
  "Neelkanth Hostel",
  "Parvati Hostel (Girls)",
  "Ambika Hostel (Girls)",
  "Udaygiri Hostel",
  "Dhauladhar Hostel",
  "Vindhyachal Hostel"
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true); // 👈 Default to true to check session first
  const [isLogin, setIsLogin] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    rollNo: '',
    hostel: HOSTELS[0],
    phone: ''
  });

  // 👇 NEW: Check if user is ALREADY logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is already logged in! Redirect to dashboard.
        console.log("User found, redirecting...");
        router.push('/dashboard');
      } else {
        // No user found, show the login form.
        setLoading(false);
      }
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, [router]);

  const handleGoogleAuth = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        router.push('/dashboard');
      } else {
        setGoogleUser(user);
        setShowOnboarding(true);
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      alert("Authentication Failed.");
      setLoading(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.rollNo || !formData.hostel) return alert("Please fill required fields!");

    setLoading(true);
    try {
      await setDoc(doc(db, "users", googleUser.uid), {
        email: googleUser.email,
        fullName: googleUser.displayName,
        photoURL: googleUser.photoURL,
        rollNo: formData.rollNo,
        hostel: formData.hostel,
        phone: formData.phone || "Not Provided",
        createdAt: serverTimestamp(),
        role: 'student'
      });
      router.push('/dashboard');
    } catch (error) {
      alert("Error creating account: " + error);
      setLoading(false);
    }
  };

  // --- RENDER: LOADING SPINNER (While checking session) ---
  if (loading && !showOnboarding && !googleUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // --- RENDER: ONBOARDING FORM ---
  if (showOnboarding) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 animate-fade-in-up">
          <div className="text-center mb-6">
             <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">📝</div>
             <h2 className="text-2xl font-bold text-slate-900">One Last Step!</h2>
             <p className="text-slate-500 text-sm">We need your campus details to verify you.</p>
          </div>

          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
              <input disabled value={googleUser?.displayName} className="w-full bg-slate-100 p-3 rounded-xl border border-slate-200 text-slate-500 cursor-not-allowed" />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Roll Number <span className="text-red-500">*</span></label>
              <input 
                required 
                placeholder="e.g. 25bec102" 
                value={formData.rollNo}
                onChange={e => setFormData({...formData, rollNo: e.target.value})}
                className="w-full bg-white p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Hostel <span className="text-red-500">*</span></label>
              <select 
                value={formData.hostel}
                onChange={e => setFormData({...formData, hostel: e.target.value})}
                className="w-full bg-white p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {HOSTELS.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone Number (Optional)</label>
              <input 
                placeholder="+91..." 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-white p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>

            <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition mt-4">
              {loading ? "Creating Profile..." : "Complete Setup 🚀"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- RENDER: LOGIN SCREEN ---
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
       {/* Background Blobs (Matches Layout) */}
       <div className="absolute top-[-10%] right-[-5%] h-[300px] w-[300px] rounded-full bg-purple-400/30 blur-[80px]"></div>
       <div className="absolute bottom-[-10%] left-[-5%] h-[300px] w-[300px] rounded-full bg-blue-400/30 blur-[80px]"></div>

      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 relative overflow-hidden">
        
        {/* Toggle Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
          <button onClick={() => setIsLogin(true)} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Existing User</button>
          <button onClick={() => setIsLogin(false)} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${!isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>New Student</button>
        </div>

        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30 text-white text-3xl font-bold">C</div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{isLogin ? "Welcome Back!" : "Join CampusConnect"}</h1>
          <p className="text-slate-500 mt-2">{isLogin ? "Login to access your dashboard" : "The exclusive marketplace for NIT Hamirpur"}</p>
        </div>

        <button onClick={handleGoogleAuth} disabled={loading} className="w-full group relative flex items-center justify-center gap-3 bg-white border-2 border-slate-100 p-4 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 shadow-sm">
          {loading ? (
             <span className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
          ) : (
            <>
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="Google" />
              <span className="font-bold text-slate-700 group-hover:text-blue-700 transition">
                {isLogin ? "Continue with Google" : "Create Account with Google"}
              </span>
            </>
          )}
        </button>
        
        <p className="text-center text-xs text-slate-400 mt-8">Only for students of <strong>NIT Hamirpur</strong></p>
      </div>
    </div>
  );
}