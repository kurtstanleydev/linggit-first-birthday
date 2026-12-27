"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Flame, RotateCcw } from "lucide-react";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface FavoritesCakeSceneProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
}

export function FavoritesCakeScene({ settings, dates }: FavoritesCakeSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [candleLit, setCandleLit] = useState(true);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  function blowCandle() {
    setCandleLit(false);
    audioController.playCandleBlow();
    if (prefersReducedMotion) return;
    void import("canvas-confetti")
      .then(({ default: confetti }) => {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.58 },
          colors: ["#c94b77", "#fbe07b", "#7bc0e3", "#ffffff"],
          disableForReducedMotion: true,
        });
      })
      .catch(() => {});
  }

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center gap-4 min-h-[calc(100svh-164px)]">
      <div className="bg-white/96 rounded-[1.5rem] border-2 border-[#f48fb1] px-5 py-3.5 shadow-sm max-w-sm">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9e3359] block mb-0.5">
          Make a birthday wish
        </span>
        <p className="font-storybook text-lg sm:text-2xl font-bold text-[#2e221d] leading-snug">
          {candleLit
            ? `Help blow out ${settings.nickname}’s first candle!`
            : `Yay! Happy 1st Birthday, ${settings.nickname}!`}
        </p>
      </div>

      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center"
      >
        <img
          src="/images/cutouts/birthday-cake-cutout.png"
          alt="First birthday cake sticker cutout with one pink candle"
          className="w-full h-full object-contain drop-shadow-[0_16px_22px_rgba(46,34,29,0.22)]"
        />
        {candleLit && (
          <span
            className="candle-flame"
            style={{ left: "51.5%", bottom: "96%", width: "6.5%", height: "11%" }}
            aria-hidden="true"
          />
        )}
      </motion.div>

      <button
        type="button"
        onClick={
          candleLit
            ? blowCandle
            : () => {
                audioController.playPop();
                setCandleLit(true);
              }
        }
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-[#c94b77] hover:bg-[#9e3359] text-[#fffbf2] font-storybook text-base font-bold shadow-md active:scale-[0.97] transition-[background-color,transform]"
      >
        {candleLit ? (
          <>
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>Blow out the candle</span>
          </>
        ) : (
          <>
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Relight candle</span>
          </>
        )}
      </button>

      {settings.program.length > 0 && (
        <div className="w-full max-w-md flex flex-col items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              audioController.playPop();
              setScheduleOpen((o) => !o);
            }}
            aria-expanded={scheduleOpen}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-white/95 border border-[#e3bf75] text-xs font-extrabold text-[#2e221d] shadow-xs active:scale-[0.97] transition-transform"
          >
            <span>
              {scheduleOpen ? "Hide party schedule" : `View party schedule (${dates.displayDate})`}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${scheduleOpen ? "rotate-180" : ""}`}
            />
          </button>

          {scheduleOpen && (
            <div className="w-full bg-white/95 backdrop-blur-md rounded-2xl border border-[#e3bf75]/70 shadow-lg p-3.5 divide-y divide-[#2e221d]/10 text-left">
              {settings.program.map((item, idx) => (
                <div key={`${item.time}-${idx}`} className="py-2 flex items-start gap-3">
                  <span className="text-xs font-extrabold text-[#9e3359] bg-[#fadce6]/75 px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
                    {item.time}
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold text-[#2e221d]">{item.title}</p>
                    {item.description && (
                      <p className="text-xs font-semibold text-[#645147]">{item.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
