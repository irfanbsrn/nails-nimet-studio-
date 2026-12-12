import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, LogOut, Plus, TrendingUp, Users, X } from 'lucide-react';
import { createAppointment, deleteCustomerByPhone, fetchAllAppointmentsLocal, fetchServices, getLocalWorkingHours, saveWorkingHour, updateAppointmentStatus, updateServicePrice, type WorkingHour } from '../lib/api';
import type { Appointment, Service } from '../types';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('nimet');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<'appointments' | 'customers' | 'services' | 'settings'>('appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [stats, setStats] = useState({ dailyRevenue: 0, monthlyRevenue: 0, customersCount: 0 });
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>(() => getLocalWorkingHours());
  const [slotCheckDate, setSlotCheckDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [blockDate, setBlockDate] = useState('');

  // Manuel randevu formu
  const [showManual, setShowManual] = useState(false);
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mServiceId, setMServiceId] = useState(1);
  const [mDate, setMDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mTime, setMTime] = useState('14:00');

  useEffect(() => {
    fetch('/api/admin/login')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          setAuthenticated(true);
          loadAdminData();
        }
      })
      .catch(() => {});
  }, []);

  async function loadAdminData() {
    const [appts, statsRes, srvs] = await Promise.all([
      fetchAllAppointmentsLocal(),
      fetch('/api/admin/stats').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetchServices(),
    ]);
    setAppointments(appts);
    setServices(srvs);
    if (statsRes) {
      setStats({
        dailyRevenue: statsRes.dailyRevenue || 0,
        monthlyRevenue: statsRes.monthlyRevenue || 0,
        customersCount: statsRes.customers?.length || 0,
      });
    } else {
      const uniquePhones = new Set(appts.map((a) => (a.phone || '').trim()).filter(Boolean));
      setStats((prev) => ({ ...prev, customersCount: uniquePhones.size }));
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        setAuthenticated(true);
        loadAdminData();
        return;
      }
      if (res.status === 401) {
        setLoginError('Kullanıcı adı veya şifre hatalı.');
        return;
      }
    } catch {
      // API erişilemezse yerel önizleme moduna düş
    }
    if (username === 'nimet' && password === 'nimet47') {
      setAuthenticated(true);
      loadAdminData();
    } else {
      setLoginError('Kullanıcı adı veya şifre hatalı.');
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/login', { method: 'DELETE' }).catch(() => {});
    setAuthenticated(false);
  }

  async function handleStatus(id: number, status: string) {
    const ok = await updateAppointmentStatus(id, status);
    if (ok) {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: status as Appointment['status'] } : a)));
    }
  }

  async function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    await createAppointment({
      fullName: mName,
      phone: mPhone,
      serviceId: mServiceId,
      date: mDate,
      startTime: mTime,
      kvkkConsent: true,
    });
    setShowManual(false);
    setMName('');
    setMPhone('');
    loadAdminData();
  }

  async function handleBlockDate(e: React.FormEvent) {
    e.preventDefault();
    if (!blockDate) return;
    await fetch('/api/admin/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'block_date', blockedDate: blockDate, reason: 'Tatil / Kapalı' }),
    });
    setBlockDate('');
    alert('Tarih kapatıldı.');
  }

  if (!authenticated) {
    return (
      <div className="page-enter max-w-sm mx-auto mt-12 bg-white border border-pink-100 rounded-3xl p-6 shadow-sm space-y-4">
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-stone-400">
          <ArrowLeft className="w-3.5 h-3.5" /> Müşteri Uygulamasına Dön
        </Link>
        <h1 className="text-xl font-bold text-stone-800">İşletme Paneli Girişi</h1>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="text"
            placeholder="Kullanıcı Adı"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm"
          />
          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-3 text-sm"
          />
          {loginError && <p className="text-xs text-rose-500">{loginError}</p>}
          <button className="w-full bg-pink-500 text-white font-semibold py-3 rounded-2xl">
            Giriş Yap
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="page-enter space-y-5 pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-stone-800">Nails Nimet Yönetim</h1>
          <Link to="/" className="text-xs text-pink-500">Müşteri Görünümüne Geç</Link>
        </div>
        <button onClick={handleLogout} className="p-2 rounded-xl bg-white border border-pink-100 text-stone-500">
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Ciro & Özet Kartları */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white border border-pink-100 rounded-2xl p-3">
          <TrendingUp className="w-4 h-4 text-pink-500 mb-1" />
          <div className="text-[10px] text-stone-400">Günlük Ciro</div>
          <div className="text-sm font-bold text-stone-800">{stats.dailyRevenue} ₺</div>
        </div>
        <div className="bg-white border border-pink-100 rounded-2xl p-3">
          <Calendar className="w-4 h-4 text-pink-500 mb-1" />
          <div className="text-[10px] text-stone-400">Aylık Ciro</div>
          <div className="text-sm font-bold text-stone-800">{stats.monthlyRevenue} ₺</div>
        </div>
        <div className="bg-white border border-pink-100 rounded-2xl p-3">
          <Users className="w-4 h-4 text-pink-500 mb-1" />
          <div className="text-[10px] text-stone-400">Sistemdeki Kullanıcı</div>
          <div className="text-sm font-bold text-stone-800">{stats.customersCount}</div>
        </div>
      </div>

      {/* Sekmeler */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'appointments', label: 'Randevular' },
          { id: 'customers', label: 'Müşteriler' },
          { id: 'services', label: 'Hizmetler' },
          { id: 'settings', label: 'Tatil / Saatler' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              tab === t.id ? 'bg-pink-500 text-white' : 'bg-white border border-pink-100 text-stone-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'appointments' && (
        <div className="space-y-3">
          {/* Dolu Saatler Özeti */}
          <div className="bg-white border border-pink-100 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-800">Dolu Saatler</span>
              <input
                type="date"
                value={slotCheckDate}
                onChange={(e) => setSlotCheckDate(e.target.value)}
                className="bg-pink-50/60 border border-pink-100 rounded-lg px-2 py-1 text-xs"
              />
            </div>
            {(() => {
              const booked = appointments
                .filter(
                  (a) =>
                    a.appointment_date === slotCheckDate &&
                    a.status !== 'cancelled' &&
                    a.status !== 'rejected'
                )
                .sort((a, b) => a.start_time.localeCompare(b.start_time));
              return booked.length === 0 ? (
                <p className="text-[11px] text-stone-400">Bu tarihte dolu saat yok.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {booked.map((b) => (
                    <span
                      key={b.id}
                      className="text-[11px] font-semibold bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full"
                    >
                      {b.start_time} • {b.full_name || 'Müşteri'}
                    </span>
                  ))}
                </div>
              );
            })()}
          </div>

          <button
            onClick={() => setShowManual(!showManual)}
            className="w-full flex items-center justify-center gap-1.5 bg-pink-50 text-pink-600 font-semibold text-xs py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Manuel Randevu Ekle
          </button>

          {showManual && (
            <form onSubmit={handleManualAdd} className="bg-white border border-pink-100 rounded-2xl p-4 space-y-2.5">
              <input type="text" placeholder="Müşteri Adı" value={mName} onChange={(e) => setMName(e.target.value)} required className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2 text-xs" />
              <input type="tel" placeholder="Telefon" value={mPhone} onChange={(e) => setMPhone(e.target.value)} required className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2 text-xs" />
              <select value={mServiceId} onChange={(e) => setMServiceId(Number(e.target.value))} className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2 text-xs">
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={mDate} onChange={(e) => setMDate(e.target.value)} className="bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2 text-xs" />
                <input type="time" value={mTime} onChange={(e) => setMTime(e.target.value)} className="bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2 text-xs" />
              </div>
              <button className="w-full bg-pink-500 text-white text-xs font-semibold py-2.5 rounded-xl">Kaydet</button>
            </form>
          )}

          {appointments.map((a) => (
            <div key={a.id} className="bg-white border border-pink-100 rounded-2xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold text-sm text-stone-800">{a.full_name || 'Müşteri'}</div>
                  <div className="text-xs text-stone-500">{a.service_name} • {a.total_price} ₺</div>
                  <div className="text-xs text-pink-600 mt-0.5">{a.appointment_date} | {a.start_time} - {a.end_time}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-pink-50 text-pink-600">
                    {a.status}
                  </span>
                  {(a.status === 'pending' || a.status === 'confirmed') && (() => {
                    const isPast = new Date(`${a.appointment_date}T${a.start_time}:00`) < new Date();
                    return (
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isPast ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isPast ? 'Saati Geçti' : 'Bekleniyor'}
                      </span>
                    );
                  })()}
                </div>
              </div>
              {a.status === 'pending' && (
                <div className="flex gap-2 pt-1">
                  <button onClick={() => handleStatus(a.id, 'confirmed')} className="flex-1 flex items-center justify-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold py-2 rounded-xl">
                    <Check className="w-3.5 h-3.5" /> Onayla
                  </button>
                  <button onClick={() => handleStatus(a.id, 'rejected')} className="flex-1 flex items-center justify-center gap-1 bg-rose-50 text-rose-600 text-xs font-semibold py-2 rounded-xl">
                    <X className="w-3.5 h-3.5" /> Reddet
                  </button>
                </div>
              )}
              {a.status === 'confirmed' && (
                <button onClick={() => handleStatus(a.id, 'completed')} className="w-full bg-pink-500 text-white text-xs font-semibold py-2 rounded-xl">
                  İşlemi Tamamla (+Puan Ver)
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'customers' && (() => {
        const grouped = Object.values(
          appointments.reduce<Record<string, { fullName: string; phone: string; count: number }>>((acc, a) => {
            const key = (a.phone || '').trim() || `anon-${a.id}`;
            if (!acc[key]) {
              acc[key] = { fullName: a.full_name || 'Müşteri', phone: a.phone || '-', count: 0 };
            }
            acc[key].count += 1;
            return acc;
          }, {})
        );
        return (
          <div className="space-y-2.5">
            {grouped.length === 0 ? (
              <p className="text-center text-xs text-stone-400 py-6">Henüz müşteri kaydı yok.</p>
            ) : (
              grouped.map((c) => (
                <div key={c.phone} className="bg-white border border-pink-100 rounded-2xl p-3.5 flex justify-between items-center gap-3">
                  <div>
                    <div className="font-semibold text-sm text-stone-800">{c.fullName}</div>
                    <div className="text-xs text-stone-400">{c.phone}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold bg-pink-50 text-pink-600 px-2.5 py-1 rounded-full">
                      {c.count} geliş
                    </span>
                    <button
                      onClick={async () => {
                        await deleteCustomerByPhone(c.phone);
                        setAppointments((prev) => prev.filter((a) => a.phone !== c.phone));
                      }}
                      className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-xl"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        );
      })()}

      {tab === 'services' && (
        <div className="space-y-2.5">
          {services.map((s) => (
            <div key={s.id} className="bg-white border border-pink-100 rounded-2xl p-3.5 flex justify-between items-center gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-sm text-stone-800 truncate">{s.name}</div>
                <div className="text-xs text-stone-400">{s.category} • {s.duration_minutes} dk</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  defaultValue={s.price}
                  onBlur={async (e) => {
                    const val = Number(e.target.value);
                    if (val > 0 && val !== s.price) {
                      await updateServicePrice(s, val);
                      setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, price: val } : x)));
                    }
                  }}
                  className="w-20 bg-pink-50/60 border border-pink-200 rounded-xl px-2.5 py-1.5 text-sm font-bold text-pink-600 text-right"
                />
                <span className="text-xs font-semibold text-stone-500">₺</span>
              </div>
            </div>
          ))}
          <p className="text-[11px] text-stone-400 text-center pt-1">
            Fiyatı değiştirip kutunun dışına tıkladığında otomatik kaydedilir.
          </p>
        </div>
      )}

      {tab === 'settings' && (() => {
        const DAY_NAMES: Record<number, string> = {
          1: 'Pazartesi',
          2: 'Salı',
          3: 'Çarşamba',
          4: 'Perşembe',
          5: 'Cuma',
          6: 'Cumartesi',
          0: 'Pazar',
        };
        return (
          <div className="space-y-4">
            <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-stone-800">Haftalık Randevu Saatleri</h3>
              <div className="space-y-2">
                {workingHours.map((h) => (
                  <div key={h.day_of_week} className="flex items-center justify-between gap-2 py-1.5 border-b border-pink-50 last:border-0">
                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 min-w-[92px]">
                      <input
                        type="checkbox"
                        checked={Boolean(h.is_open)}
                        onChange={async (e) => {
                          const updated = { ...h, is_open: e.target.checked ? 1 : 0 };
                          setWorkingHours((prev) => prev.map((x) => (x.day_of_week === h.day_of_week ? updated : x)));
                          await saveWorkingHour(updated);
                        }}
                        className="accent-pink-500"
                      />
                      {DAY_NAMES[h.day_of_week]}
                    </label>
                    {h.is_open ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={h.open_time}
                          onChange={async (e) => {
                            const updated = { ...h, open_time: e.target.value };
                            setWorkingHours((prev) => prev.map((x) => (x.day_of_week === h.day_of_week ? updated : x)));
                            await saveWorkingHour(updated);
                          }}
                          className="bg-pink-50/60 border border-pink-100 rounded-lg px-2 py-1 text-xs"
                        />
                        <span className="text-xs text-stone-400">-</span>
                        <input
                          type="time"
                          value={h.close_time}
                          onChange={async (e) => {
                            const updated = { ...h, close_time: e.target.value };
                            setWorkingHours((prev) => prev.map((x) => (x.day_of_week === h.day_of_week ? updated : x)));
                            await saveWorkingHour(updated);
                          }}
                          className="bg-pink-50/60 border border-pink-100 rounded-lg px-2 py-1 text-xs"
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-rose-500 font-medium">Kapalı</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleBlockDate} className="bg-white border border-pink-100 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-stone-800">Tatil / Kapalı Gün Ekle</h3>
              <input type="date" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} required className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-3 py-2.5 text-sm" />
              <button className="w-full bg-pink-500 text-white text-xs font-semibold py-2.5 rounded-xl">
                Günü Randevuya Kapat
              </button>
            </form>
          </div>
        );
      })()}
    </div>
  );
}
