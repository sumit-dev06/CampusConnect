// src/app/sell/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export default function SellPage() {
  const router = useRouter();
  
  // Item Details
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [imageUrl, setImageUrl] = useState(''); // 🟢 Changed back to simple Text URL
  const [loading, setLoading] = useState(false);

  // User Profile Data
  const [userProfile, setUserProfile] = useState<{rollNo: string, hostel: string} | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserProfile({
          rollNo: data.rollNo || "N/A",
          hostel: data.hostel || "NITH"
        });
        if (data.phone && data.phone !== "Not Provided") {
          setContactPhone(data.phone);
        }
      }
    };
    fetchProfile();
  }, []);

  const handleSell = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!auth.currentUser || !userProfile) {
      alert("Please login properly first.");
      router.push('/login');
      return;
    }

    try {
      // 🟢 No Storage Upload Logic here anymore!
      
      await addDoc(collection(db, "products"), {
        title,
        price: Number(price),
        description,
        imageUrl: imageUrl, // Saving the text link directly
        sellerId: auth.currentUser.uid,
        sellerEmail: auth.currentUser.email,
        createdAt: serverTimestamp(),
        hostel: userProfile.hostel, 
        rollNo: userProfile.rollNo,
        phoneNumber: contactPhone || "Not Provided"
      });

      router.push('/dashboard');
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Failed to list item.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <form onSubmit={handleSell} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg space-y-5">
        
        <div className="text-center mb-2">
          <h1 className="text-2xl font-extrabold text-gray-900">List an Item</h1>
          <p className="text-xs text-gray-500 mt-1">
            Posting as <span className="font-bold text-blue-600">{userProfile?.rollNo || "Loading..."}</span> from <span className="font-bold text-blue-600">{userProfile?.hostel || "..."}</span>
          </p>
        </div>
        
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product Name</label>
          <input type="text" required className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none text-gray-900 font-medium"
            placeholder="e.g. Electric Kettle" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price (₹)</label>
            <input type="number" required className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none text-gray-900 font-medium"
              placeholder="500" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact No.</label>
            <input type="tel" required className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none text-gray-900 font-medium"
              placeholder="9876..." value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          </div>
        </div>

        <div>
           <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
           <textarea placeholder="Describe condition..." className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none h-32 text-gray-900 font-medium resize-none"
            value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        {/* 🟢 CHANGED: Simple Link Input */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Image Link (Optional)</label>
          <input 
            type="text" 
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none text-gray-900 font-medium"
            placeholder="https://example.com/image.jpg"
            value={imageUrl} 
            onChange={(e) => setImageUrl(e.target.value)} 
          />
          <p className="text-[10px] text-gray-400 mt-1">Paste a link from Google Images, or leave blank.</p>
        </div>

        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition shadow-lg mt-4">
          {loading ? 'Posting...' : 'List Item Now'}
        </button>
        
        <button type="button" onClick={() => router.back()} className="w-full text-gray-400 font-bold text-sm py-2 hover:text-gray-600">Cancel</button>
      </form>
    </div>
  );
}