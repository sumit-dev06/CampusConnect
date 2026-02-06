'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { collection, query, onSnapshot, orderBy, deleteDoc, doc, getDoc } from 'firebase/firestore';
import LostFound from '@/components/LostFound';

const ADMIN_EMAIL = "25bec102@nith.ac.in"; 

export default function Dashboard() {
  const router = useRouter();
  
  // -- Data --
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // -- UI --
  const [activeTab, setActiveTab] = useState('market');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [showDonate, setShowDonate] = useState(false);
  
  // -- Sidebar State --
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsMobile(true);
        setSidebarOpen(false);
      } else {
        setIsMobile(false);
        setSidebarOpen(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);

    const unsubscribeAuth = auth.onAuthStateChanged(async (u) => {
      if (u) {
        setUser(u);
        const userDoc = await getDoc(doc(db, "users", u.uid));
        if (userDoc.exists()) setUserData(userDoc.data());
      } else {
        router.push('/login');
      }
    });

    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribeData = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    const savedWishlist = localStorage.getItem('campus_wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    return () => { 
      window.removeEventListener('resize', handleResize);
      unsubscribeAuth(); 
      unsubscribeData(); 
    };
  }, [router]);

  const toggleWishlist = (e: any, id: string) => {
    e.stopPropagation();
    let newWishlist = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist, id];
    setWishlist(newWishlist);
    localStorage.setItem('campus_wishlist', JSON.stringify(newWishlist));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
      setSelectedItem(null);
    } catch (error) { alert("Error deleting"); }
  };

  const displayProducts = products.filter(p => {
    if (activeTab === 'wishlist') return wishlist.includes(p.id);
    if (activeTab === 'my-items') return p.sellerEmail === user?.email;
    return p.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <div className="animate-spin h-12 w-12 border-4 border-fuchsia-600 border-t-transparent rounded-full shadow-lg shadow-fuchsia-500/50"></div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans text-slate-900 relative selection:bg-fuchsia-300 selection:text-fuchsia-900">
      
      {/* 🎨 AURORA BLOBS */}
      <div className="fixed inset-0 -z-10 bg-slate-50 pointer-events-none">
         <div className="absolute top-[-10%] right-[-5%] h-[500px] w-[500px] rounded-full bg-purple-400/30 blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-10%] left-[-5%] h-[500px] w-[500px] rounded-full bg-blue-400/30 blur-[120px] animate-pulse delay-1000"></div>
      </div>

      {/* MOBILE OVERLAY */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* ✨ GLASS SIDEBAR */}
      <aside 
        className={`
          flex flex-col border-r border-white/50 z-50 transition-all duration-300 ease-in-out
          bg-white/70 backdrop-blur-2xl
          ${isMobile ? 'fixed inset-y-0 left-0 h-full w-72 shadow-2xl' : 'relative h-full'}
          ${!isMobile && isSidebarOpen ? 'w-72' : ''}
          ${!isMobile && !isSidebarOpen ? 'w-0 overflow-hidden border-none' : ''}
          ${isMobile && !isSidebarOpen ? '-translate-x-full' : 'translate-x-0'}
        `}
      >
        <div className="flex items-center justify-between p-6 h-24 min-w-[18rem]">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-fuchsia-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">C</div>
              {/* 👇 NAME CHANGED HERE */}
              <span className="font-black text-2xl bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">CampusConnect</span>
           </div>
           <button onClick={() => setSidebarOpen(false)} className="p-2 bg-white/50 rounded-xl hover:bg-white text-slate-500 hover:text-red-500 transition">✕</button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-3 min-w-[18rem]">
           <NavItem icon="🏠" label="Marketplace" active={activeTab === 'market'} onClick={() => setActiveTab('market')} color="blue" />
           <NavItem icon="📢" label="Lost & Found" active={activeTab === 'lost-found'} onClick={() => setActiveTab('lost-found')} color="rose" />
           <NavItem icon="❤️" label="Wishlist" active={activeTab === 'wishlist'} onClick={() => setActiveTab('wishlist')} count={wishlist.length} color="pink" />
           <NavItem icon="📦" label="My Listings" active={activeTab === 'my-items'} onClick={() => setActiveTab('my-items')} color="purple" />
           
           <div className="pt-6">
             <div onClick={() => setShowDonate(true)} className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-100 cursor-pointer hover:shadow-md transition">
               <span className="text-xl">☕</span>
               <span className="font-bold text-sm text-yellow-800">Support Dev</span>
             </div>
           </div>
        </nav>

        <div className="p-6 border-t border-white/50 min-w-[18rem]">
           <button onClick={() => router.push('/sell')} className="w-full bg-gradient-to-r from-slate-900 to-slate-800 hover:from-blue-600 hover:to-fuchsia-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-slate-900/20 hover:shadow-fuchsia-500/30 transition-all hover:-translate-y-1">
             + SELL ITEM
           </button>
        </div>
      </aside>

      {/* ✨ MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Header */}
        <header className="h-24 bg-white/60 backdrop-blur-xl border-b border-white/40 flex items-center justify-between px-8 shrink-0 z-30">
           <div className="flex items-center gap-4 w-full max-w-xl">
             <button 
               onClick={() => setSidebarOpen(!isSidebarOpen)} 
               className="p-3 -ml-2 text-slate-500 hover:bg-white/50 rounded-xl transition"
             >
               {isSidebarOpen && !isMobile ? (
                 <span className="text-xl font-bold">✕</span>
               ) : (
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
               )}
             </button>
             
             <div className="relative w-full group">
               <span className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-fuchsia-500 transition-colors">🔍</span>
               <input 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search coolers, cycles..."
                 className="w-full bg-white/50 border border-white/60 py-3 pl-12 pr-4 rounded-2xl text-sm font-bold text-slate-700 placeholder:text-slate-400/80 focus:outline-none focus:ring-4 focus:ring-fuchsia-500/10 focus:border-fuchsia-500/50 transition-all shadow-sm"
               />
             </div>
           </div>

           <div onClick={() => setShowProfile(true)} className="w-11 h-11 bg-gradient-to-tr from-fuchsia-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold cursor-pointer ml-4 shadow-lg ring-4 ring-white/50 hover:scale-105 transition-transform">
              {userData?.fullName?.charAt(0) || "U"}
           </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 pb-32">
           {activeTab === 'lost-found' ? (
             <LostFound />
           ) : (
             <>
               <div className="mb-10">
                 <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 tracking-tight">
                   {activeTab === 'market' ? 'Discover ✨' : activeTab === 'wishlist' ? 'Your Wishlist ❤️' : 'Your Inventory 📦'}
                 </h1>
                 <p className="text-slate-500 font-medium mt-1">Found {displayProducts.length} items</p>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                 {displayProducts.map((item) => (
                   <div key={item.id} onClick={() => setSelectedItem(item)} className="group bg-white/80 backdrop-blur-md rounded-[2rem] border border-white/60 overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2 transition-all duration-300 relative flex flex-col h-full">
                     <button onClick={(e) => toggleWishlist(e, item.id)} className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md p-2.5 rounded-full shadow-sm hover:scale-110 transition active:scale-95 text-lg">
                       {wishlist.includes(item.id) ? '❤️' : '🤍'}
                     </button>
                     
                     <div className="h-52 bg-slate-100 relative flex items-center justify-center overflow-hidden">
                       {item.imageUrl ? (
                         <img src={item.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out" />
                       ) : (
                         <span className="text-5xl grayscale opacity-20">📸</span>
                       )}
                       <span className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">{item.hostel || "NITH"}</span>
                     </div>
                     
                     <div className="p-6 flex-1 flex flex-col">
                       <h3 className="font-bold text-slate-900 line-clamp-1 text-lg mb-1 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                       <p className="text-xs text-slate-400 font-bold uppercase mb-4 tracking-wider">{item.sellerEmail.split('@')[0]}</p>
                       
                       <div className="mt-auto flex items-center justify-between">
                          <span className="text-2xl font-black text-slate-900">₹{item.price}</span>
                          <span className="text-xs font-bold text-white bg-black group-hover:bg-blue-600 px-3 py-1.5 rounded-full transition-colors">VIEW</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             </>
           )}
        </div>
      </main>

      {/* --- MODALS --- */}
      {selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md" onClick={() => setSelectedItem(null)}>
          <div className="bg-white rounded-[2.5rem] w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] animate-scale-up border border-white/20" onClick={e => e.stopPropagation()}>
             <div className="w-full md:w-1/2 bg-slate-50 flex items-center justify-center p-8 relative">
               {selectedItem.imageUrl ? <img src={selectedItem.imageUrl} className="max-h-80 object-contain drop-shadow-2xl rounded-2xl" /> : <span className="text-8xl opacity-10">📦</span>}
             </div>
             <div className="w-full md:w-1/2 p-10 overflow-y-auto bg-white/90 backdrop-blur-xl">
               <div className="flex justify-between items-start">
                 <div>
                    <h2 className="text-3xl font-black text-slate-900 leading-tight">{selectedItem.title}</h2>
                    <p className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-fuchsia-600 font-black mt-2">₹{selectedItem.price}</p>
                 </div>
                 <button onClick={() => setSelectedItem(null)} className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition">✕</button>
               </div>
               <div className="mt-8 bg-slate-50/80 p-5 rounded-3xl border border-slate-100 text-sm text-slate-600 leading-relaxed font-medium">
                 {selectedItem.description || "No description."}
               </div>
               <div className="mt-6 grid grid-cols-2 gap-4">
                  <InfoBox label="Hostel" value={selectedItem.hostel} icon="📍" />
                  <InfoBox label="Seller" value={selectedItem.sellerEmail.split('@')[0]} icon="👤" />
               </div>
               <div className="mt-8 flex gap-3">
                 <a 
                   href={`mailto:${selectedItem.sellerEmail}?subject=Interest in ${selectedItem.title}&body=Hi, I am interested in buying ${selectedItem.title}.`}
                   className="flex-1 bg-gradient-to-r from-blue-600 to-fuchsia-600 hover:from-blue-700 hover:to-fuchsia-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-fuchsia-500/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                 >
                   ✉️ Email Seller
                 </a>
                 {(user?.email === selectedItem.sellerEmail || user?.email === ADMIN_EMAIL) && (
                   <button onClick={() => handleDelete(selectedItem.id)} className="px-6 border-2 border-red-100 text-red-500 font-bold rounded-2xl hover:bg-red-50 transition">Delete</button>
                 )}
               </div>
             </div>
          </div>
        </div>
      )}

      {showProfile && userData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md" onClick={() => setShowProfile(false)}>
           <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm text-center shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
              <div className="w-24 h-24 bg-gradient-to-tr from-fuchsia-500 to-purple-600 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-4 shadow-xl ring-4 ring-white">{userData.fullName?.charAt(0)}</div>
              <h2 className="text-2xl font-black text-slate-900">{userData.fullName}</h2>
              <p className="text-slate-500 text-sm mb-6 font-medium">{userData.email}</p>
              <div className="bg-slate-50 p-5 rounded-2xl mb-6 text-sm border border-slate-100 text-left space-y-2">
                 <div className="flex justify-between"><span className="font-bold text-slate-400 text-xs uppercase">Roll No</span><span className="font-bold">{userData.rollNo}</span></div>
                 <div className="flex justify-between"><span className="font-bold text-slate-400 text-xs uppercase">Hostel</span><span className="font-bold">{userData.hostel}</span></div>
              </div>
              <button onClick={() => signOut(auth)} className="w-full py-3.5 bg-red-50 text-red-500 font-bold rounded-xl hover:bg-red-100 transition">Log Out</button>
           </div>
        </div>
      )}

      {showDonate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowDonate(false)}>
           <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm text-center animate-scale-up" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowDonate(false)} className="absolute top-5 right-5 text-slate-300 hover:text-slate-900">✕</button>
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">☕</div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">Fuel the Devs?</h2>
              <p className="text-slate-500 text-sm mb-6">Server costs are real! Help us keep running.</p>
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200 mb-6 flex flex-col items-center justify-center">
                 <img src="/qr.png" alt="QR Code" className="w-40 h-40 opacity-80 mix-blend-multiply"/>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">UPI Accepted</p>
              </div>
              <button className="w-full py-3.5 bg-gradient-to-r from-yellow-400 to-orange-500 font-bold rounded-xl text-white shadow-lg shadow-orange-500/30">Sent! ❤️</button>
           </div>
        </div>
      )}

    </div>
  );
}

// --- FANCY NAV ITEM ---
function NavItem({ icon, label, active, onClick, count, color }: any) {
  const activeClasses = {
    blue: "bg-blue-50 text-blue-600",
    rose: "bg-rose-50 text-rose-600",
    pink: "bg-pink-50 text-pink-600",
    purple: "bg-purple-50 text-purple-600"
  }[color as string] || "bg-indigo-50 text-indigo-600";

  return (
    <div 
      onClick={onClick} 
      className={`
        flex items-center justify-between px-4 py-3.5 rounded-2xl cursor-pointer transition-all duration-300 group
        ${active ? `${activeClasses} font-bold shadow-sm` : 'text-slate-500 hover:bg-white/50 hover:shadow-sm hover:text-slate-900'}
      `}
    >
      <div className="flex items-center gap-4">
        <span className={`text-xl transition-transform duration-300 group-hover:scale-110 ${active ? 'scale-110' : ''}`}>{icon}</span>
        <span className="font-medium text-sm tracking-tight">{label}</span>
      </div>
      {count > 0 && <span className="flex h-5 w-5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-bold rounded-full items-center justify-center shadow-md">{count}</span>}
    </div>
  );
}

function InfoBox({ label, value, icon }: any) {
   return <div className="flex items-center gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl"><span className="text-2xl bg-white p-2.5 rounded-xl shadow-sm">{icon}</span><div><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p><p className="font-bold text-slate-900 text-sm">{value}</p></div></div>;
}