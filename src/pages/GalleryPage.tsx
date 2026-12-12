import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { fetchGallery } from '../lib/api';
import type { GalleryItem } from '../types';

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<number[]>([]);

  useEffect(() => {
    fetchGallery().then((data) => {
      setItems(data);
      setLoading(false);
    });
  }, []);

  function toggleLike(id: number) {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="page-enter space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-bold text-stone-800">Tırnak Tasarımları</h1>
        <p className="text-xs text-stone-500 mt-1">Stüdyomuzdan ilham veren çalışmalar</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-pink-50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => {
            const isLiked = likedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white border border-pink-100 rounded-2xl overflow-hidden shadow-sm"
              >
                <div className="aspect-[4/5] bg-pink-50 relative">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <button
                    onClick={() => toggleLike(item.id)}
                    className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-medium text-stone-700 shadow-sm"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-stone-400'}`}
                    />
                    {item.likes + (isLiked ? 1 : 0)}
                  </button>
                </div>
                <div className="p-2.5">
                  <span className="text-[10px] text-pink-500 font-semibold">{item.category}</span>
                  <h3 className="text-xs font-semibold text-stone-800 truncate">{item.title}</h3>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
