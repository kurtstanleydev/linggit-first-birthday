"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface BabyRevealSceneProps {
  settings: InvitationSettings;
  photoSrc: string;
}

export function BabyRevealScene({ settings, photoSrc }: BabyRevealSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const portrait = photoSrc || "/images/yishen-portrait.jpg";

  useEffect(() => {
    audioController.playSparkle();
    if (!prefersReducedMotion) {
      const timer = window.setTimeout(() => {
        void import("canvas-confetti")
          .then(({ default: confetti }) => {
            confetti({
              particleCount: 70,
              spread: 85,
              origin: { y: 0.55 },
              colors: ["#f48fb1", "#7bc0e3", "#fbe07b", "#ffffff"],
              disableForReducedMotion: true,
            });
          })
          .catch(() => {});
      }, 200);
      return () => window.clearTimeout(timer);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-10 min-h-[calc(100svh-164px)]">
      {/* Left/Top: Full 4:5 Portrait Frame Showing Yishen's Fairy Wings, Headband & Star Wand */}
      <div className="relative flex flex-col items-center justify-center lg:w-[44%]">
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-6 sm:-inset-10 rounded-full opacity-60 pointer-events-none"
            style={{
              background:
                "repeating-conic-gradient(from 0deg, rgba(251,224,123,0.6) 0deg 14deg, rgba(255,255,255,0.22) 14deg 28deg)",
              maskImage: "radial-gradient(circle, black 36%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(circle, black 36%, transparent 72%)",
            }}
          />
        )}

        <motion.div
          initial={prefersReducedMotion ? false : { y: 36, scale: 0.94, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { y: 0, scale: 1, opacity: 1 }
              : { y: [0, -6, 0], scale: 1, opacity: 1 }
          }
          transition={{
            y: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
            scale: { duration: 0.3, ease: [0.23, 1, 0.32, 1] },
            opacity: { duration: 0.3 },
          }}
          className="relative z-10 w-[212px] h-[268px] sm:w-[270px] sm:h-[340px] rounded-[2rem] overflow-hidden border-[6px] sm:border-[8px] border-white shadow-[0_18px_36px_-8px_rgba(46,34,29,0.28)] bg-[#fbe8a6]"
        >
          <img
            src={portrait}
            alt={`Birthday star ${eventConfig.celebrant.fullName}`}
            className="w-full h-full object-cover object-[center_20%]"
          />
        </motion.div>
      </div>

      {/* Right/Bottom: Combined Birthday & Christening Celebration Card */}
      <div className="w-full max-w-md lg:max-w-xl flex-1 flex flex-col items-center lg:items-start text-center lg:text-left gap-3.5 sm:gap-4">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
          className="relative bg-white/96 rounded-[1.75rem] sm:rounded-[2rem] border-2 sm:border-[3px] border-[#f48fb1] px-5 sm:px-8 py-4 sm:py-6 shadow-[0_14px_30px_-10px_rgba(158,51,89,0.24)] w-full"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fbe07b]/80 text-[#7d4e0d] text-[11px] sm:text-xs font-extrabold mb-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {eventConfig.celebrant.occasion}
          </span>

          <h2 className="font-storybook text-2xl sm:text-4xl lg:text-5xl font-bold text-[#2e221d] leading-[1.06]">
            {eventConfig.celebrant.fullName}
          </h2>

          <p className="mt-2 text-xs sm:text-base font-bold text-[#645147] leading-snug">
            “{settings.nickname} is turning 1 and getting baptized — you’re invited to celebrate with us!”
          </p>
        </motion.div>
      </div>
    </div>
  );
}
