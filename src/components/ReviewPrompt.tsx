import { useState, useEffect } from 'react';
import { X, Star } from 'lucide-react';
import { T } from "@/i18n";

interface ReviewPromptProps {
  onClose: () => void;
  trigger?: string;
}

const STORAGE_KEY = 'bloom-review-prompted';
const REVIEW_URL_IOS = 'https://apps.apple.com/app/id6742758994?action=write-review';
const REVIEW_URL_ANDROID = 'https://play.google.com/store/apps/details?id=app.shebloomswealth.mobile';
const REVIEW_URL_WEB = 'https://shebloomswealth.app';

function getReviewUrl() {
  if (typeof navigator === 'undefined') return REVIEW_URL_WEB;
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return REVIEW_URL_IOS;
  if (/android/.test(ua)) return REVIEW_URL_ANDROID;
  return REVIEW_URL_WEB;
}

export function ReviewPrompt({ onClose, trigger }: ReviewPromptProps) {
  const [rating, setRating] = useState(0);
  const [step, setStep] = useState<'rate' | 'thanks' | 'feedback'>('rate');

  const handleRate = (stars: number) => {
    setRating(stars);
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
    if (stars >= 4) {
      setStep('thanks');
    } else {
      setStep('feedback');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(58,28,58,0.45)' }}>
      <div
        className="w-full max-w-sm rounded-2xl p-6 relative"
        style={{
          background: 'var(--bloom-paper)',
          border: '1px solid rgba(87,13,57,0.2)',
          boxShadow: '0 20px 60px rgba(58,28,58,0.25)',
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(58,28,58,0.06)' }}
        >
          <X className="w-4 h-4" style={{ color: 'rgba(58,28,58,0.5)' }} />
        </button>

        {step === 'rate' && (
          <div className="text-center">
            <div style={{ fontSize: 48 }} className="mb-3">&#127800;</div>
            <h3 className="text-lg font-bold text-foreground mb-1">
              <T>Enjoying She Blooms Wealth?</T>
            </h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              <T>{trigger
                ? `Nice work completing ${trigger}! How are you enjoying the app so far?`
                : 'Your feedback helps other women find She Blooms Wealth. How would you rate us?'}</T>
            </p>

            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => handleRate(s)}
                  className="transition-transform hover:scale-125 active:scale-90"
                >
                  <Star
                    className="w-10 h-10"
                    fill={s <= rating ? '#570D39' : 'none'}
                    stroke={s <= rating ? '#570D39' : 'rgba(58,28,58,0.25)'}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="text-xs text-muted-foreground"
            >
              <T>Not now</T>
            </button>
          </div>
        )}

        {step === 'thanks' && (
          <div className="text-center">
            <div style={{ fontSize: 48 }} className="mb-3">&#128150;</div>
            <h3 className="text-lg font-bold text-foreground mb-1">
              <T>Thank you!</T>
            </h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              <T>Would you mind leaving a quick review? It helps so much — other women find She Blooms Wealth because of reviews like yours.</T>
            </p>
            <a
              href={getReviewUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-block px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: '#570D39', color: '#FFFFFF' }}
            >
              <T>Leave a Review</T>
            </a>
            <button
              onClick={onClose}
              className="block mx-auto mt-3 text-xs text-muted-foreground"
            >
              <T>Maybe later</T>
            </button>
          </div>
        )}

        {step === 'feedback' && (
          <div className="text-center">
            <div style={{ fontSize: 48 }} className="mb-3">&#128172;</div>
            <h3 className="text-lg font-bold text-foreground mb-1">
              <T>We hear you</T>
            </h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              <T>We&apos;re always improving She Blooms Wealth. Thanks for your honest feedback — it helps us build a better app for you.</T>
            </p>
            <button
              onClick={onClose}
              className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: 'rgba(87,13,57,0.15)', color: '#570D39', border: '1px solid rgba(87,13,57,0.3)' }}
            >
              <T>Got it</T>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function shouldShowReviewPrompt(completedCount: number): boolean {
  const milestones = [5, 10, 20];
  if (!milestones.includes(completedCount)) return false;
  try {
    const last = localStorage.getItem(STORAGE_KEY);
    if (last) {
      const daysSince = (Date.now() - Number(last)) / 86400000;
      if (daysSince < 30) return false;
    }
  } catch {}
  return true;
}

const VISIT_KEY = 'bloom_visit_count';
const VISIT_THRESHOLD = 8;

export function useAutoReviewPrompt(): { show: boolean; dismiss: () => void } {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const prompted = localStorage.getItem(STORAGE_KEY);
      if (prompted) {
        const daysSince = (Date.now() - Number(prompted)) / 86400000;
        if (daysSince < 60) return;
      }
      const visits = Number(localStorage.getItem(VISIT_KEY) || '0') + 1;
      localStorage.setItem(VISIT_KEY, String(visits));
      if (visits >= VISIT_THRESHOLD) {
        const timer = setTimeout(() => setShow(true), 4000);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  const dismiss = () => {
    setShow(false);
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
  };

  return { show, dismiss };
}
