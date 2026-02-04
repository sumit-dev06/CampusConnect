// src/app/sell/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase'; 
import { collection, addDoc } from 'firebase/firestore'; 
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';

export default function SellPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [hostel, setHostel] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [description, setDescription] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [sellerEmail, setSellerEmail] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        setSellerEmail(user.email);
      } else {
        router.push('/login'); 
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerEmail) return;

    setLoading(true);

    try {
      await addDoc(collection(db, "products"), {
        title,
        price: Number(price),
        hostel,
        imageUrl,
        rollNo,
        phoneNumber,
        description,
        createdAt: new Date(),
        sellerEmail
      });

      alert("Item Listed Successfully!");
      router.push('/dashboard'); 
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Error listing item.");
    } finally {
      setLoading(false);
    }
  };

  if (!sellerEmail) return <div className="p-10 text-center text-black font-bold">Verifying account...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg h-fit border border-gray-200">
        <h1 className="text-3xl font-extrabold mb-6 text-black border-l-4 border-blue-600 pl-4">Sell an Item</h1>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Title */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Item Name *</label>
            <input 
              type="text" 
              placeholder="e.g. Scientific Calculator"
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Price (₹) *</label>
            <input 
              type="number" 
              placeholder="450"
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          {/* Roll No */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Your Roll No. *</label>
            <input 
              type="text" 
              placeholder="e.g. 25ECE101"
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Phone Number (Optional)</label>
            <input 
              type="tel" 
              placeholder="Only if you want calls"
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>

          {/* Hostel */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Hostel *</label>
            <select 
               className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
               value={hostel}
               onChange={(e) => setHostel(e.target.value)}
               required
            >
              <option value="">-- Select Hostel --</option>
              <option value="H1">H1 - Satpura</option>
              <option value="H2">H2 - Vindhyachal</option>
              <option value="KBH">Kalpana Chawla (Girls)</option>
              {/* Add more hostels here */}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Description</label>
            <textarea 
              placeholder="Condition, how old is it, etc."
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Image Link *</label>
            <input 
              type="url" 
              placeholder="https://..."
              className="w-full p-3 border-2 border-gray-300 rounded-lg text-black bg-white focus:border-blue-600 focus:outline-none"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-700 text-white font-bold py-4 rounded-lg hover:bg-blue-800 transition shadow-md text-lg"
          >
            {loading ? 'Posting...' : 'List Item Now'}
          </button>
        </form>
      </div>
    </div>
  );
}