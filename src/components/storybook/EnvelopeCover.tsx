"use client";

import { useRef, useState, type PointerEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sun, Volume2, ArrowUp } from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";

interface EnvelopeCoverProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
  coverSrc: string;
  opening: boolean;
  onOpen: () => void;
}

const SPARKLES = [
  { top: "18%", left: "14%", size: 5, delay: 0 },
  { top: "24%", right: "16%", size: 6, delay: 0.7 },
  { top: "56%", left: "10%", size: 4, delay: 1.3 },
  { top: "62%", right: "12%", size: 5, delay: 0.4 },
  { top: "78%", left: "22%", size: 4, delay: 1.8 },
  { top: "74%", right: "24%", size: 6, delay: 1.1 },
];

export function EnvelopeCover({ settings, dates, coverSrc, opening, onOpen }: EnvelopeCoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const drag = useRef<{ id: number; startY: number }>();
  const moved = useRef(false);
  const [pullPx, setPullPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (opening || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, startY: event.clientY };
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || opening) return;
    const delta = start.startY - event.clientY;
    if (Math.abs(delta) > 14) {
      moved.current = true;
      setIsDragging(true);
    }
    if (moved.current) {
      setPullPx(Math.max(0, Math.min(delta, 88)));
    }
  }

  function handlePointerEnd(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = start.startY - event.clientY;
    drag.current = undefined;
    setIsDragging(false);
    setPullPx(0);
    if (!cancelled && delta >= 48) {
      moved.current = true;
      onOpen();
    }
  }

  return (
    <motion.section
      aria-labelledby="cover-heading"
      animate={
        opening
          ? { opacity: 0, scale: 1.04 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.62, delay: opening ? 0.42 : 0, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center gap-7 sm:gap-8 overflow-hidden px-5 pt-[76px] pb-[max(4.5rem,env(safe-area-inset-bottom))] sm:pt-24 sm:pb-20"
    >
      {/* Visible Painted Sunlit Meadow Artwork (z-0, no longer hidden behind parent bg!) */}
      <picture className="absolute inset-0 z-0 block pointer-events-none" aria-hidden="true">
        {!coverSrc && (
          <source media="(max-width: 640px) and (orientation: portrait)" srcSet="/images/sunshine-phone.webp" />
        )}
        <img
          src={coverSrc || "/images/sunshine-storybook.webp"}
          alt=""
          className="h-full w-full object-cover object-center scale-[1.02]"
          fetchPriority="high"
        />
        {/* Warm sunlit cream veil so typography stays razor-crisp while artwork glows through */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,251,244,0.82) 0%, rgba(255,251,244,0.34) 44%, rgba(255,251,244,0.72) 100%)",
          }}
        />
      </picture>

      {/* Delicate Inner Stationery Gold Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 z-[1] rounded-[1.75rem] border border-[#D9B67C]/45"
      />

      {/* Ambient Drifting Golden Sparkles */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          {SPARKLES.map((s, idx) => (
            <motion.span
              key={idx}
              animate={{ opacity: [0.2, 0.85, 0.2], y: [0, -10, 0], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 3.6 + idx * 0.35, repeat: Infinity, ease: "easeInOut", delay: s.delay }}
              style={{
                top: s.top,
                left: s.left,
                right: s.right,
                width: s.size,
                height: s.size,
              }}
              className="absolute rounded-full bg-[#F6C85F] shadow-[0_0_10px_rgba(246,200,95,0.8)]"
            />
          ))}
        </div>
      )}

      {/* Top Editorial Greeting Headline */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={opening ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center max-w-lg mx-auto"
      >
        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FFFBF4]/92 backdrop-blur-sm border border-[#C94B77]/25 shadow-xs text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#9E3359] mb-3">
          {eventConfig.celebrant.occasion}
        </span>

        <h1
          id="cover-heading"
          className="font-editorial text-[2.35rem] sm:text-6xl font-semibold tracking-tight text-[#2B1F1A] leading-[1.03] drop-shadow-[0_2px_14px_rgba(255,251,244,0.95)]"
        >
          Yishen Konstantina
          <span className="block text-[1.55rem] sm:text-3xl font-medium text-[#9E3359] mt-0.5">
            De Dios
          </span>
        </h1>

        <p className="mt-2.5 text-xs sm:text-sm font-bold text-[#6B564B]">
          Hosted by <span className="text-[#2B1F1A]">{eventConfig.rsvp.hostsLabel}</span>
        </p>

        <p className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3.5 py-1.5 rounded-full bg-[#FFFBF4]/92 backdrop-blur-md border border-[#E6D7C3] text-xs sm:text-sm font-extrabold text-[#544037] shadow-xs">
          <time dateTime={settings.date}>{dates.displayDate}</time>
          <span aria-hidden="true" className="text-[#C94B77]">·</span>
          <span>9:00 AM</span>
          <span aria-hidden="true" className="text-[#C94B77]">·</span>
          <span>{settings.venueName}</span>
        </p>
      </motion.div>

      {/* Centerpiece Tactile 3D Envelope With Warm Sunlight Halo */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.95 }}
        animate={
          opening
            ? { opacity: 1, scale: 1.08, y: -16 }
            : prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 1, y: [0, -6, 0], scale: 1 }
        }
        transition={
          opening
            ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
            : {
                opacity: { duration: 0.5, delay: 0.08 },
                scale: { duration: 0.5, delay: 0.08 },
                y: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="relative z-20 w-full max-w-[322px] sm:max-w-[395px] py-2 flex flex-col items-center"
      >
        {/* Warm Radial Glow Behind Envelope */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full opacity-75 blur-2xl"
          style={{
            background: "radial-gradient(circle, rgba(251,224,123,0.55) 0%, rgba(244,143,177,0.22) 48%, transparent 72%)",
          }}
        />

        <button
          id="open-invitation"
          type="button"
          disabled={opening}
          aria-label={`Open ${settings.nickname}'s 1st birthday and christening invitation`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => handlePointerEnd(e)}
          onPointerCancel={(e) => handlePointerEnd(e, true)}
          onLostPointerCapture={(e) => handlePointerEnd(e, true)}
          onClick={() => {
            if (!moved.current) onOpen();
            moved.current = false;
          }}
          className="envelope-3d relative block w-full aspect-[1.48] rounded-xl cursor-pointer touch-none select-none group focus-visible:outline-offset-8 active:scale-[0.98] transition-transform"
          style={{
            filter: "drop-shadow(0 22px 28px rgba(105, 63, 39, 0.26))",
          }}
        >
          <span className="envelope-gingham absolute inset-0 rounded-xl border border-[#C9841A]/25 overflow-hidden" />

          {/* Keepsake Letter Peeking Out With Yishen's Miniature Portrait */}
          <motion.span
            aria-hidden="true"
            animate={
              opening
                ? { y: "-64%", scale: 1.04, opacity: 1 }
                : isDragging
                  ? { y: -pullPx, scale: 1, opacity: 1 }
                  : { y: "4%", scale: 1, opacity: 0.96 }
            }
            transition={
              isDragging
                ? { type: "tween", duration: 0 }
                : opening
                  ? { delay: 0.1, type: "spring", stiffness: 190, damping: 20 }
                  : { type: "spring", stiffness: 260, damping: 22 }
            }
            className="absolute inset-x-[6%] top-[7%] bottom-[12%] z-[2] rounded-lg bg-[#FFFBF4] border border-[#E3BF75] shadow-md flex flex-col items-center justify-start pt-3 sm:pt-4 px-3 text-center"
          >
            <img
              src="/images/yishen-portrait.jpg"
              alt=""
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover object-[center_20%] border-2 border-[#F48FB1] shadow-xs mb-1"
            />
            <span className="font-editorial text-base sm:text-xl font-semibold text-[#9E3359] leading-tight">
              You’re invited!
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-[#645147] mt-0.5">
              1st Birthday &amp; Christening
            </span>
          </motion.span>

          <span
            className="envelope-pocket-front absolute inset-0 z-[3] rounded-xl"
            style={{ background: "linear-gradient(155deg, #f3b8c9 0%, #f7cdd8 100%)" }}
          />
          <span
            className="envelope-pocket-bottom absolute inset-0 z-[3] rounded-xl"
            style={{ background: "linear-gradient(180deg, #fae0e8 0%, #efbdcb 100%)" }}
          />

          <motion.span
            aria-hidden="true"
            animate={
              opening
                ? { rotateX: 175, zIndex: 1 }
                : isDragging
                  ? { rotateX: Math.min(130, pullPx * 1.6), zIndex: pullPx > 32 ? 1 : 4 }
                  : { rotateX: 0, zIndex: 4 }
            }
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="envelope-flap-3d absolute inset-x-0 top-0 h-[58%] rounded-t-xl shadow-sm"
            style={{
              background: "linear-gradient(180deg, #fce8ee 0%, #f4c1d0 100%)",
              backfaceVisibility: "hidden",
            }}
          />

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-[5]"
          >
            <motion.span
              animate={
                opening || isDragging
                  ? { opacity: 0, scale: 0.72 }
                  : { opacity: 1, scale: [1, 1.05, 1] }
              }
              transition={
                opening || isDragging
                  ? { duration: 0.18 }
                  : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
              }
              className="w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-br from-[#fde694] via-[#f0bc4d] to-[#d69324] border-[3px] border-[#fff7dc]/95 shadow-lg flex flex-col items-center justify-center text-[#5c390c] group-hover:scale-105 transition-transform"
            >
              <Sun className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              <span className="font-storybook text-[9px] sm:text-[10px] font-bold leading-none tracking-wide uppercase mt-0.5">
                Open
              </span>
            </motion.span>
          </span>
        </button>

        <motion.div
          animate={opening ? { opacity: 0, y: 6 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C94B77] text-[#FFFBF4] text-xs sm:text-sm font-bold shadow-[0_10px_22px_-6px_rgba(158,51,89,0.5)] pointer-events-none"
        >
          <ArrowUp className="w-4 h-4 animate-bounce" aria-hidden="true" />
          <span>Tap or pull up to open</span>
        </motion.div>
      </motion.div>

      {/* Subtle Audio Readiness Note Anchored Cleanly at Bottom */}
      <p className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFBF4]/92 backdrop-blur-md border border-[#E6D7C3] text-[11px] sm:text-xs font-bold text-[#645147] shadow-xs whitespace-nowrap">
        <Volume2 className="w-3.5 h-3.5 text-[#C94B77]" aria-hidden="true" />
        <span>Plays “You Are My Sunshine” when opened</span>
      </p>
    </motion.section>
  );
}
