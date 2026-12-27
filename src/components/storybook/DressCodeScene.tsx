"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import type { InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface DressCodeSceneProps {
  settings: InvitationSettings;
}

export function DressCodeScene({ settings }: DressCodeSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedHex, setCopiedHex] = useState("");
  const [swingKey, setSwingKey] = useState(0);

  const active = settings.swatches[selectedIndex] ?? settings.swatches[0];

  function selectSwatch(index: number) {
    audioController.playPop();
    setSelectedIndex(index);
    setCopiedHex("");
    setSwingKey((k) => k + 1);
  }

  async function copyHex() {
    audioController.playPop();
    try {
      await navigator.clipboard.writeText(active.hex);
      setCopiedHex(active.hex);
      window.setTimeout(() => setCopiedHex(""), 1800);
    } catch {
      setCopiedHex("");
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-3.5 sm:gap-6 lg:gap-10 min-h-[calc(100svh-164px)]">
      {/* Left/Top: Compact Horizontal Row on Mobile, Full Cutout on Desktop */}
      <div className="w-full max-w-md lg:w-[38%] flex flex-row lg:flex-col items-center justify-center gap-3">
        <motion.img
          src="/images/cutouts/ms-rachel-cutout.png"
          alt="Ms. Rachel showcasing the cheerful dress code palette"
          initial={prefersReducedMotion ? false : { y: 24, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { y: 0, opacity: 1 }
              : { y: [0, -4, 0], opacity: 1 }
          }
          transition={{
            y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 0.25 },
          }}
          className="w-20 h-20 sm:w-28 sm:h-28 lg:w-[260px] lg:h-[260px] object-contain drop-shadow-[0_10px_16px_rgba(46,34,29,0.2)] shrink-0 lg:order-2"
        />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="relative flex-1 lg:flex-none bg-white/96 rounded-2xl lg:rounded-[1.75rem] border-2 border-[#c94b77]/30 px-3.5 py-2.5 lg:px-5 lg:py-3.5 shadow-sm text-left lg:text-center lg:order-1 lg:max-w-xs"
        >
          <p className="font-storybook text-sm sm:text-base lg:text-xl font-bold text-[#2e221d] leading-snug">
            “Pick your favorite Ms. Rachel color for {settings.nickname}’s birthday &amp; christening!”
          </p>
        </motion.div>
      </div>

      {/* Right/Bottom: Frosted Wardrobe Sheet + Swatches */}
      <div className="w-full max-w-md lg:max-w-xl flex-1 flex flex-col items-center gap-3">
        <div className="w-full rounded-[1.75rem] bg-white/92 backdrop-blur-md border border-[#e3bf75]/75 shadow-md p-4 sm:p-5 flex flex-col items-center text-center">
          <h2 className="font-storybook text-xl sm:text-2xl font-bold text-[#2e221d] leading-tight">
            {settings.dressHeading}
          </h2>

          {/* Swinging Outfit Preview */}
          <div className="mt-2.5 flex flex-col items-center">
            <div className="w-36 sm:w-48 h-2.5 rounded-full bg-gradient-to-b from-[#dfb882] to-[#ad7d43] shadow-xs" />
            <motion.div
              key={swingKey}
              initial={prefersReducedMotion ? false : { rotate: -7, scale: 0.96 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 210, damping: 12 }}
              style={{ transformOrigin: "top center" }}
            >
              <svg
                viewBox="0 0 180 185"
                className="w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_10px_14px_rgba(46,34,29,0.18)]"
                role="img"
                aria-label={`Outfit preview in ${active.name}`}
              >
                <path
                  d="M90 12 C90 4, 102 4, 102 12 C102 18, 90 21, 90 28 L42 54 C38 56, 40 62, 45 62 L135 62 C140 62, 142 56, 138 54 L90 28"
                  fill="none"
                  stroke="#8f6333"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.path
                  d="M54 56 L30 78 L46 96 L56 86 L54 166 C54 171, 58 174, 64 174 L116 174 C122 174, 126 171, 126 166 L124 86 L134 96 L150 78 L126 56 Q90 66 54 56 Z"
                  animate={{ fill: active.hex }}
                  transition={{ duration: 0.18 }}
                  stroke="#FFFFFF"
                  strokeWidth="9"
                  strokeLinejoin="round"
                />
                <motion.path
                  d="M54 56 L30 78 L46 96 L56 86 L54 166 C54 171, 58 174, 64 174 L116 174 C122 174, 126 171, 126 166 L124 86 L134 96 L150 78 L126 56 Q90 66 54 56 Z"
                  animate={{ fill: active.hex }}
                  transition={{ duration: 0.18 }}
                  stroke="#4a382c"
                  strokeOpacity="0.28"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M72 58 L90 74 L108 58"
                  fill="none"
                  stroke="#4a382c"
                  strokeOpacity="0.28"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="94" r="3" fill="#8c6844" fillOpacity="0.6" />
                <circle cx="90" cy="114" r="3" fill="#8c6844" fillOpacity="0.6" />
                <circle cx="90" cy="134" r="3" fill="#8c6844" fillOpacity="0.6" />
              </svg>
            </motion.div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fff8ea] border border-[#e3bf75]">
              <span className="font-storybook text-sm sm:text-base font-bold text-[#2e221d]">
                {active.name}
              </span>
              <button
                type="button"
                onClick={copyHex}
                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#9e3359] hover:underline"
              >
                {copiedHex === active.hex ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedHex === active.hex ? "Copied" : active.hex}</span>
              </button>
            </div>
            <p className="mt-1.5 text-xs font-bold text-[#645147] max-w-xs">
              {active.tip || settings.dressIntro}
            </p>
          </div>

          {/* 5-Column Tactile Swatch Picker */}
          <div
            className="w-full grid grid-cols-5 gap-1.5 sm:gap-2.5 mt-3.5 pt-3.5 border-t border-[#2e221d]/8"
            role="group"
            aria-label="Ms. Rachel outfit colors"
          >
            {settings.swatches.map((swatch, index) => {
              const isSelected = index === selectedIndex;
              return (
                <motion.button
                  key={`${swatch.hex}-${index}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectSwatch(index)}
                  whileTap={{ scale: 0.93 }}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-2xl transition-colors ${
                    isSelected ? "bg-[#fff8ea] ring-2 ring-[#c94b77] shadow-xs" : "hover:bg-[#fff8ea]/70"
                  }`}
                >
                  <span
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border-[2.5px] border-white shadow-md flex items-center justify-center ring-1 ring-[#2e221d]/10"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && (
                      <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/95 text-[#9e3359] flex items-center justify-center shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-extrabold text-[#2e221d] leading-tight line-clamp-1">
                    {swatch.name.split(" ")[0]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
