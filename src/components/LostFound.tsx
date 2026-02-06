'use client';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
  { id: 'tech', label: 'Electronics', icon: '💻', color: 'from-blue-500 to-indigo-500' },
  { id: 'phone', label: 'Phone', icon: '📱', color: 'from-indigo-500 to-purple-500' },
  { id: 'keys', label: 'Keys', icon: '🔑', color: 'from-yellow-400 to-orange-500' },
  { id: 'id', label: 'ID Card', icon: '🪪', color: 'from-emerald-400 to-teal-500' },
  { id: 'wallet', label: 'Wallet', icon: '👛', color: 'from-pink-500 to-rose-500' },
  { id: 'book', label: 'Book/Notes', icon: '📚', color: 'from-cyan-400 to-blue-500' },
  { id: 'bottle', label: 'Bottle', icon: '🍼', color: 'from-teal-400 to-emerald-500' },
  { id: 'other', label: 'Other', icon: '❓', color: 'from-slate-400 to-slate-500' },
];

export default function LostFound() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'lost' | 'found'>('lost');
  const [items, setItems] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');

  const currentUser = auth.currentUser;

  useEffect(() => {
    const q = query(collection(db, "lost_found"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location || !contact) return alert("Fill required fields!");

    await addDoc(collection(db, "lost_found"), {
      type: activeTab,
      title,
      location,
      categoryIcon: category.icon,
      categoryColor: category.color,
      description,
      contactInfo: contact, 
      userEmail: currentUser?.email,
      createdAt: serverTimestamp(),
      status: 'OPEN'
    });

    setShowForm(false);
    setTitle(''); setLocation(''); setDescription(''); setContact('');
  };

  const handleDelete = async (id: string) => {
    if (confirm("Remove this post?")) {
      await deleteDoc(doc(db, "lost_found", id));
    }
  };

  const filteredItems = items.filter(item => item.type === activeTab);

  return (
    <div className="h-full flex flex-col font-sans">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-white/40 shadow-sm w-full md:w-auto">
          <button onClick={() => setActiveTab('lost')} className={`flex-1 md:flex-none px-8 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${activeTab === 'lost' ? 'bg-white text-rose-600 shadow-md transform scale-105' : 'text-slate-500 hover:text-rose-600'}`}>📢 Lost Items</button>
          <button onClick={() => setActiveTab('found')} className={`flex-1 md:flex-none px-8 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${activeTab === 'found' ? 'bg-white text-teal-600 shadow-md transform scale-105' : 'text-slate-500 hover:text-teal-600'}`}>🕵️ Found Items</button>
        </div>

        <button onClick={() => setShowForm(true)} className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl flex items-center gap-2 ${activeTab === 'lost' ? 'bg-gradient-to-r from-rose-500 to-orange-500 shadow-rose-500/30' : 'bg-gradient-to-r from-teal-500 to-emerald-500 shadow-teal-500/30'}`}>
          <span className="text-xl">+</span>
          Report {activeTab === 'lost' ? 'Loss' : 'Find'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
        {filteredItems.map((item: any) => (
          <div key={item.id} className="group bg-white/70 backdrop-blur-md border border-white/60 p-6 rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-2 transition-all duration-300 relative">
            
            {item.userEmail === currentUser?.email && (
              <button onClick={() => handleDelete(item.id)} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition">✕</button>
            )}

            <div className="flex items-start gap-4 mb-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg bg-gradient-to-br ${item.categoryColor || 'from-slate-100 to-slate-200 text-slate-500'}`}>
                 <span className="drop-shadow-md">{item.categoryIcon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 text-lg leading-tight truncate">{item.title}</h3>
                <div className="flex items-center gap-1 text-xs font-bold text-slate-400 mt-1 uppercase tracking-wide">
                   📍 {item.location}
                </div>
              </div>
            </div>

            <div className="bg-white/60 p-4 rounded-2xl mb-5 min-h-[80px] border border-white/50">
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{item.description || "No description provided."}</p>
            </div>

            {/* EMAIL BUTTON */}
            <a 
               href={`mailto:${item.userEmail}?subject=Found: ${item.title}&body=Hi, I saw your post about ${item.title}.`}
               className={`w-full py-3 rounded-xl font-bold text-sm text-white shadow-md flex items-center justify-center gap-2 transition hover:opacity-90 ${
                  activeTab === 'lost' 
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 shadow-rose-500/20' 
                  : 'bg-gradient-to-r from-teal-500 to-emerald-500 shadow-teal-500/20'
               }`}
            >
               ✉️ Email {activeTab === 'lost' ? 'Owner' : 'Finder'}
            </a>

            <div className="absolute top-4 right-1/2 translate-x-1/2 -mt-8 opacity-0 group-hover:opacity-100 group-hover:mt-0 transition-all duration-500">
               <span className="bg-black/70 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full font-bold">
                 {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
               </span>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowForm(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-scale-up border border-white/50">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-black text-slate-800">Report {activeTab === 'lost' ? 'Lost Item 😢' : 'Found Item 🕵️'}</h2>
               <button type="button" onClick={() => setShowForm(false)} className="bg-slate-100 p-2 rounded-full hover:bg-slate-200 transition">✕</button>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Select Category</label>
                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                  {CATEGORIES.map(cat => (
                    <button key={cat.id} type="button" onClick={() => setCategory(cat)} className={`flex flex-col items-center justify-center w-20 h-20 rounded-2xl border-2 shrink-0 transition-all duration-300 ${category.id === cat.id ? 'bg-indigo-50 border-indigo-500 scale-105 shadow-md' : 'border-slate-100 hover:border-slate-300 bg-white'}`}>
                      <span className="text-2xl mb-1">{cat.icon}</span>
                      <span className={`text-[9px] font-bold ${category.id === cat.id ? 'text-indigo-600' : 'text-slate-400'}`}>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Item Name" className="bg-slate-50 p-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500/20 font-bold text-slate-700 placeholder:font-normal" />
                 <input required value={location} onChange={e => setLocation(e.target.value)} placeholder="Location" className="bg-slate-50 p-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500/20 font-bold text-slate-700 placeholder:font-normal" />
              </div>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description..." className="w-full bg-slate-50 p-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500/20 min-h-[100px] text-slate-700" />
              <input required value={contact} onChange={e => setContact(e.target.value)} placeholder="Your Contact Number" className="w-full bg-slate-50 p-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono text-slate-700" />
            </div>

            <button type="submit" className={`w-full py-4 mt-8 font-bold text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-lg ${activeTab === 'lost' ? 'bg-gradient-to-r from-rose-500 to-orange-500 shadow-rose-500/30' : 'bg-gradient-to-r from-teal-500 to-emerald-500 shadow-teal-500/30'}`}>
              Post Alert 🚀
            </button>
          </form>
        </div>
      )}
    </div>
  );
}