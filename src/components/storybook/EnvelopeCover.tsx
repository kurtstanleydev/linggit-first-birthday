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

  const formattedStartTime = (() => {
    const parsed = new Date(`${settings.date}T${settings.start}:00+08:00`);
    if (Number.isNaN(parsed.getTime())) return eventConfig.event.time;
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      minute: "2-digit",
    }).format(parsed);
  })();

  return (
    <motion.section
      aria-labelledby="cover-heading"
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-between gap-6 sm:gap-8 overflow-hidden px-4 sm:px-5 pt-[76px] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pt-24 sm:pb-10"
    >
      {/* Painted Sunlit Meadow Artwork — Gently Blooms on Open */}
      <motion.picture
        animate={opening ? { scale: 1.09 } : { scale: 1.02 }}
        transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-0 block pointer-events-none"
        aria-hidden="true"
      >
        {!coverSrc && (
          <source media="(max-width: 640px) and (orientation: portrait)" srcSet="/images/sunshine-phone.webp" />
        )}
        <img
          src={coverSrc || "/images/sunshine-storybook.webp"}
          alt=""
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,251,244,0.82) 0%, rgba(255,251,244,0.34) 44%, rgba(255,251,244,0.72) 100%)",
          }}
        />
      </motion.picture>

      {/* Delicate Inner Stationery Gold Hairline Frame */}
      <motion.div
        aria-hidden="true"
        animate={opening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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

      {/* Top Editorial Greeting Headline — Gracefully Fades Up as Letter Takes Stage */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={opening ? { opacity: 0, y: -22 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center max-w-lg mx-auto"
      >
        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FFFBF4]/95 border border-[#C94B77]/25 shadow-xs text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#9E3359] mb-3">
          {eventConfig.celebrant.occasion}
        </span>

        <h1
          id="cover-heading"
          className="font-editorial text-[2.15rem] min-[375px]:text-[2.35rem] sm:text-6xl font-semibold tracking-tight text-[#2B1F1A] leading-[1.03] drop-shadow-[0_2px_14px_rgba(255,251,244,0.95)]"
        >
          Yishen Konstantina
          <span className="block text-[1.45rem] min-[375px]:text-[1.55rem] sm:text-3xl font-medium text-[#9E3359] mt-0.5">
            De Dios
          </span>
        </h1>

        <p className="mt-2.5 text-xs sm:text-sm font-bold text-[#6B564B]">
          Hosted by <span className="text-[#2B1F1A]">{eventConfig.rsvp.hostsLabel}</span>
        </p>

        <p className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3.5 py-1.5 rounded-full bg-[#FFFBF4]/95 border border-[#E6D7C3] text-xs sm:text-sm font-extrabold text-[#544037] shadow-xs">
          <time dateTime={settings.date}>{dates.displayDate}</time>
          <span aria-hidden="true" className="text-[#C94B77]">·</span>
          <span>{formattedStartTime}</span>
          <span aria-hidden="true" className="text-[#C94B77]">·</span>
          <span>{settings.venueName}</span>
        </p>
      </motion.div>

      {/* Centerpiece Tactile 3D Envelope With Epic 4-Beat Unseal Sequence */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.95 }}
        animate={
          opening
            ? { opacity: 1, scale: 1.06, y: 12 }
            : prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 1, y: [0, -6, 0], scale: 1 }
        }
        transition={
          opening
            ? { duration: 1.1, ease: [0.22, 1, 0.36, 1] }
            : {
                opacity: { duration: 0.5, delay: 0.08 },
                scale: { duration: 0.5, delay: 0.08 },
                y: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="relative z-20 w-full max-w-[322px] sm:max-w-[395px] py-2 flex flex-col items-center"
      >
        {/* Warm Radial Glow Behind Envelope (intensifies dramatically as seal opens!) */}
        <motion.div
          aria-hidden="true"
          animate={opening ? { scale: 1.55, opacity: 1 } : { scale: 1, opacity: 0.75 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -inset-10 rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(251,224,123,0.68) 0%, rgba(244,143,177,0.28) 48%, transparent 72%)",
          }}
        />

        {/* Expanding Golden Shockwave Ring when Seal Pops */}
        {opening && !prefersReducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-30"
          >
            <motion.span
              initial={{ scale: 0.35, opacity: 0.95 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="block w-28 h-28 rounded-full border-[3px] border-[#F6C85F] shadow-[0_0_24px_rgba(246,200,95,0.9)]"
            />
          </span>
        )}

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
          {/* Envelope Back Cavity */}
          <motion.span
            animate={opening ? { y: 42, opacity: 0.25 } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.95, delay: opening ? 0.55 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="envelope-gingham absolute inset-0 rounded-xl border border-[#C9841A]/25 overflow-hidden"
          />

          {/* Keepsake Letter Card — Rises Majestically, Gleams, Holds, Then Blooms Forward */}
          <motion.span
            aria-hidden="true"
            animate={
              opening
                ? {
                    y: ["4%", "-74%", "-80%"],
                    scale: [1, 1.12, 1.18],
                    opacity: [0.98, 1, 1],
                  }
                : isDragging
                  ? { y: -pullPx, scale: 1, opacity: 1 }
                  : { y: "4%", scale: 1, opacity: 0.96 }
            }
            transition={
              isDragging
                ? { type: "tween", duration: 0 }
                : opening
                  ? {
                      duration: 1.55,
                      delay: 0.28,
                      times: [0, 0.62, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : { type: "spring", stiffness: 260, damping: 22 }
            }
            className="absolute inset-x-[5%] top-[6%] bottom-[10%] z-[2] rounded-xl bg-[#FFFBF4] border-2 border-[#E3BF75] shadow-[0_20px_42px_-12px_rgba(84,48,32,0.34)] flex flex-col items-center justify-center px-4 text-center overflow-hidden"
          >
            {/* Inner Gold Hairline inside the Keepsake Card */}
            <span className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#E3BF75]/55" />

            {/* Sweeping Golden Foil Sheen Across the Risen Card */}
            {opening && !prefersReducedMotion && (
              <motion.span
                initial={{ x: "-130%" }}
                animate={{ x: "140%" }}
                transition={{ duration: 0.95, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-20deg]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(251,224,123,0.48) 50%, transparent 100%)",
                }}
              />
            )}

            <img
              src="/images/yishen-portrait.jpg"
              alt=""
              className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-[center_20%] border-2 border-[#F48FB1] shadow-sm mb-1.5"
            />
            <span className="relative z-10 font-editorial text-xl sm:text-2xl font-semibold text-[#9E3359] leading-tight">
              You’re invited!
            </span>
            <span className="relative z-10 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-[#645147] mt-1">
              1st Birthday &amp; Christening
            </span>
          </motion.span>

          {/* Envelope Front Pocket — Lowers Gently as Card Rises */}
          <motion.span
            animate={opening ? { y: 42, opacity: 0.2 } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.95, delay: opening ? 0.55 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="envelope-pocket-front absolute inset-0 z-[3] rounded-xl"
            style={{ background: "linear-gradient(155deg, #f3b8c9 0%, #f7cdd8 100%)" }}
          />
          <motion.span
            animate={opening ? { y: 42, opacity: 0.2 } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.95, delay: opening ? 0.55 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="envelope-pocket-bottom absolute inset-0 z-[3] rounded-xl"
            style={{ background: "linear-gradient(180deg, #fae0e8 0%, #efbdcb 100%)" }}
          />

          {/* 3D Top Flap — Swings Open Smoothly */}
          <motion.span
            aria-hidden="true"
            animate={
              opening
                ? { rotateX: 178, zIndex: 1, opacity: 0.3 }
                : isDragging
                  ? { rotateX: Math.min(130, pullPx * 1.6), zIndex: pullPx > 32 ? 1 : 4, opacity: 1 }
                  : { rotateX: 0, zIndex: 4, opacity: 1 }
            }
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="envelope-flap-3d absolute inset-x-0 top-0 h-[58%] rounded-t-xl shadow-sm"
            style={{
              background: "linear-gradient(180deg, #fce8ee 0%, #f4c1d0 100%)",
              backfaceVisibility: "hidden",
            }}
          />

          {/* Golden Sun Wax Seal */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-[5]"
          >
            <motion.span
              animate={
                opening
                  ? { opacity: 0, scale: 1.45 }
                  : isDragging
                    ? { opacity: 0, scale: 0.72 }
                    : { opacity: 1, scale: [1, 1.05, 1] }
              }
              transition={
                opening
                  ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                  : isDragging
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
          animate={opening ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C94B77] text-[#FFFBF4] text-xs sm:text-sm font-bold shadow-[0_10px_22px_-6px_rgba(158,51,89,0.5)] pointer-events-none"
        >
          <ArrowUp className="w-4 h-4 animate-bounce" aria-hidden="true" />
          <span>Tap or pull up to open</span>
        </motion.div>
      </motion.div>

      {/* Subtle Audio Readiness Note */}
      <motion.p
        animate={opening ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFBF4]/95 border border-[#E6D7C3] text-[11px] sm:text-xs font-bold text-[#645147] shadow-xs text-center max-w-full"
      >
        <Volume2 className="w-3.5 h-3.5 text-[#C94B77] shrink-0" aria-hidden="true" />
        <span>Plays “You Are My Sunshine” when opened</span>
      </motion.p>

      {/* Final Sunlit Cream Bloom Veil That Seamlessly Dissolves Into the Fairy Hero */}
      {opening && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: 1.55, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-50 bg-[#FFFBF4]"
        />
      )}
    </motion.section>
  );
}
