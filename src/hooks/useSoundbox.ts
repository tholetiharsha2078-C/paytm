'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundboxLang } from '@/lib/floatEngine';

export interface SoundboxAnnouncement {
  text: string;
  lang: SoundboxLang;
  tag: 'Surplus Sweep' | 'AI Guardrail' | 'Panic Shield' | 'Instant T+0' | 'Ready';
}

/**
 * Synthesizes a clean 3-tone Paytm Soundbox confirmation chime using Web Audio API.
 */
function playPaytmChime(variant: 'positive' | 'shield' = 'positive'): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      resolve();
      return;
    }

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      // Ascending Paytm-inspired chime (C5 -> E5 -> G5) or calm protective tone (G4 -> C5)
      const notes =
        variant === 'positive'
          ? [
              { freq: 523.25, start: 0, duration: 0.11 },
              { freq: 659.25, start: 0.1, duration: 0.11 },
              { freq: 783.99, start: 0.2, duration: 0.22 },
            ]
          : [
              { freq: 440.0, start: 0, duration: 0.13 },
              { freq: 523.25, start: 0.12, duration: 0.24 },
            ];

      const now = ctx.currentTime;
      for (const note of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        gain.gain.setValueAtTime(0.0001, now + note.start);
        gain.gain.exponentialRampToValueAtTime(0.14, now + note.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + note.start);
        osc.stop(now + note.start + note.duration + 0.02);
      }

      window.setTimeout(() => {
        void ctx.close().catch(() => {});
        resolve();
      }, 430);
    } catch {
      resolve();
    }
  });
}

export function useSoundbox(initialLang: SoundboxLang = 'hinglish') {
  const [lang, setLang] = useState<SoundboxLang>(initialLang);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [announcement, setAnnouncement] = useState<SoundboxAnnouncement>({
    text: 'Paytm Soundbox ready. Trigger a Surplus Day or Supplier Day simulation to hear live AI sweep alerts.',
    lang: initialLang,
    tag: 'Ready',
  });

  const fallbackTimerRef = useRef<number | null>(null);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stopSpeaking = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech cancellation errors
      }
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stopSpeaking();
      }
      return next;
    });
  }, [stopSpeaking]);

  const announce = useCallback(
    async (
      text: string,
      tag: SoundboxAnnouncement['tag'],
      overrideLang?: SoundboxLang,
      chimeVariant: 'positive' | 'shield' = 'positive'
    ) => {
      const activeLang = overrideLang ?? lang;
      setAnnouncement({ text, lang: activeLang, tag });
      stopSpeaking();

      if (isMutedRef.current) {
        // Briefly pulse visual indicator silently so user sees transcript updated
        setIsSpeaking(true);
        fallbackTimerRef.current = window.setTimeout(() => {
          setIsSpeaking(false);
        }, 1400);
        return;
      }

      setIsSpeaking(true);
      await playPaytmChime(chimeVariant);

      if (isMutedRef.current) {
        setIsSpeaking(false);
        return;
      }

      const estimatedMs = Math.min(7500, Math.max(2400, text.length * 55));

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          const voices = window.speechSynthesis.getVoices();
          if (activeLang === 'hinglish') {
            const hiVoice =
              voices.find((v) => v.lang.toLowerCase().includes('hi-in')) ||
              voices.find((v) => v.lang.toLowerCase().includes('en-in'));
            if (hiVoice) utterance.voice = hiVoice;
            utterance.lang = hiVoice?.lang ?? 'hi-IN';
            utterance.rate = 0.98;
          } else {
            const enInVoice =
              voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
              voices.find((v) => v.lang.toLowerCase().startsWith('en'));
            if (enInVoice) utterance.voice = enInVoice;
            utterance.lang = enInVoice?.lang ?? 'en-IN';
            utterance.rate = 1.0;
          }

          utterance.onend = () => {
            if (fallbackTimerRef.current !== null) {
              window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            setIsSpeaking(false);
          };

          utterance.onerror = () => {
            if (fallbackTimerRef.current !== null) {
              window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            setIsSpeaking(false);
          };

          window.speechSynthesis.speak(utterance);

          // Safety timer in case browser speechSynthesis stalls without firing onend
          fallbackTimerRef.current = window.setTimeout(() => {
            setIsSpeaking(false);
          }, estimatedMs + 1500);
          return;
        } catch {
          // Graceful fallback to visual waveform timer below
        }
      }

      fallbackTimerRef.current = window.setTimeout(() => {
        setIsSpeaking(false);
      }, estimatedMs);
    },
    [lang, stopSpeaking]
  );

  const replay = useCallback(() => {
    const variant =
      announcement.tag === 'AI Guardrail' || announcement.tag === 'Panic Shield'
        ? 'shield'
        : 'positive';
    void announce(announcement.text, announcement.tag, announcement.lang, variant);
  }, [announce, announcement]);

  return {
    lang,
    setLang,
    isMuted,
    toggleMute,
    isSpeaking,
    announcement,
    announce,
    replay,
    stopSpeaking,
  };
}
