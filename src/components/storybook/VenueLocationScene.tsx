"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
} from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";
import { downloadBirthdayCalendar } from "@/lib/calendar";

interface VenueLocationSceneProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
}

export function VenueLocationScene({ settings, dates }: VenueLocationSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pinBurst, setPinBurst] = useState(0);
  const [addressCopied, setAddressCopied] = useState(false);

  const addressQuery = encodeURIComponent(settings.address);
  const mapsUrl =
    settings.mapsUrl === eventConfig.venue.googleMapsUrl
      ? `https://www.google.com/maps/search/?api=1&query=${addressQuery}`
      : settings.mapsUrl;
  const wazeUrl =
    settings.wazeUrl === eventConfig.venue.wazeUrl
      ? `https://waze.com/ul?q=${addressQuery}`
      : settings.wazeUrl;

  function tapPin() {
    audioController.playSparkle();
    setPinBurst((c) => c + 1);
  }

  async function copyAddress() {
    audioController.playPop();
    try {
      await navigator.clipboard.writeText(settings.address);
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 2000);
    } catch {
      setAddressCopied(false);
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-3.5 sm:gap-5 min-h-[calc(100svh-164px)] justify-center">
      {/* Compact Speech Bubble */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="bg-white/96 rounded-2xl sm:rounded-full border-2 border-[#c94b77]/30 px-4 sm:px-6 py-2 shadow-sm text-center"
      >
        <p className="font-storybook text-sm sm:text-xl font-bold text-[#2e221d]">
          “Follow my finger to {settings.venueName}!”
        </p>
      </motion.div>

      {/* Center Map + Pointing Ms. Rachel */}
      <div className="relative w-full max-w-3xl flex flex-row items-center justify-center">
        <motion.button
          type="button"
          onClick={tapPin}
          aria-label={`Bounce map pin for ${settings.venueName}`}
          initial={prefersReducedMotion ? false : { scale: 0.94, rotate: -3, opacity: 0 }}
          animate={{ scale: 1, rotate: -1.5, opacity: 1 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          className="relative w-[64%] sm:w-[330px] md:w-[370px] aspect-[4/3] rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden border-[5px] sm:border-[7px] border-white shadow-[0_16px_30px_-10px_rgba(46,34,29,0.25)] cursor-pointer shrink-0"
        >
          <img
            src="/images/neighborhood-storybook.webp"
            alt="Painted storybook neighborhood map"
            className="w-full h-full object-cover"
          />

          <span className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="relative flex items-center justify-center">
              <motion.span
                key={pinBurst}
                initial={{ scale: 0.7, opacity: 0.8 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                className="absolute w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#c94b77]/50"
              />
              <motion.span
                animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#c94b77] border-[3px] border-white shadow-lg flex items-center justify-center text-white"
              >
                <MapPin className="w-5 h-5 sm:w-7 sm:h-7 stroke-[2.3]" />
              </motion.span>
            </span>

            <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-[#fffbf2]/95 border border-[#e3bf75] shadow-sm font-storybook text-[11px] sm:text-xs font-bold text-[#2e221d]">
              {settings.venueName}
            </span>
          </span>
        </motion.button>

        <motion.div
          initial={prefersReducedMotion ? false : { x: 24, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { x: 0, opacity: 1 }
              : { x: 0, y: [0, -4, 0], opacity: 1 }
          }
          transition={{
            x: { duration: 0.25, ease: [0.23, 1, 0.32, 1] },
            y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative -ml-4 sm:-ml-7 z-10 w-[36%] sm:w-[240px] md:w-[280px] aspect-square shrink-0 pointer-events-none"
        >
          <img
            src="/images/cutouts/ms-rachel-cutout.png"
            alt="Ms. Rachel pointing directly at the celebration location pin"
            className="w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(46,34,29,0.2)]"
          />
        </motion.div>
      </div>

      {/* Crisp Venue Card + 2x2 Action Grid */}
      <div className="w-full max-w-md sm:max-w-3xl bg-white/94 backdrop-blur-md rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#e3bf75]/75 shadow-md p-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-3.5">
        <div className="text-center sm:text-left space-y-0.5">
          <h2 className="font-storybook text-xl sm:text-2xl font-bold text-[#2e221d] leading-tight">
            {settings.venueName}
          </h2>
          {settings.hall && (
            <p className="text-xs font-extrabold text-[#9e3359]">{settings.hall}</p>
          )}
          <p className="text-xs font-bold text-[#645147]">{settings.address}</p>
          <div className="pt-1.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-[11px] sm:text-xs font-extrabold text-[#256f9e]">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-[#c94b77]" /> {dates.displayDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="w-3.5 h-3.5 text-[#256f9e]" /> 9:00 AM
            </span>
          </div>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 shrink-0">
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => audioController.playPop()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full bg-[#d6eefa] hover:bg-[#bfe4f7] text-[#1f5d87] text-xs font-extrabold active:scale-[0.97] transition-transform"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {wazeUrl && (
            <a
              href={wazeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => audioController.playPop()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full bg-[#e4efdc] hover:bg-[#d3e6c6] text-[#2f5a35] text-xs font-extrabold active:scale-[0.97] transition-transform"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Waze</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={copyAddress}
            className="inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 py-2 rounded-full bg-[#fff8ea] border border-[#e3bf75] text-xs font-extrabold text-[#7d4e0d] active:scale-[0.97] transition-transform"
          >
            {addressCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{addressCopied ? "Copied" : "Copy"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioController.playPop();
              downloadBirthdayCalendar(settings, dates);
            }}
            className="inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 py-2 rounded-full bg-[#fff8ea] border border-[#e3bf75] text-xs font-extrabold text-[#7d4e0d] active:scale-[0.97] transition-transform"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
