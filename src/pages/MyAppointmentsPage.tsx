import { useEffect, useState } from 'react';
import { Award, Bell, Search, XCircle } from 'lucide-react';
import { fetchMyAppointments, updateAppointmentStatus } from '../lib/api';
import type { Appointment } from '../types';

const STATUS_LABELS: Record<string, { text: string; cls: string }> = {
  pending: { text: 'Onay Bekliyor', cls: 'bg-amber-50 text-amber-700' },
  confirmed: { text: 'Onaylandı', cls: 'bg-emerald-50 text-emerald-700' },
  completed: { text: 'Tamamlandı', cls: 'bg-pink-50 text-pink-600' },
  cancelled: { text: 'İptal Edildi', cls: 'bg-stone-100 text-stone-500' },
  rejected: { text: 'Reddedildi', cls: 'bg-rose-50 text-rose-600' },
};

export default function MyAppointmentsPage() {
  const [phone, setPhone] = useState(() => localStorage.getItem('lumina_phone') || '');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);

  async function load(targetPhone: string) {
    if (!targetPhone.trim()) return;
    setLoading(true);
    localStorage.setItem('lumina_phone', targetPhone.trim());
    const data = await fetchMyAppointments(targetPhone.trim());
    setAppointments(data);
    setLoading(false);
  }

  useEffect(() => {
    if (phone) load(phone);
  }, []);

  async function handleCancel(id: number) {
    const ok = await updateAppointmentStatus(id, 'cancelled');
    if (ok) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))
      );
    }
  }

  const loyaltyPoints = appointments[0]?.loyalty_points || 0;

  return (
    <div className="page-enter space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-bold text-stone-800">Randevularım & Sadakat</h1>
        <p className="text-xs text-stone-500 mt-1">Telefon numaranla randevularını ve puanlarını gör</p>
      </div>

      {/* Sadakat Kartı */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-400 text-white rounded-3xl p-5 shadow-md shadow-pink-200 flex items-center justify-between">
        <div>
          <span className="text-xs opacity-90">Sadakat Puanın</span>
          <div className="text-3xl font-bold mt-0.5">{loyaltyPoints} Puan</div>
          <p className="text-[11px] opacity-85 mt-1">100 puanda ücretsiz nail art hediye!</p>
        </div>
        <Award className="w-12 h-12 opacity-90" />
      </div>

      {/* Sorgulama */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(phone);
        }}
        className="flex gap-2"
      >
        <input
          type="tel"
          placeholder="05XX XXX XX XX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="flex-1 bg-white border border-pink-100 rounded-2xl px-4 py-3 text-sm"
        />
        <button
          type="submit"
          className="bg-pink-500 text-white px-4 rounded-2xl flex items-center justify-center"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {/* Bildirim İzni */}
      <button
        onClick={() => {
          if ('Notification' in window) Notification.requestPermission();
        }}
        className="w-full flex items-center justify-center gap-2 bg-pink-50 text-pink-600 text-xs font-semibold py-2.5 rounded-xl"
      >
        <Bell className="w-4 h-4" /> Randevu Hatırlatmalarını Aç
      </button>

      {/* Liste */}
      <div className="space-y-3">
        {loading ? (
          <div className="h-24 rounded-2xl bg-pink-50 animate-pulse" />
        ) : appointments.length === 0 ? (
          <p className="text-center text-xs text-stone-400 py-6">
            Henüz kayıtlı randevu bulunamadı.
          </p>
        ) : (
          appointments.map((a) => {
            const st = STATUS_LABELS[a.status] || STATUS_LABELS.pending;
            return (
              <div
                key={a.id}
                className="bg-white border border-pink-100 rounded-2xl p-4 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-800 text-sm">{a.service_name}</span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${st.cls}`}>
                    {st.text}
                  </span>
                </div>
                <div className="text-xs text-stone-500">
                  {a.appointment_date} • {a.start_time} - {a.end_time} ({a.total_price} ₺)
                </div>
                {(a.status === 'pending' || a.status === 'confirmed') && (
                  <button
                    onClick={() => handleCancel(a.id)}
                    className="inline-flex items-center gap-1 text-xs text-rose-500 font-medium pt-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Randevuyu İptal Et
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
