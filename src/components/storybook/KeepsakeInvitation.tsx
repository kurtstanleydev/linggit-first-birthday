"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
} from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";
import { downloadBirthdayCalendar } from "@/lib/calendar";
import { RsvpScene } from "./RsvpScene";

interface KeepsakeInvitationProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
  photoSrc: string;
  onReplayEnvelope: () => void;
}

const GALLERY_ROW_1 = [
  { src: "/images/intro/intro-04.webp", alt: "Newborn Yishen smiling" },
  { src: "/images/intro/intro-05.webp", alt: "Bright-eyed newborn Yishen in white bonnet" },
  { src: "/images/intro/intro-06.webp", alt: "Newborn Yishen in white bonnet" },
  { src: "/images/intro/intro-01.webp", alt: "Yishen at one month" },
  { src: "/images/intro/intro-08.webp", alt: "Yishen at two months" },
  { src: "/images/intro/intro-09.webp", alt: "Yishen two-month pink photoshoot" },
  { src: "/images/intro/intro-17.webp", alt: "Yishen with her bear plushies" },
  { src: "/images/intro/intro-18.webp", alt: "Yishen giggling in the car" },
  { src: "/images/intro/intro-19.webp", alt: "Yishen smiling in her car seat" },
  { src: "/images/intro/intro-20.webp", alt: "Yishen beaming in her sun hat" },
];

const GALLERY_ROW_2 = [
  { src: "/images/milestones/milestone-04.jpg", alt: "Yishen wearing a sun hat" },
  { src: "/images/milestones/milestone-05.jpg", alt: "Yishen hugging her Ms. Rachel doll" },
  { src: "/images/intro/intro-15.webp", alt: "Yishen with her half-year cake" },
  { src: "/images/intro/intro-16.webp", alt: "Yishen smiling with her birthday cake" },
  { src: "/images/intro/intro-21.webp", alt: "Yishen playing with Ms. Rachel" },
  { src: "/images/intro/intro-22.webp", alt: "Yishen smiling by a birthday candle" },
  { src: "/images/intro/intro-24.webp", alt: "Yishen in her pink walker with cake" },
  { src: "/images/milestones/milestone-07.jpg", alt: "Yishen in her pink walker" },
  { src: "/images/milestones/milestone-10.jpg", alt: "Yishen dressed as a little fairy" },
  { src: "/images/intro/intro-27.webp", alt: "Yishen sitting up ready to turn one" },
];

function useCountdown(targetDate: string, targetTime: string) {
  const [remaining, setRemaining] = useState({ days: 0, hours: 0, mins: 0, secs: 0, ready: false });

  useEffect(() => {
    const target = new Date(`${targetDate}T${targetTime}:00+08:00`).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setRemaining({ days, hours, mins, secs, ready: true });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetDate, targetTime]);

  return remaining;
}

// Scroll-linked silky spring section reveal (responds in real time to user's scroll with soft weighted inertia)
function ScrollScrubSection({
  children,
  id,
  className = "",
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.96", "start 0.48"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 95, damping: 24, mass: 0.55 });
  const opacity = useTransform(smooth, [0, 1], [0, 1]);
  const y = useTransform(smooth, [0, 1], [48, 0]);
  const scale = useTransform(smooth, [0, 1], [0.955, 1]);

  if (prefersReducedMotion) {
    return (
      <section id={id} ref={ref} className={`relative ${className}`}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      ref={ref}
      style={{ opacity, y, scale }}
      className={`relative ${className} will-change-transform`}
    >
      {children}
    </motion.section>
  );
}

export function KeepsakeInvitation({
  settings,
  dates,
  photoSrc,
  onReplayEnvelope,
}: KeepsakeInvitationProps) {
  const prefersReducedMotion = useReducedMotion();
  const countdown = useCountdown(settings.date, settings.start);
  const heroRef = useRef<HTMLElement>(null);

  // Page-wide top reading progress hairline
  const { scrollYProgress: pageProgress } = useScroll();
  const progressBarScale = useSpring(pageProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  // Scroll-linked hero parallax (photo gently glides & zooms while hero text lifts away)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothHero = useSpring(heroScroll, { stiffness: 110, damping: 28, mass: 0.45 });
  const heroImageY = useTransform(smoothHero, [0, 1], [0, 72]);
  const heroImageScale = useTransform(smoothHero, [0, 1], [1, 1.08]);
  const heroTextY = useTransform(smoothHero, [0, 1], [0, -34]);
  const heroTextOpacity = useTransform(smoothHero, [0, 0.75], [1, 0.25]);

  const [selectedSwatch, setSelectedSwatch] = useState(0);
  const [copiedHex, setCopiedHex] = useState("");
  const [addressCopied, setAddressCopied] = useState(false);

  const portrait = photoSrc || "/images/yishen-portrait.jpg";
  const activeSwatch = settings.swatches[selectedSwatch] ?? settings.swatches[0];
  const isLightSwatch = (() => {
    const hex = activeSwatch.hex.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16) || 255;
    const g = parseInt(hex.slice(2, 4), 16) || 255;
    const b = parseInt(hex.slice(4, 6), 16) || 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 175;
  })();

  const addressQuery = encodeURIComponent(settings.address);
  const mapsUrl =
    settings.mapsUrl === eventConfig.venue.googleMapsUrl
      ? `https://www.google.com/maps/search/?api=1&query=${addressQuery}`
      : settings.mapsUrl;
  const wazeUrl =
    settings.wazeUrl === eventConfig.venue.wazeUrl
      ? `https://waze.com/ul?q=${addressQuery}`
      : settings.wazeUrl;

  async function copyHex() {
    audioController.playPop();
    try {
      await navigator.clipboard.writeText(activeSwatch.hex);
      setCopiedHex(activeSwatch.hex);
      window.setTimeout(() => setCopiedHex(""), 1800);
    } catch {
      setCopiedHex("");
    }
  }

  async function copyAddress() {
    audioController.playPop();
    try {
      await navigator.clipboard.writeText(settings.address);
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 1800);
    } catch {
      setAddressCopied(false);
    }
  }

  return (
    <div className="relative min-h-[100svh] bg-[#FFFBF4] text-[#2B1F1A]">
      {/* Delicate Scroll-Synced Rose-Gold Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progressBarScale, transformOrigin: "0% 50%" }}
        className="fixed top-0 inset-x-0 z-50 h-[2.5px] bg-gradient-to-r from-[#C94B77] via-[#F48FB1] to-[#FBE07B] pointer-events-none"
      />

      {/* 1. FULL-VIEWPORT EDITORIAL HERO (Mobile Full-Bleed, Desktop 2-Column Editorial Split) */}
      <section
        ref={heroRef}
        className="relative w-full min-h-[100svh] flex flex-col justify-between lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:max-w-6xl lg:mx-auto lg:px-10 lg:pt-28 lg:pb-16 overflow-hidden pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="relative w-full h-[60svh] min-h-[370px] max-h-[580px] lg:col-span-6 lg:h-[74vh] lg:min-h-[520px] lg:max-h-[680px] lg:rounded-[2.25rem] lg:border-[8px] lg:border-white lg:shadow-[0_28px_60px_-18px_rgba(43,31,26,0.24)] overflow-hidden">
          <motion.img
            src={portrait}
            alt={eventConfig.celebrant.fullName}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.09 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={prefersReducedMotion ? undefined : { y: heroImageY, scale: heroImageScale }}
            className="w-full h-full object-cover object-[center_18%] will-change-transform"
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#2B1F1A]/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#FFFBF4] via-[#FFFBF4]/78 to-transparent"
          />
        </div>

        {/* Choreographed Staggered Hero Typography & Countdown */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroTextY, opacity: heroTextOpacity }}
          className="relative z-10 -mt-20 lg:mt-0 lg:col-span-6 px-5 lg:px-0 max-w-xl lg:max-w-none mx-auto lg:mx-0 text-center lg:text-left flex-1 lg:flex-none flex flex-col justify-between lg:justify-center"
        >
          <div>
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FADCE6]/95 border border-[#C94B77]/20 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#9E3359] shadow-xs"
            >
              {eventConfig.celebrant.occasion}
            </motion.span>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 lg:mt-4 font-editorial text-[2.35rem] sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#2B1F1A] leading-[1.04]"
            >
              Yishen Konstantina
              <span className="block text-[1.6rem] sm:text-3xl lg:text-4xl font-medium text-[#9E3359] mt-0.5 lg:mt-1">
                De Dios
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 lg:mt-4 text-sm sm:text-base lg:text-lg font-semibold text-[#6B564B] max-w-sm lg:max-w-md mx-auto lg:mx-0 leading-relaxed"
            >
              {settings.coverIntro}
            </motion.p>

            {/* Staggered Countdown Tiles */}
            <div
              aria-label="Countdown to celebration"
              className="mt-5 lg:mt-7 grid grid-cols-4 gap-2 lg:gap-3 max-w-xs lg:max-w-sm mx-auto lg:mx-0"
            >
              {[
                { label: "Days", value: countdown.days },
                { label: "Hours", value: countdown.hours },
                { label: "Mins", value: countdown.mins },
                { label: "Secs", value: countdown.secs },
              ].map((unit, idx) => (
                <motion.div
                  key={unit.label}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.44 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl bg-white border border-[#E6D7C3] py-2.5 lg:py-3.5 px-1 shadow-[0_4px_14px_-8px_rgba(43,31,26,0.16)] text-center"
                >
                  <span className="block font-editorial text-xl sm:text-2xl lg:text-3xl font-semibold text-[#2B1F1A] tabular-nums leading-none">
                    {countdown.ready ? String(unit.value).padStart(2, "0") : "--"}
                  </span>
                  <span className="block mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8A7366]">
                    {unit.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Gentle Scroll-to-Explore Cue */}
          <motion.a
            href="#letter"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.78 }}
            className="mt-6 lg:mt-10 inline-flex flex-col lg:flex-row items-center gap-0.5 lg:gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8A7366] hover:text-[#9E3359] transition-colors"
          >
            <span>Scroll to explore</span>
            <motion.span
              animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4 text-[#C94B77]" aria-hidden="true" />
            </motion.span>
          </motion.a>
        </motion.div>
      </section>

      {/* 2. EDITORIAL INVITATION LETTER & CLEAN DATE/VENUE SPREAD */}
      <ScrollScrubSection id="letter" className="px-5 sm:px-6 py-10 lg:py-20 max-w-lg lg:max-w-3xl mx-auto text-center">
        {/* Minimal Hairline Rule */}
        <div className="flex items-center justify-center gap-3 mb-7" aria-hidden="true">
          <span className="h-px w-10 lg:w-16 bg-[#D9C5AB]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#C94B77]" />
          <span className="h-px w-10 lg:w-16 bg-[#D9C5AB]" />
        </div>

        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#9E3359]">
          With Grateful Hearts
        </p>

        <h2 className="mt-3 font-editorial text-[1.65rem] sm:text-3xl lg:text-4xl font-semibold text-[#2B1F1A] leading-tight">
          <span className="block lg:inline">Ria Andrea Bautista</span>
          <span className="block lg:inline text-base sm:text-lg lg:text-3xl font-medium text-[#9E3359] my-0.5 lg:my-0 lg:mx-3">&amp;</span>
          <span className="block lg:inline">Antonio De Dios</span>
        </h2>

        <p className="mt-3.5 text-sm sm:text-base lg:text-lg font-semibold text-[#6B564B] max-w-[32ch] lg:max-w-[46ch] mx-auto leading-relaxed">
          joyfully invite you to witness the christening and celebrate the first birthday of their daughter.
        </p>

        {/* Symmetric Date & Time Block + Dedicated Venue Block */}
        <div id="venue" className="mt-9 lg:mt-12 pt-8 pb-8 lg:py-12 border-y border-[#E3D3BC]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#8A7366]">
            Save the Date
          </p>

          <div className="mt-4 lg:mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4 lg:gap-8 max-w-[300px] lg:max-w-md mx-auto">
            <div className="text-right">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8A7366]">
                Day
              </span>
              <span className="block text-sm lg:text-lg font-extrabold text-[#2B1F1A] mt-0.5">
                Sunday
              </span>
            </div>

            <div className="px-4 lg:px-8 py-1 border-x border-[#E3D3BC] text-center">
              <span className="block font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#9E3359] leading-none">
                10
              </span>
              <span className="block text-[10px] lg:text-xs font-extrabold uppercase tracking-[0.18em] text-[#6B564B] mt-1">
                Jan 2027
              </span>
            </div>

            <div className="text-left">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8A7366]">
                Time
              </span>
              <span className="block text-sm lg:text-lg font-extrabold text-[#2B1F1A] mt-0.5">
                9:00 AM
              </span>
            </div>
          </div>

          {/* Dedicated Location Block — Zero Repetition */}
          <div className="mt-6 lg:mt-8 pt-5 lg:pt-6 border-t border-[#EFE4D4] max-w-xs lg:max-w-md mx-auto space-y-1">
            <p className="inline-flex items-center justify-center gap-1.5 font-editorial text-lg lg:text-2xl font-semibold text-[#2B1F1A]">
              <MapPin className="w-4 h-4 lg:w-5 lg:h-5 text-[#9E3359] shrink-0" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
            {settings.hall && (
              <p className="text-xs lg:text-sm font-bold text-[#6B564B]">
                {settings.hall}
              </p>
            )}
          </div>

          {/* Balanced 2x2 Action Grid on Mobile, Sleek 4-Column Row on Desktop */}
          <div className="mt-6 lg:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3 max-w-xs lg:max-w-2xl mx-auto">
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => audioController.playPop()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-full bg-[#2B1F1A] hover:bg-[#433129] text-[#FFFBF4] text-xs font-bold active:scale-[0.97] transition-[background-color,transform]"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-75" aria-hidden="true" />
              </a>
            )}
            {wazeUrl && (
              <a
                href={wazeUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => audioController.playPop()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-full bg-white hover:bg-[#FAF4E8] border border-[#D9C5AB] text-[#2B1F1A] text-xs font-bold active:scale-[0.97] transition-[background-color,transform]"
              >
                <Navigation className="w-3.5 h-3.5 text-[#9E3359]" aria-hidden="true" />
                <span>Waze</span>
              </a>
            )}
            <button
              type="button"
              onClick={copyAddress}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-full bg-white hover:bg-[#FAF4E8] border border-[#D9C5AB] text-[#5B4539] text-xs font-bold active:scale-[0.97] transition-[background-color,transform]"
            >
              {addressCopied ? <Check className="w-3.5 h-3.5 text-[#2F5A35]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{addressCopied ? "Copied" : "Copy Address"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioController.playPop();
                downloadBirthdayCalendar(settings, dates);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-full bg-white hover:bg-[#FAF4E8] border border-[#D9C5AB] text-[#5B4539] text-xs font-bold active:scale-[0.97] transition-[background-color,transform]"
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>
      </ScrollScrubSection>

      {/* 3. EDITORIAL MS. RACHEL PAINT-CHIP DRESS CODE (2-Column Studio on Desktop) */}
      <ScrollScrubSection id="dress-code" className="px-5 sm:px-6 py-8 lg:py-16 max-w-lg lg:max-w-5xl mx-auto">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center">
          <div className="text-center lg:text-left mb-5 lg:mb-0 lg:col-span-5">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#9E3359]">
              Attire Guide
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2B1F1A] mt-1">
              Ms. Rachel Palette
            </h2>
            <p className="mt-1.5 lg:mt-3 text-xs sm:text-sm lg:text-base font-semibold text-[#6B564B] max-w-sm mx-auto lg:mx-0 leading-relaxed">
              Come in soft, cheerful shades inspired by Ms. Rachel—light, comfy, and photo-ready for church and the party.
            </p>
          </div>

          {/* Interactive Pantone-Style Fabric Swatch Card */}
          <div className="lg:col-span-7 rounded-[1.75rem] overflow-hidden bg-white border border-[#E6D7C3] shadow-[0_14px_34px_-16px_rgba(43,31,26,0.18)]">
          <motion.div
            animate={{ backgroundColor: activeSwatch.hex }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative px-6 py-8 sm:py-10 flex flex-col justify-between min-h-[168px] border-b border-[#2B1F1A]/8"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-[0.2em] ${
                  isLightSwatch ? "text-[#2B1F1A]/60" : "text-white/80"
                }`}
              >
                Swatch 0{selectedSwatch + 1} / 0{settings.swatches.length}
              </span>
              <button
                type="button"
                onClick={copyHex}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold backdrop-blur-sm active:scale-95 transition-transform ${
                  isLightSwatch
                    ? "bg-[#2B1F1A]/8 text-[#2B1F1A] hover:bg-[#2B1F1A]/14"
                    : "bg-white/20 text-white hover:bg-white/30"
                }`}
              >
                {copiedHex === activeSwatch.hex ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedHex === activeSwatch.hex ? "Copied" : activeSwatch.hex}</span>
              </button>
            </div>

            <div className="mt-6">
              <h3
                className={`font-editorial text-2xl sm:text-3xl font-semibold leading-tight ${
                  isLightSwatch ? "text-[#2B1F1A]" : "text-white"
                }`}
              >
                {activeSwatch.name}
              </h3>
              {activeSwatch.tip && (
                <p
                  className={`mt-1 text-xs sm:text-sm font-semibold ${
                    isLightSwatch ? "text-[#2B1F1A]/75" : "text-white/90"
                  }`}
                >
                  {activeSwatch.tip}
                </p>
              )}
            </div>
          </motion.div>

          {/* Clean Swatch Selector Strip */}
          <div
            className="p-3.5 sm:p-4 grid grid-cols-5 gap-1.5 bg-white"
            role="group"
            aria-label="Ms. Rachel outfit colors"
          >
            {settings.swatches.map((swatch, index) => {
              const isSelected = index === selectedSwatch;
              const shortLabel = swatch.name.split(" ").pop() ?? swatch.name;
              return (
                <button
                  key={`${swatch.hex}-${index}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    audioController.playPop();
                    setSelectedSwatch(index);
                    setCopiedHex("");
                  }}
                  className={`flex flex-col items-center gap-1.5 py-2 px-1 rounded-2xl transition-colors active:scale-95 ${
                    isSelected ? "bg-[#FAF4E8]" : "hover:bg-[#FAF4E8]/60"
                  }`}
                >
                  <span
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-sm flex items-center justify-center transition-transform ${
                      isSelected ? "scale-110 ring-2 ring-[#2B1F1A]" : "ring-1 ring-[#2B1F1A]/15"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-white/95 text-[#2B1F1A] flex items-center justify-center shadow-xs">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] font-extrabold leading-none ${
                      isSelected ? "text-[#2B1F1A]" : "text-[#8A7366]"
                    }`}
                  >
                    {shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </ScrollScrubSection>

      {/* 5. SWEET MOMENTS DUAL-ROW MOVING MEMORY CAROUSEL */}
      <ScrollScrubSection id="moments" className="py-6 lg:py-16 w-full overflow-hidden">
        <div className="px-5 sm:px-6 mb-4 lg:mb-6 flex items-baseline justify-between max-w-xl lg:max-w-5xl mx-auto">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#9E3359]">
              Our Little Sunshine
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2B1F1A]">
              Sweet Moments
            </h2>
          </div>
          <span className="text-[11px] font-bold text-[#8A7366]">Hover or hold to pause</span>
        </div>

        <div
          className="marquee-wrap relative space-y-3 lg:space-y-4"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
          }}
        >
          {/* Row 1 — Gliding Left */}
          <div className="marquee-track-left gap-3 lg:gap-4 pr-3 lg:pr-4">
            {[...GALLERY_ROW_1, ...GALLERY_ROW_1].map((item, idx) => (
              <figure
                key={`r1-${idx}`}
                className="shrink-0 w-[148px] sm:w-[190px] lg:w-[230px] aspect-[3/4] rounded-[1.25rem] lg:rounded-[1.5rem] overflow-hidden bg-[#F1E6D6] border-[3px] lg:border-4 border-white shadow-[0_10px_22px_-10px_rgba(43,31,26,0.22)]"
              >
                <img
                  src={item.src}
                  alt={idx < GALLERY_ROW_1.length ? item.alt : ""}
                  aria-hidden={idx >= GALLERY_ROW_1.length || undefined}
                  loading="eager"
                  className="w-full h-full object-cover object-[center_20%]"
                />
              </figure>
            ))}
          </div>

          {/* Row 2 — Gliding Right */}
          <div className="marquee-track-right gap-3 lg:gap-4 pr-3 lg:pr-4">
            {[...GALLERY_ROW_2, ...GALLERY_ROW_2].map((item, idx) => (
              <figure
                key={`r2-${idx}`}
                className="shrink-0 w-[148px] sm:w-[190px] lg:w-[230px] aspect-[3/4] rounded-[1.25rem] lg:rounded-[1.5rem] overflow-hidden bg-[#F1E6D6] border-[3px] lg:border-4 border-white shadow-[0_10px_22px_-10px_rgba(43,31,26,0.22)]"
              >
                <img
                  src={item.src}
                  alt={idx < GALLERY_ROW_2.length ? item.alt : ""}
                  aria-hidden={idx >= GALLERY_ROW_2.length || undefined}
                  loading="eager"
                  className="w-full h-full object-cover object-[center_20%]"
                />
              </figure>
            ))}
          </div>
        </div>
      </ScrollScrubSection>

      {/* 6. RSVP SECTION */}
      <ScrollScrubSection id="rsvp" className="px-4 sm:px-6 pt-6 pb-12 lg:py-16 max-w-xl lg:max-w-2xl mx-auto">
        <RsvpScene settings={settings} dates={dates} />
      </ScrollScrubSection>

      {/* 7. WARM KEEPSAKE FOOTER */}
      <footer className="border-t border-[#EADCC8] bg-[#FAF4E8]/60 px-5 py-7 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
        <p className="font-editorial text-base font-semibold text-[#2B1F1A]">
          {eventConfig.celebrant.fullName}
        </p>
        <p className="text-xs font-semibold text-[#6B564B] mt-1">
          Hosted with love by {eventConfig.rsvp.hostsLabel}
        </p>
        <button
          type="button"
          onClick={onReplayEnvelope}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9E3359] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to the envelope</span>
        </button>
      </footer>
    </div>
  );
}
