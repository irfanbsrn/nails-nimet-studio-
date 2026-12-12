import type { Appointment, Campaign, GalleryItem, Service } from '../types';

const DEMO_SERVICES: Service[] = [
  { id: 1, category: 'Protez Tırnak', name: 'Jel Protez Tırnak', description: 'Doğal görünümlü, dayanıklı jel uzatma ve şekillendirme.', price: 950, duration_minutes: 90, is_popular: 1 },
  { id: 2, category: 'Protez Tırnak', name: 'Protez Tırnak Bakımı', description: '3-4 haftalık uzama sonrası yenileme ve güçlendirme.', price: 650, duration_minutes: 60, is_popular: 0 },
  { id: 3, category: 'Kalıcı Oje', name: 'Kalıcı Oje Uygulaması', description: 'Kuru manikür dahil 3 haftaya kadar parlak kalıcı oje.', price: 500, duration_minutes: 60, is_popular: 1 },
  { id: 4, category: 'Nail Art', name: 'Özel Nail Art Tasarım', description: 'El çizimi desenler, french, krom veya taş süsleme.', price: 250, duration_minutes: 30, is_popular: 1 },
  { id: 5, category: 'Manikür', name: 'Kuru (Rus) Manikür', description: 'Et temizliği, tırnak şekillendirme ve besleyici bakım.', price: 400, duration_minutes: 45, is_popular: 0 },
];

const DEMO_CAMPAIGNS: Campaign[] = [
  { id: 1, title: 'İlk Randevuya Özel', description: 'Yeni müşterilerimize tüm protez tırnak ve kalıcı oje işlemlerinde geçerli.', discount_text: '%15 İndirim', valid_until: '2026-12-31' },
  { id: 2, title: 'Arkadaşını Getir', description: 'Arkadaşınla aynı gün randevu al, ikiniz de ekstra 50 sadakat puanı kazanın.', discount_text: '+50 Puan', valid_until: '2026-12-31' },
];

const DEMO_GALLERY: GalleryItem[] = [
  { id: 1, title: 'Pudra French & İnci', category: 'Protez Tırnak', image_url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80', likes: 124 },
  { id: 2, title: 'Glazed Donut Krom', category: 'Nail Art', image_url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=600&q=80', likes: 98 },
  { id: 3, title: 'Minimalist Nude', category: 'Kalıcı Oje', image_url: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=600&q=80', likes: 86 },
  { id: 4, title: 'Soft Pink Almond', category: 'Protez Tırnak', image_url: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=600&q=80', likes: 142 },
];

async function safeFetch<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const LOCAL_SERVICES_KEY = 'lumina_demo_services';

export async function fetchServices(): Promise<Service[]> {
  const data = await safeFetch<{ services: Service[] }>('/api/services');
  if (data?.services?.length) return data.services;
  try {
    const saved = localStorage.getItem(LOCAL_SERVICES_KEY);
    if (saved) return JSON.parse(saved) as Service[];
  } catch {
    // ignore
  }
  return DEMO_SERVICES;
}

export async function updateServicePrice(service: Service, newPrice: number): Promise<boolean> {
  const res = await safeFetch<{ success: boolean }>('/api/services', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: service.id,
      category: service.category,
      name: service.name,
      description: service.description,
      price: newPrice,
      duration_minutes: service.duration_minutes,
      is_popular: Boolean(service.is_popular),
    }),
  });
  if (res?.success) return true;

  const current = await fetchServices();
  const updated = current.map((s) => (s.id === service.id ? { ...s, price: newPrice } : s));
  localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(updated));
  return true;
}

export async function fetchCampaigns(): Promise<Campaign[]> {
  const data = await safeFetch<{ campaigns: Campaign[] }>('/api/campaigns');
  return data?.campaigns?.length ? data.campaigns : DEMO_CAMPAIGNS;
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  const data = await safeFetch<{ items: GalleryItem[] }>('/api/gallery');
  return data?.items?.length ? data.items : DEMO_GALLERY;
}

export interface WorkingHour {
  day_of_week: number;
  is_open: number;
  open_time: string;
  close_time: string;
}

const LOCAL_HOURS_KEY = 'lumina_demo_hours';

const DEFAULT_HOURS: WorkingHour[] = [
  { day_of_week: 1, is_open: 1, open_time: '09:30', close_time: '19:30' },
  { day_of_week: 2, is_open: 1, open_time: '09:30', close_time: '19:30' },
  { day_of_week: 3, is_open: 1, open_time: '09:30', close_time: '19:30' },
  { day_of_week: 4, is_open: 1, open_time: '09:30', close_time: '19:30' },
  { day_of_week: 5, is_open: 1, open_time: '09:30', close_time: '19:30' },
  { day_of_week: 6, is_open: 1, open_time: '10:00', close_time: '19:00' },
  { day_of_week: 0, is_open: 0, open_time: '10:00', close_time: '18:00' },
];

export function getLocalWorkingHours(): WorkingHour[] {
  try {
    const saved = localStorage.getItem(LOCAL_HOURS_KEY);
    if (saved) return JSON.parse(saved) as WorkingHour[];
  } catch {
    // ignore
  }
  return DEFAULT_HOURS;
}

export async function saveWorkingHour(item: WorkingHour): Promise<void> {
  const list = getLocalWorkingHours().map((h) =>
    h.day_of_week === item.day_of_week ? item : h
  );
  localStorage.setItem(LOCAL_HOURS_KEY, JSON.stringify(list));

  await safeFetch('/api/admin/stats', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'working_hours',
      dayOfWeek: item.day_of_week,
      isOpen: Boolean(item.is_open),
      openTime: item.open_time,
      closeTime: item.close_time,
    }),
  });
}

export async function fetchAvailability(date: string, duration: number): Promise<{ slots: string[]; closed: boolean; reason?: string }> {
  const data = await safeFetch<{ slots: string[]; closed: boolean; reason?: string }>(
    `/api/availability?date=${encodeURIComponent(date)}&duration=${duration}`
  );
  if (data) return data;

  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();
  const dayCfg = getLocalWorkingHours().find((h) => h.day_of_week === dayOfWeek);
  if (!dayCfg || !dayCfg.is_open) {
    return { closed: true, slots: [], reason: 'Bu gün çalışma saatleri dışında' };
  }

  const [oh, om] = dayCfg.open_time.split(':').map(Number);
  const [ch, cm] = dayCfg.close_time.split(':').map(Number);
  const openMins = oh * 60 + om;
  const closeMins = ch * 60 + cm;

  const bookedTimes = new Set(
    getLocalAppointments()
      .filter(
        (a) =>
          a.appointment_date === date &&
          a.status !== 'cancelled' &&
          a.status !== 'rejected'
      )
      .map((a) => a.start_time)
  );

  const slots: string[] = [];
  for (let m = openMins; m + duration <= closeMins; m += 30) {
    const h = Math.floor(m / 60).toString().padStart(2, '0');
    const min = (m % 60).toString().padStart(2, '0');
    const timeStr = `${h}:${min}`;
    if (!bookedTimes.has(timeStr)) {
      slots.push(timeStr);
    }
  }
  return { closed: false, slots };
}

const LOCAL_APPTS_KEY = 'lumina_demo_appointments';

function getLocalAppointments(): Appointment[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_APPTS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalAppointments(list: Appointment[]) {
  localStorage.setItem(LOCAL_APPTS_KEY, JSON.stringify(list));
}

export async function createAppointment(payload: {
  fullName: string;
  phone: string;
  serviceId: number;
  date: string;
  startTime: string;
  notes?: string;
  kvkkConsent: boolean;
}): Promise<{ ok: boolean; error?: string; pointsEarned?: number }> {
  try {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      return { ok: true, pointsEarned: data.pointsEarned };
    }
    if (res.status === 409 || res.status === 400) {
      const data = await res.json();
      return { ok: false, error: data.error || 'Randevu oluşturulamadı' };
    }
  } catch {
    // Yerel önizleme moduna düş
  }

  const list = getLocalAppointments();
  const conflict = list.some(
    (a) =>
      a.appointment_date === payload.date &&
      a.start_time === payload.startTime &&
      a.status !== 'cancelled' &&
      a.status !== 'rejected'
  );
  if (conflict) {
    return { ok: false, error: 'Seçilen saat dilimi dolu. Lütfen başka bir saat seçin.' };
  }

  const srv = DEMO_SERVICES.find((s) => s.id === payload.serviceId) || DEMO_SERVICES[0];
  const pointsEarned = Math.floor(srv.price / 20);
  const newAppt: Appointment = {
    id: Date.now(),
    full_name: payload.fullName,
    phone: payload.phone.trim(),
    service_id: srv.id,
    service_name: srv.name,
    service_category: srv.category,
    appointment_date: payload.date,
    start_time: payload.startTime,
    end_time: payload.startTime,
    status: 'pending',
    total_price: srv.price,
    points_earned: pointsEarned,
    notes: payload.notes,
  };
  saveLocalAppointments([newAppt, ...list]);
  return { ok: true, pointsEarned };
}

export async function fetchMyAppointments(phone: string): Promise<Appointment[]> {
  const data = await safeFetch<{ appointments: Appointment[] }>(
    `/api/appointments?phone=${encodeURIComponent(phone)}`
  );
  if (data?.appointments) return data.appointments;
  return getLocalAppointments().filter((a) => a.phone === phone.trim());
}

export async function fetchAllAppointmentsLocal(): Promise<Appointment[]> {
  const data = await safeFetch<{ appointments: Appointment[] }>('/api/appointments');
  if (data?.appointments) return data.appointments;
  return getLocalAppointments();
}

export async function updateAppointmentStatus(id: number, status: string): Promise<boolean> {
  const res = await safeFetch<{ success: boolean }>('/api/appointments', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  });
  if (res?.success) return true;

  const list = getLocalAppointments().map((a) =>
    a.id === id ? { ...a, status: status as Appointment['status'] } : a
  );
  saveLocalAppointments(list);
  return true;
}

export async function deleteCustomerByPhone(phone: string): Promise<boolean> {
  const list = getLocalAppointments().filter((a) => a.phone !== phone.trim());
  saveLocalAppointments(list);
  return true;
}
