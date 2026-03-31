import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, ClipboardCheck, Settings, Trash2, X, Check, Loader2, MessageCircle, Heart } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, doc, deleteDoc } from 'firebase/firestore';

// --- 請填入您的 Firebase 設定 ---
// 到 Firebase Console > 專案設定 > 您的應用程式 中可以找到
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const App = () => {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [formData, setFormData] = useState({
    name: '', phone: '', service: '美睫', needsRemoval: '否',
    hasTattoo: '否', tattooTime: '', source: ''
  });
  
  const [user, setUser] = useState(null);
  const [allBookings, setAllBookings] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const ADMIN_PASS = "8888"; 
  const OFFICIAL_LINK = "https://lin.ee/qQXnuXc"; 
  const timeSlots = ["10:30", "13:30", "15:30"];

  // 2025-2026 假日清單
  const holidays = [
    '2025-01-01', '2025-01-27', '2025-01-28', '2025-01-29', '2025-01-30', '2025-01-31', 
    '2025-02-28', '2025-04-03', '2025-04-04', '2025-04-05', '2025-04-06', '2025-05-01', 
    '2025-05-31', '2025-10-06', '2025-10-10',
    '2026-01-01', '2026-02-13', '2026-02-14', '2026-02-15', '2026-02-16', '2026-02-17', 
    '2026-02-18', '2026-02-19', '2026-02-20', '2026-02-21', '2026-02-28', '2026-03-02', 
    '2026-04-03', '2026-04-04', '2026-04-05', '2026-04-06', '2026-05-01', '2026-05-02', 
    '2026-05-03', '2026-06-19', '2026-06-20', '2026-06-21', '2026-09-25', '2026-09-26', 
    '2026-09-27', '2026-09-28', '2026-10-09', '2026-10-10', '2026-10-11', '2026-10-24', 
    '2026-10-25', '2026-10-26', '2026-12-25', '2026-12-26', '2026-12-27'
  ];

  useEffect(() => {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    signInAnonymously(auth).catch(console.error);
    onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const q = collection(db, 'bookings');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAllBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const isSlotBooked = (date, slot) => allBookings.some(b => b.date === date && b.slots.includes(slot));
  const isWeekend = (dateString) => {
    const day = new Date(dateString).getDay();
    return day === 0 || day === 6;
  };
  const isHoliday = (dateString) => holidays.includes(dateString);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const bookingContent = `▪️預約日期：${selectedDate}\n▫️預約時段：${selectedSlots.join(', ')}\n▪️姓名：${formData.name}\n▫️電話：${formData.phone}\n▪️項目：${formData.service}`;
    
    try {
      const app = initializeApp(firebaseConfig);
      const db = getFirestore(app);
      await addDoc(collection(db, 'bookings'), { ...formData, date: selectedDate, slots: selectedSlots, createdAt: new Date().toISOString() });
      navigator.clipboard.writeText(bookingContent);
      setShowSuccessModal(true);
    } catch (err) { alert("儲存失敗"); }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#4A3E37] p-6 flex flex-col items-center selection:bg-[#EAE4DD]">
      <div className="w-full max-w-md text-center mb-10">
        <h1 className="text-3xl font-bold tracking-widest text-[#6D5D50]">Wu Wu Studio</h1>
        <p className="text-[10px] tracking-[0.4em] text-[#A08E81] uppercase mt-2">Aesthetics & Care</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-[#F2EEE9] relative overflow-hidden">
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-center text-lg font-medium text-[#6D5D50]">選擇預約日期</h2>
            <input 
              type="date" 
              className="w-full p-4 bg-[#FAF9F8] rounded-xl text-center border border-[#F2EEE9]" 
              onChange={(e) => setSelectedDate(e.target.value)} 
            />
            <button 
              disabled={!selectedDate || isWeekend(selectedDate) || isHoliday(selectedDate)} 
              onClick={() => setStep(2)} 
              className="w-full py-4 bg-[#6D5D50] text-white rounded-xl disabled:bg-stone-100 disabled:text-stone-300 transition-all"
            >
              {!selectedDate ? '請先選擇日期' : isHoliday(selectedDate) ? '國定假日公休' : isWeekend(selectedDate) ? '週末公休' : '下一步'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-center text-lg font-medium text-[#6D5D50]">{selectedDate} 時段選擇</h2>
            <div className="space-y-3">
              {timeSlots.map(slot => (
                <button 
                  key={slot} 
                  disabled={isSlotBooked(selectedDate, slot)} 
                  onClick={() => setSelectedSlots([slot])} 
                  className={`w-full p-4 rounded-xl border transition-all ${selectedSlots.includes(slot) ? 'border-[#8E7F71] bg-[#FAF9F8] text-[#8E7F71] font-bold' : 'border-[#F2EEE9] text-stone-500'}`}
                >
                  {slot} {isSlotBooked(selectedDate, slot) && "(已約滿)"}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-4 border border-[#F2EEE9] rounded-xl text-sm text-stone-400">返回</button>
              <button disabled={selectedSlots.length === 0} onClick={() => setStep(3)} className="flex-[2] py-4 bg-[#8E7F71] text-white rounded-xl font-medium">填寫個人資料</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn">
            <h2 className="text-center text-lg font-medium text-[#6D5D50]">填寫個人資料</h2>
            <input required placeholder="姓名" className="w-full p-4 bg-[#FAF9F8] rounded-xl border-none focus:ring-1 focus:ring-[#EAE4DD]" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <input required placeholder="電話" className="w-full p-4 bg-[#FAF9F8] rounded-xl border-none focus:ring-1 focus:ring-[#EAE4DD]" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <select className="w-full p-4 bg-[#FAF9F8] rounded-xl border-none" value={formData.service} onChange={e => setFormData({...formData, service: e.target.value})}>
              <option>美睫</option><option>睫毛管理</option><option>霧眉</option><option>霧唇</option>
            </select>
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)} className="flex-1 py-4 border border-[#F2EEE9] rounded-xl text-sm text-stone-400">返回</button>
              <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 bg-[#6D5D50] text-white rounded-xl font-medium flex justify-center items-center">
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "確認預約"}
              </button>
            </div>
          </form>
        )}

        {showSuccessModal && (
          <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center p-8 z-50 text-center animate-fadeIn rounded-3xl">
            <Check className="text-green-500 mb-4" size={48} />
            <h3 className="text-xl font-bold text-[#6D5D50] mb-2">預約資訊已複製</h3>
            <p className="text-sm text-[#A08E81] mb-8">資訊已存入剪貼簿，請至官方 LINE 貼上訊息與我們確認後即完成預約。</p>
            <a href={OFFICIAL_LINK} target="_blank" rel="noopener noreferrer" className="w-full py-4 bg-[#06C755] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg">
              <MessageCircle size={20} /> 前往官方 LINE
            </a>
          </div>
        )}
      </div>
      
      <p className="mt-8 text-[10px] text-[#D1C7BD] tracking-widest uppercase">Est. 2024 · All Rights Reserved</p>
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;