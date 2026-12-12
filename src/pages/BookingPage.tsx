import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { createAppointment, fetchAvailability, fetchServices } from '../lib/api';
import type { Service } from '../types';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const initialServiceId = Number(searchParams.get('service') || '0');

  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number>(initialServiceId);
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<string[]>([]);
  const [closedInfo, setClosedInfo] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [kvkk, setKvkk] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successPoints, setSuccessPoints] = useState<number | null>(null);
  const [waUrl, setWaUrl] = useState<string>('');

  useEffect(() => {
    fetchServices().then((list) => {
      setServices(list);
      if (!selectedServiceId && list.length) {
        setSelectedServiceId(list[0].id);
      }
    });
  }, []);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  useEffect(() => {
    if (!date || !selectedService) return;
    setSelectedTime('');
    fetchAvailability(date, selectedService.duration_minutes).then((res) => {
      if (res.closed) {
        setClosedInfo(res.reason || 'Bu tarihte stüdyo kapalı.');
        setSlots([]);
      } else {
        setClosedInfo(null);
        setSlots(res.slots);
      }
    });
  }, [date, selectedService?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedTime || !fullName.trim() || !phone.trim()) {
      setError('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await createAppointment({
      fullName,
      phone,
      serviceId: selectedService.id,
      date,
      startTime: selectedTime,
      notes,
      kvkkConsent: kvkk,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Bir hata oluştu.');
    } else {
      localStorage.setItem('lumina_phone', phone.trim());
      const msg = encodeURIComponent(
        `Yeni randevunuz var!\nMüşteri: ${fullName}\nTelefon: ${phone}\nHizmet: ${selectedService.name}\nTarih: ${date}\nSaat: ${selectedTime}`
      );
      const url = `https://wa.me/905373554607?text=${msg}`;
      setWaUrl(url);
      window.open(url, '_blank');
      setSuccessPoints(res.pointsEarned || 0);
    }
  }

  if (successPoints !== null) {
    return (
      <div className="page-enter bg-white border border-pink-100 rounded-3xl p-6 text-center space-y-4 mt-6 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-800">Randevun Alındı!</h2>
        <p className="text-sm text-stone-500">
          {date} tarihinde saat {selectedTime} için talebin oluşturuldu. İşlem tamamlandığında{' '}
          <strong className="text-pink-600">+{successPoints} sadakat puanı</strong> kazanacaksın.
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="block w-full bg-emerald-500 text-white font-semibold py-3 rounded-2xl"
        >
          WhatsApp ile Bildir (0537 355 46 07)
        </a>
        <button
          onClick={() => setSuccessPoints(null)}
          className="w-full bg-pink-500 text-white font-semibold py-3 rounded-2xl"
        >
          Yeni Randevu Oluştur
        </button>
      </div>
    );
  }

  return (
    <div className="page-enter space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-bold text-stone-800">Randevu Oluştur</h1>
        <p className="text-xs text-stone-500 mt-1">Hizmet, tarih ve uygun saati seç</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Hizmet Seçimi */}
        <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-2">
          <label className="text-xs font-semibold text-stone-600">1. Hizmet Seçin</label>
          <select
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(Number(e.target.value))}
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm text-stone-800 focus:outline-none focus:border-pink-400"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.price} ₺ ({s.duration_minutes} dk)
              </option>
            ))}
          </select>
        </div>

        {/* Tarih Seçimi */}
        <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-2">
          <label className="text-xs font-semibold text-stone-600">2. Tarih Seçin</label>
          <input
            type="date"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm text-stone-800 focus:outline-none focus:border-pink-400"
          />
        </div>

        {/* Saat Seçimi */}
        <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-2.5">
          <label className="text-xs font-semibold text-stone-600 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-pink-500" /> 3. Müsait Saatler
          </label>
          {closedInfo ? (
            <p className="text-xs text-rose-500 bg-rose-50 p-3 rounded-xl">{closedInfo}</p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-stone-400">Bu tarih için uygun saat bulunamadı.</p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => setSelectedTime(slot)}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    selectedTime === slot
                      ? 'bg-pink-500 text-white shadow-sm'
                      : 'bg-pink-50/60 text-stone-700 hover:bg-pink-100'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Müşteri Bilgileri */}
        <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-3">
          <label className="text-xs font-semibold text-stone-600">4. İletişim Bilgilerin</label>
          <input
            type="text"
            placeholder="Ad Soyad"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm"
          />
          <input
            type="tel"
            placeholder="Telefon (05XX XXX XX XX)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm"
          />
          <textarea
            placeholder="İstediğin renk/model notu (isteğe bağlı)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2.5 text-sm"
          />
          <label className="flex items-start gap-2 text-[11px] text-stone-500">
            <input
              type="checkbox"
              checked={kvkk}
              onChange={(e) => setKvkk(e.target.checked)}
              required
              className="mt-0.5 accent-pink-500"
            />
            KVKK kapsamında randevu oluşturmak için iletişim bilgilerimin işlenmesini onaylıyorum.
          </label>
        </div>

        {error && <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-xl">{error}</p>}

        <button
          type="submit"
          disabled={submitting || !selectedTime}
          className="w-full bg-pink-500 disabled:bg-pink-300 text-white font-semibold py-3.5 rounded-2xl shadow-md shadow-pink-200 transition-all"
        >
          {submitting ? 'Kaydediliyor...' : 'Randevuyu Onayla'}
        </button>
      </form>
    </div>
  );
}
