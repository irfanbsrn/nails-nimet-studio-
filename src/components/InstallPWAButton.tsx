import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPWAButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone) return null;

  async function handleClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      setShowGuide(true);
    }
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="fixed bottom-20 right-4 z-40 flex items-center gap-1.5 bg-pink-500 hover:bg-pink-600 active:scale-95 text-white text-xs font-semibold px-3.5 py-2.5 rounded-full shadow-lg shadow-pink-200/80 transition-all"
      >
        <Download className="w-4 h-4" />
        Ana Sayfaya Ekle
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-stone-800 text-sm">Telefona Uygulama Olarak Ekle</h3>
              <button onClick={() => setShowGuide(false)} className="text-stone-400 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              <strong>iPhone (Safari):</strong> Alttaki <strong>Paylaş</strong> simgesine basıp{' '}
              <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              <strong>Android (Chrome):</strong> Sağ üstteki <strong>3 nokta</strong> menüsünden{' '}
              <strong>Ana ekrana ekle / Uygulamayı yükle</strong> seçeneğine dokunun.
            </p>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full bg-pink-500 text-white text-xs font-semibold py-2.5 rounded-xl"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
}
