// src/app/dashboard/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';

interface Product {
  id: string;
  title: string;
  price: number;
  hostel: string;
  imageUrl: string;
  sellerEmail: string;
  rollNo?: string;
  phoneNumber?: string;
  description?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) setUserEmail(user.email);
      else router.push('/login');
    });

    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribeData = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(items);
      setLoading(false);
    });

    return () => { unsubscribeAuth(); unsubscribeData(); };
  }, [router]);

  const filteredProducts = products.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-10 text-center text-black font-bold">Loading Market...</div>;

  return (
    <div className="min-h-screen bg-gray-100"> {/* Slightly darker background for contrast */}
      
      {/* Navbar */}
      <nav className="bg-white shadow-md p-4 sticky top-0 z-10 border-b border-gray-300">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          {/* Logo Image */}
<img 
  src="/logo.png" 
  alt="Campus Market" 
  className="h-12 w-auto object-contain" 
/>
          
          {/* SEARCH BAR - HIGH VISIBILITY */}
          <div className="flex-1 max-w-md w-full relative">
            {/* Search Icon */}
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-xl">🔍</span>
            </div>
            <input 
              type="text" 
              placeholder="Search items..." 
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-400 rounded-full text-black font-medium placeholder-gray-500 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-4 items-center">
            <button onClick={() => router.push('/sell')} className="bg-green-700 text-white px-5 py-2 rounded-lg font-bold hover:bg-green-800 shadow-sm">
              + Sell Item
            </button>
            <button onClick={() => router.push('/my-items')} className="text-black font-bold hover:text-blue-700 underline decoration-2 underline-offset-4">
              My Items
            </button>
            <button onClick={() => signOut(auth).then(() => router.push('/'))} className="text-red-600 font-bold hover:text-red-800">
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-6 max-w-6xl mx-auto">
        <h2 className="text-3xl font-extrabold text-black mb-6 border-l-4 border-blue-600 pl-4">
          {searchQuery ? `Results for "${searchQuery}"` : "Latest Listings"}
        </h2>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-600 font-medium text-lg">
            No items found. Try searching for something else!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((item) => (
              <div 
                key={item.id} 
                onClick={() => setSelectedItem(item)}
                className="bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-xl hover:scale-[1.02] transition cursor-pointer group flex flex-col"
              >
                {/* Image */}
                <div className="h-48 bg-gray-200 rounded-t-xl overflow-hidden relative border-b border-gray-200">
                   <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full group-hover:opacity-90 transition"/>
                </div>
                
                {/* Card Text Details */}
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-bold text-lg text-black mb-1 leading-tight">{item.title}</h3>
                  <p className="text-blue-700 font-extrabold text-2xl mb-2">₹{item.price}</p>
                  
                  <div className="mt-auto flex justify-between items-center">
                     <span className="bg-gray-200 text-black px-2 py-1 rounded text-xs font-bold uppercase tracking-wide">
                       {item.hostel}
                     </span>
                     <span className="text-xs font-semibold text-gray-600">Click for Details →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* --- POPUP MODAL (Darker Text) --- */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
          <div 
            className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 bg-gray-200 p-2 rounded-full hover:bg-gray-300 z-10 text-black font-bold"
            >
              ✕ Close
            </button>

            {/* Left: Image */}
            <div className="w-full md:w-1/2 bg-gray-100 h-72 md:h-auto border-r border-gray-200">
              <img src={selectedItem.imageUrl} alt={selectedItem.title} className="w-full h-full object-contain p-4" />
            </div>

            {/* Right: Details (High Contrast) */}
            <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
              <h2 className="text-3xl font-extrabold text-black mb-2">{selectedItem.title}</h2>
              <p className="text-3xl text-blue-700 font-extrabold mb-6">₹{selectedItem.price}</p>
              
              <div className="space-y-4 mb-8 text-black">
                <div className="flex border-b border-gray-200 pb-2">
                  <span className="font-bold w-24">📍 Hostel:</span>
                  <span>{selectedItem.hostel}</span>
                </div>
                <div className="flex border-b border-gray-200 pb-2">
                  <span className="font-bold w-24">🆔 Roll No:</span>
                  <span>{selectedItem.rollNo || "N/A"}</span>
                </div>
                <div className="flex border-b border-gray-200 pb-2">
                  <span className="font-bold w-24">📞 Phone:</span>
                  <span>{selectedItem.phoneNumber || "Not listed"}</span>
                </div>
                <div className="pt-2">
                  <span className="font-bold block mb-1">📝 Description:</span>
                  <p className="text-gray-900 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-200">
                    {selectedItem.description || "No description provided."}
                  </p>
                </div>
              </div>

              <a 
                href={`mailto:${selectedItem.sellerEmail}`} 
                className="block w-full bg-black text-white text-center py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition shadow-lg"
              >
                ✉️ Contact Seller via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}