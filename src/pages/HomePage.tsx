import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Camera, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { fetchCampaigns, fetchServices } from '../lib/api';
import type { Campaign, Service } from '../types';

export default function HomePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [popularServices, setPopularServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchCampaigns(), fetchServices()]).then(([c, s]) => {
      setCampaigns(c);
      setPopularServices(s.filter((item) => item.is_popular));
      setLoading(false);
    });
  }, []);

  return (
    <div className="page-enter space-y-6 pb-24">
      {/* Üst Başlık / Hero */}
      <header className="bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50/40 rounded-3xl p-5 border border-pink-100 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-pink-500">
              Nails Nimet Studio
            </span>
            <h1 className="text-2xl font-bold text-stone-800 mt-0.5">
              Tırnaklarında Zarafet ✨
            </h1>
          </div>
          <Link
            to="/admin"
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/80 text-stone-500 border border-pink-100"
          >
            Yönetim
          </Link>
        </div>
        <p className="text-sm text-stone-600 leading-relaxed mb-4">
          Protez tırnak, kalıcı oje ve özel nail art tasarımları için saniyeler içinde randevunu oluştur.
        </p>
        <Link
          to="/randevu"
          className="inline-flex items-center justify-center gap-2 w-full bg-pink-500 hover:bg-pink-600 active:scale-[0.99] text-white font-semibold py-3.5 rounded-2xl shadow-md shadow-pink-200 transition-all"
        >
          <Calendar className="w-4 h-4" />
          Hemen Randevu Al
        </Link>
      </header>

      {/* Kampanyalar */}
      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base font-bold text-stone-800">Güncel Kampanyalar</h2>
          <span className="text-xs text-pink-500 font-medium">Fırsatlar</span>
        </div>
        {loading ? (
          <div className="h-28 rounded-2xl bg-pink-50 animate-pulse" />
        ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="min-w-[260px] bg-white border border-pink-100 rounded-2xl p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-bold bg-pink-100 text-pink-600 px-2.5 py-0.5 rounded-full mb-2">
                    {camp.discount_text}
                  </span>
                  <h3 className="font-semibold text-stone-800 text-sm">{camp.title}</h3>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2">{camp.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Popüler Hizmetler */}
      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base font-bold text-stone-800">Popüler Hizmetler</h2>
          <Link to="/hizmetler" className="text-xs text-pink-500 font-medium flex items-center gap-1">
            Tümü <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="space-y-2.5">
          {loading
            ? [1, 2, 3].map((i) => <div key={i} className="h-20 rounded-2xl bg-pink-50 animate-pulse" />)
            : popularServices.map((srv) => (
                <Link
                  key={srv.id}
                  to={`/randevu?service=${srv.id}`}
                  className="flex items-center justify-between bg-white border border-pink-100/80 rounded-2xl p-4 shadow-sm hover:border-pink-300 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-pink-500 shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-stone-800 text-sm">{srv.name}</h3>
                      <p className="text-xs text-stone-400 mt-0.5">{srv.duration_minutes} dk • {srv.category}</p>
                    </div>
                  </div>
                  <span className="font-bold text-pink-600 text-sm">{srv.price} ₺</span>
                </Link>
              ))}
        </div>
      </section>

      {/* İletişim & Konum */}
      <section className="bg-white border border-pink-100 rounded-3xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-stone-800">Stüdyo İletişim</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="https://wa.me/905551234567"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 font-medium text-xs py-3 rounded-xl"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 bg-pink-50 text-pink-600 font-medium text-xs py-3 rounded-xl"
          >
            <Camera className="w-4 h-4" /> Instagram
          </a>
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-500 pt-1">
          <MapPin className="w-4 h-4 text-pink-400 shrink-0" />
          <span>Bağdat Caddesi No: 142/4, Kadıköy, İstanbul</span>
        </div>
      </section>
    </div>
  );
}
