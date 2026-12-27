"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, MapPin, Hand } from "lucide-react";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface MsRachelWelcomeSceneProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
}

export function MsRachelWelcomeScene({
  settings,
  dates,
}: MsRachelWelcomeSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hiIndex, setHiIndex] = useState(0);
  const [jumping, setJumping] = useState(false);

  const hiLines = [
    settings.welcomeMessage,
    `Yay! Put your hands in the air for ${settings.nickname}’s 1st birthday and christening!`,
    "I’m so excited to show you the Ms. Rachel outfit palette and where we’re celebrating!",
  ];

  function waveBack() {
    audioController.playSparkle();
    setJumping(true);
    setHiIndex((prev) => (prev + 1) % hiLines.length);
    window.setTimeout(() => setJumping(false), 540);
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-3 sm:gap-6 lg:gap-10 min-h-[calc(100svh-164px)]">
      {/* Left/Top: Compact Mobile Ms. Rachel Sticker Cutout */}
      <div className="relative flex flex-col items-center lg:w-[42%]">
        <motion.button
          type="button"
          onClick={waveBack}
          aria-label="Tap Ms. Rachel to wave hello"
          initial={prefersReducedMotion ? false : { y: 40, scale: 0.94, opacity: 0 }}
          animate={
            jumping
              ? { y: [0, -20, 0], rotate: [-4, 5, -3, 0], scale: [1, 1.05, 1], opacity: 1 }
              : prefersReducedMotion
                ? { y: 0, scale: 1, opacity: 1 }
                : {
                    y: [0, -6, 0],
                    rotate: [-1.8, 1.8, -1.8],
                    scale: 1,
                    opacity: 1,
                  }
          }
          transition={
            jumping
              ? { duration: 0.5, ease: "easeOut" }
              : {
                  y: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 4.8, repeat: Infinity, ease: "easeInOut" },
                  opacity: { duration: 0.28 },
                  scale: { duration: 0.28, ease: [0.23, 1, 0.32, 1] },
                }
          }
          className="relative w-[156px] sm:w-[270px] lg:w-[360px] aspect-square cursor-pointer group focus-visible:outline-offset-4 active:scale-[0.97]"
        >
          <img
            src="/images/cutouts/ms-rachel-cutout.png"
            alt="Ms. Rachel smiling and waving"
            className="w-full h-full object-contain drop-shadow-[0_14px_20px_rgba(46,34,29,0.2)] transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#f48fb1] text-[11px] font-extrabold text-[#9e3359] shadow-xs whitespace-nowrap">
            <Hand className="w-3 h-3 text-[#c94b77]" aria-hidden="true" />
            <span>Tap Ms. Rachel</span>
          </span>
        </motion.button>
      </div>

      {/* Right/Bottom: Speech Bubble + Unified Event Ticket + Actions */}
      <div className="w-full flex-1 flex flex-col items-center lg:items-start text-center lg:text-left gap-3 sm:gap-4 max-w-lg">
        <motion.div
          key={hiIndex}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="relative w-full bg-white/96 rounded-[1.5rem] sm:rounded-[2rem] border-2 border-[#c94b77]/30 px-4 sm:px-7 py-3.5 sm:py-5 shadow-[0_10px_24px_-10px_rgba(158,51,89,0.2)]"
        >
          <p className="font-storybook text-lg sm:text-2xl lg:text-3xl font-bold text-[#2e221d] leading-snug">
            “{hiLines[hiIndex]}”
          </p>
          <span
            aria-hidden="true"
            className="hidden lg:block absolute top-1/2 -left-3 -translate-y-1/2 w-5 h-5 bg-white rotate-45 border-l-2 border-b-2 border-[#c94b77]/30"
          />
          <span
            aria-hidden="true"
            className="lg:hidden absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-l-2 border-t-2 border-[#c94b77]/30"
          />
        </motion.div>

        {/* Unified Scannable Mobile Ticket Card */}
        <div className="w-full rounded-2xl bg-white/92 backdrop-blur-md border border-[#e3bf75]/75 shadow-sm divide-y divide-[#2e221d]/8 text-left">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#fadce6]/80 text-[#9e3359] flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#2e221d] truncate">
                {dates.displayDate}
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-[#645147] truncate">
                {dates.displayTime}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#d6eefa]/90 text-[#256f9e] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#2e221d] truncate">
                {settings.venueName}
              </p>
              {settings.hall && (
                <p className="text-[11px] sm:text-xs font-bold text-[#645147] truncate">
                  {settings.hall}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
