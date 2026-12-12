import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { fetchServices } from '../lib/api';
import type { Service } from '../types';

const CATEGORIES = ['Tümü', 'Protez Tırnak', 'Kalıcı Oje', 'Nail Art', 'Manikür'];

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [activeCat, setActiveCat] = useState('Tümü');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices().then((data) => {
      setServices(data);
      setLoading(false);
    });
  }, []);

  const filtered = activeCat === 'Tümü' ? services : services.filter((s) => s.category === activeCat);

  return (
    <div className="page-enter space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-bold text-stone-800">Hizmetler & Fiyat Listesi</h1>
        <p className="text-xs text-stone-500 mt-1">İşlem süreleri ve güncel stüdyo fiyatları</p>
      </div>

      {/* Kategori Filtresi */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              activeCat === cat
                ? 'bg-pink-500 text-white shadow-sm'
                : 'bg-white text-stone-600 border border-pink-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Liste */}
      <div className="space-y-3">
        {loading
          ? [1, 2, 3, 4].map((i) => <div key={i} className="h-24 rounded-2xl bg-pink-50 animate-pulse" />)
          : filtered.map((srv) => (
              <div
                key={srv.id}
                className="bg-white border border-pink-100 rounded-2xl p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-pink-500">
                      {srv.category}
                    </span>
                    <h3 className="font-bold text-stone-800 text-base">{srv.name}</h3>
                    <p className="text-xs text-stone-500 mt-1">{srv.description}</p>
                  </div>
                  <span className="text-base font-bold text-pink-600 shrink-0">{srv.price} ₺</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-pink-50">
                  <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                    <Clock className="w-3.5 h-3.5" /> {srv.duration_minutes} dakika
                  </span>
                  <Link
                    to={`/randevu?service=${srv.id}`}
                    className="bg-pink-50 hover:bg-pink-100 text-pink-600 font-semibold text-xs px-4 py-2 rounded-xl transition-colors"
                  >
                    Randevu Al
                  </Link>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
