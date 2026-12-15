'use client';

import { useEffect, useState } from 'react';
import { Smartphone, Download, Puzzle, CheckCircle2, X, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function MobileAppExtensionBanner({ locale }: { locale: string }) {
  const isHi = locale === 'hi';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <section className="py-8 sm:py-10 bg-gradient-to-r from-[#FFFCF5] via-[#FFF6E0] to-[#F5EEDC] border-y border-gold/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-pearl border border-gold/40 rounded-2xl p-5 sm:p-8 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 text-amber-900 text-xs font-bold">
              <Smartphone className="w-3.5 h-3.5" />
              {isHi ? 'मोबाइल ऐप एवं ब्राउज़र एक्सटेंशन' : 'Mobile App & Browser Extension'}
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
              {isHi
                ? 'शिव एस्ट्रो मोबाइल ऐप व ब्राउज़र एक्सटेंशन इंस्टॉल करें'
                : 'Install ShivAstro Mobile App & Browser Extension'}
            </h2>
            <p className="text-xs sm:text-sm text-navy/80 leading-relaxed">
              {isHi
                ? 'अपने Android/iPhone होम स्क्रीन पर 1-टैप ऐप जोड़ें या किसी भी मोबाइल/डेस्कटॉप ब्राउज़र के लिए आधिकारिक ShivAstro Extension डाउनलोड करें।'
                : 'Add ShivAstro directly to your Android/iPhone home screen in 1 tap, or download our lightweight Browser Extension package (.zip) for instant access.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleInstallApp}
              className="gold-btn px-5 py-3 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              {installed ? <CheckCircle2 className="w-4 h-4 text-emerald" /> : <Smartphone className="w-4 h-4" />}
              {installed
                ? isHi
                  ? 'ऐप इंस्टॉल हो गया!'
                  : 'App Installed!'
                : isHi
                ? 'मोबाइल ऐप डाउनलोड / इंस्टॉल करें'
                : 'Install Mobile App'}
            </button>

            <a
              href="/assets/shivastro-extension.zip"
              download="shivastro-extension.zip"
              className="px-5 py-3 rounded-full bg-navy text-white hover:bg-navy/90 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 min-h-[44px] transition-colors"
            >
              <Puzzle className="w-4 h-4 text-gold-light" />
              <span>{isHi ? 'ब्राउज़र एक्सटेंशन डाउनलोड (.zip)' : 'Download Browser Extension (.zip)'}</span>
              <Download className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Install Instructions Modal (iOS / Manual Android / Extension) */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-pearl border border-gold/50 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-navy">
                {isHi ? 'मोबाइल स्क्रीन पर ऐप कैसे जोड़ें' : 'How to Install on Your Mobile'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-ivory text-navy/70"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-navy/85">
              <div className="bg-ivory rounded-xl p-3 border border-gold/25">
                <p className="font-bold text-navy mb-1">Android (Chrome / Kiwi / Edge):</p>
                <p>
                  {isHi
                    ? 'ब्राउज़र के ऊपर दाएं कोने में ⋮ मेनू पर टैप करें → "Add to Home screen" या "Install app" चुनें।'
                    : 'Tap the ⋮ menu in the top-right corner → select "Install app" or "Add to Home screen".'}
                </p>
              </div>
              <div className="bg-ivory rounded-xl p-3 border border-gold/25">
                <p className="font-bold text-navy mb-1 flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-royal" /> iPhone / iPad (Safari):
                </p>
                <p>
                  {isHi
                    ? 'नीचे Share बटन पर टैप करें → "Add to Home Screen" चुनें।'
                    : 'Tap the Share icon at the bottom → select "Add to Home Screen".'}
                </p>
              </div>
              <div className="bg-ivory rounded-xl p-3 border border-gold/25">
                <p className="font-bold text-navy mb-1">Browser Extension (.zip):</p>
                <p>
                  {isHi
                    ? 'डाउनलोड की गई .zip फ़ाइल को अनज़िप करें → Chrome / Kiwi / Edge Extensions में "Developer Mode" ऑन कर "Load unpacked" से फ़ोल्डर चुनें।'
                    : 'Unzip the downloaded .zip → open browser Extensions (Chrome / Kiwi / Edge) → enable Developer Mode → "Load unpacked".'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="gold-btn w-full py-2.5 rounded-xl font-bold text-sm"
            >
              {isHi ? 'समझ गया' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
