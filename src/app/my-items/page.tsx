// src/app/my-items/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
}

export default function MyItems() {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyItems = async (email: string) => {
      // Query: Find products where "sellerEmail" is ME
      const q = query(collection(db, "products"), where("sellerEmail", "==", email));
      const snapshot = await getDocs(q);
      
      const myData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      
      setItems(myData);
      setLoading(false);
    };

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && user.email) {
        fetchMyItems(user.email);
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this item?")) {
      await deleteDoc(doc(db, "products", id));
      // Remove it from the screen immediately
      setItems(items.filter(item => item.id !== id));
    }
  };

  if (loading) return <div className="p-10">Loading your items...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">My Listings</h1>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600 hover:underline">
            ← Back to Market
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-gray-500">You haven't listed anything yet.</p>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <img src={item.imageUrl} alt={item.title} className="w-16 h-16 rounded object-cover bg-gray-200" />
                  <div>
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-blue-600">₹{item.price}</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="bg-red-100 text-red-600 px-4 py-2 rounded hover:bg-red-200 transition text-sm font-bold"
                >
                  Mark Sold / Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}