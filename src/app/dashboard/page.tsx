// src/app/dashboard/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { collection, query, onSnapshot, orderBy, deleteDoc, doc, getDoc } from 'firebase/firestore';

const ADMIN_EMAIL = "25bec102@nith.ac.in"; 
const CREATOR_EMAIL = "sumit66x@gmail.com";
const UPI_ID = "your-upi-id@okaxis";          
const UPI_NAME = "Sumit Singh";

interface Product {
  id: string; title: string; price: number; hostel: string; imageUrl?: string;
  sellerEmail: string; rollNo?: string; phoneNumber?: string; description?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Student'); 
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('market');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);
  const [showDonate, setShowDonate] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // 🟢 CHANGED: Default is now FALSE (Closed by default)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setUserEmail(user.email);
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) setUserName(userDoc.data().fullName.split(' ')[0]); 
      } else {
        router.push('/login');
      }
    });

    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribeData = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
      setProducts(items);
      setLoading(false);
    });

    const savedWishlist = localStorage.getItem('campus_wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    return () => { unsubscribeAuth(); unsubscribeData(); };
  }, [router]);

  useEffect(() => {
    if (!loading) {
      const validWishlist = wishlist.filter(id => products.some(p => p.id === id));
      if (validWishlist.length !== wishlist.length) {
        setWishlist(validWishlist);
        localStorage.setItem('campus_wishlist', JSON.stringify(validWishlist));
      }
    }
  }, [products, loading]);

  const toggleWishlist = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    let newWishlist = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist, id];
    setWishlist(newWishlist);
    localStorage.setItem('campus_wishlist', JSON.stringify(newWishlist));
  };

  const handleDelete = async (id: string) => {
    if (confirm("Permanently delete this item?")) {
      await deleteDoc(doc(db, "products", id));
      setSelectedItem(null);
    }
  };

  const displayProducts = products.filter(p => {
    if (activeTab === 'wishlist') return wishlist.includes(p.id);
    if (activeTab === 'my-items') return p.sellerEmail === userEmail;
    return p.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-gray-500">Loading CampusConnect...</div>;

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans relative overflow-hidden">
      
      {/* --- SIDEBAR --- */}
      <aside 
        className={`fixed md:relative z-30 h-full bg-white border-r border-gray-200 transition-all duration-300 ease-in-out flex flex-col
          ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:w-0 md:translate-x-0 overflow-hidden border-none'}
        `}
      >
        <div className="p-6 flex justify-between items-center shrink-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 whitespace-nowrap">
            Campus<span className="text-blue-600">Connect</span>
          </h1>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-500">✕</button>
        </div>

        <nav className="flex-1 px-4 py-6 flex flex-col gap-4">
          <SidebarItem icon="🏠" label="Marketplace" active={activeTab === 'market'} onClick={() => setActiveTab('market')} />
          <SidebarItem icon="❤️" label="Wishlist" active={activeTab === 'wishlist'} onClick={() => setActiveTab('wishlist')} badge={wishlist.length > 0 ? wishlist.length : undefined}/>
          <SidebarItem icon="📦" label="My Listings" active={activeTab === 'my-items'} onClick={() => setActiveTab('my-items')} />
          
          <div className="flex-1"></div> 

          <button onClick={() => router.push('/sell')} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 whitespace-nowrap">
             <span>+</span> Sell Item
          </button>
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-6 md:p-10 h-screen overflow-y-auto flex flex-col">
        
        {/* HEADER */}
        <header className="flex flex-col-reverse md:flex-row justify-between items-center gap-4 mb-8 shrink-0">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 transition">
              {isSidebarOpen ? '◀' : '☰'}
            </button>
            <div className="relative w-full md:w-96 group">
              <span className="absolute left-4 top-3.5 text-gray-400">🔍</span>
              <input type="text" placeholder="Search items..." className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <button onClick={() => setShowDonate(true)} className="flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-bold text-xs border border-yellow-200 hover:bg-yellow-200 transition">
               ☕ Support
            </button>
            
            <div className="h-6 w-px bg-gray-300 mx-1"></div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-3">
                 <a href={`mailto:${CREATOR_EMAIL}`} title="Contact Creator" className="text-xs text-gray-400 hover:text-blue-500 transition font-medium">
                  ✉️ Contact
                </a>
                <p className="text-sm font-bold text-gray-900">{userName}</p>
              </div>
              
              <div className="h-9 w-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {userName.charAt(0)}
              </div>
            </div>

            <button onClick={() => signOut(auth)} className="ml-2 p-2 text-gray-400 hover:text-red-600 transition" title="Logout">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
        </header>

        <div className="mb-6 shrink-0">
          <h2 className="text-3xl font-bold text-gray-900">
            {activeTab === 'market' && 'Inventory'}
            {activeTab === 'wishlist' && 'Your Wishlist ❤️'}
            {activeTab === 'my-items' && 'Your Inventory 📦'}
          </h2>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10 flex-grow content-start">
          {displayProducts.map((item) => (
            <div key={item.id} onClick={() => setSelectedItem(item)} className="group bg-white rounded-xl border border-gray-100 hover:border-blue-500/30 overflow-hidden cursor-pointer transition-all hover:shadow-lg relative flex flex-col">
              <button onClick={(e) => toggleWishlist(e, item.id)} className="absolute top-3 right-3 z-10 bg-white/90 p-2 rounded-full shadow-sm hover:scale-110 transition">
                {wishlist.includes(item.id) ? '❤️' : '🤍'}
              </button>
              <div className="h-48 w-full bg-gray-50 relative overflow-hidden flex items-center justify-center">
                 {item.imageUrl ? (
                   <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full group-hover:scale-105 transition duration-500"/>
                 ) : (
                   <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-300">
                      <span className="text-4xl font-black opacity-20 uppercase">{item.title.substring(0,2)}</span>
                   </div>
                 )}
                 <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded font-medium">
                   {item.hostel || "NITH"}
                 </div>
              </div>
              <div className="p-4 flex flex-col gap-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 line-clamp-1 flex-1 pr-2">{item.title}</h3>
                  <p className="text-lg font-extrabold text-blue-600 whitespace-nowrap">₹{item.price}</p>
                </div>
                <p className="text-[10px] text-gray-400">Seller: {item.sellerEmail.split('@')[0]}</p>
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* --- MODAL --- */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[85vh]" onClick={e => e.stopPropagation()}>
            <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center p-6">
              {selectedItem.imageUrl ? (
                <img src={selectedItem.imageUrl} alt={selectedItem.title} className="max-h-64 md:max-h-full object-contain drop-shadow-md" />
              ) : (
                <div className="text-center text-gray-400"><span className="text-6xl">📦</span><p className="mt-2 font-bold text-sm">No Image</p></div>
              )}
            </div>
            <div className="w-full md:w-1/2 p-6 flex flex-col overflow-y-auto">
              <div className="flex justify-between items-start mb-4">
                <div><h2 className="text-2xl font-bold text-gray-900 leading-tight">{selectedItem.title}</h2><p className="text-2xl text-blue-600 font-extrabold mt-1">₹{selectedItem.price}</p></div>
                <button onClick={() => setSelectedItem(null)} className="bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition text-gray-500">✕</button>
              </div>
              <div className="space-y-4 flex-1">
                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100"><p className="text-xs text-blue-800 font-bold uppercase mb-1">Description</p><p className="text-sm text-blue-900 leading-relaxed">{selectedItem.description || "No description provided."}</p></div>
                <div className="grid grid-cols-2 gap-3">
                  <InfoBox label="Hostel" value={selectedItem.hostel} icon="📍" />
                  <InfoBox label="Roll No" value={selectedItem.rollNo || "N/A"} icon="🆔" />
                  <InfoBox label="Phone" value={selectedItem.phoneNumber || "Hidden"} icon="📞" />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <a href={`mailto:${selectedItem.sellerEmail}`} className="block w-full bg-black text-white text-center py-3 rounded-xl font-bold hover:bg-gray-800 transition shadow-lg text-sm">✉️ Email Seller</a>
                {(userEmail === selectedItem.sellerEmail || userEmail === ADMIN_EMAIL) && (
                  <button onClick={() => handleDelete(selectedItem.id)} className="w-full text-red-500 font-bold text-xs hover:underline py-1">Delete this Listing</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DONATE --- */}
      {showDonate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setShowDonate(false)}>
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full text-center relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowDonate(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900">✕</button>
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">☕</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Buy me a Coffee</h3>
            <p className="text-gray-500 mb-6 text-sm">Servers aren't free! Your support helps.</p>
            <div className="bg-white border-2 border-gray-100 rounded-xl p-2 mb-6 shadow-sm overflow-hidden">
               <img src="/qr.png" alt="UPI QR Code" className="w-full h-auto rounded-lg" />
            </div>
            <a href={`upi://pay?pa=${UPI_ID}&pn=${UPI_NAME}&cu=INR`} className="block w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition mb-3">Pay via UPI App</a>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick, badge }: any) {
  return (
    <div onClick={onClick} className={`flex items-center justify-between px-4 py-4 rounded-xl cursor-pointer transition-all font-medium ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
      <div className="flex items-center gap-3"><span className="text-2xl">{icon}</span><span className="text-lg">{label}</span></div>
      {badge && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{badge}</span>}
    </div>
  );
}

function InfoBox({ label, value, icon }: any) {
  return <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100"><p className="text-[10px] text-gray-400 mb-0.5 flex items-center gap-1"><span>{icon}</span> {label}</p><p className="font-bold text-sm text-gray-900 truncate">{value}</p></div>;
}