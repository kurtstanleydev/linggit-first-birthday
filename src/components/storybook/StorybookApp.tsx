"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Music2, Sun, VolumeX } from "lucide-react";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";
import { EnvelopeCover } from "./EnvelopeCover";
import { KeepsakeInvitation } from "./KeepsakeInvitation";

interface StorybookAppProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
  photoSrc: string;
  musicSrc: string;
  coverSrc: string;
}

export function StorybookApp({
  settings,
  dates,
  photoSrc,
  musicSrc,
  coverSrc,
}: StorybookAppProps) {
  const prefersReducedMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);
  const openTimer = useRef<number>();

  useEffect(() => {
    try {
      const soundOff = sessionStorage.getItem("linggit_sound_muted") === "true";
      audioController.setMuted(soundOff);
      setMuted(soundOff);
    } catch {
      // Ignore storage access errors
    }

    // Support direct hash links (e.g. /#rsvp, /#venue, /#dress-code)
    if (window.location.hash) {
      setOpened(true);
      const targetId = window.location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    }

    audioController.prepareLullaby(musicSrc);
    return () => {
      window.clearTimeout(openTimer.current);
    };
  }, [musicSrc]);

  function openInvitation() {
    if (opening || opened) return;
    // Always unmute when explicitly opening the envelope so "You Are My Sunshine" plays reliably
    audioController.setMuted(false);
    setMuted(false);
    try {
      sessionStorage.setItem("linggit_sound_muted", "false");
    } catch {
      // Ignore storage errors
    }
    audioController.startLullaby(musicSrc);
    audioController.playSparkle();
    setMusicStarted(true);
    setOpening(true);

    if (!prefersReducedMotion) {
      void import("canvas-confetti")
        .then(({ default: confetti }) => {
          // Beat 1: Tight golden & rose seal-pop burst from the envelope center
          confetti({
            particleCount: 28,
            spread: 62,
            startVelocity: 26,
            origin: { y: 0.56 },
            colors: ["#FBE07B", "#F48FB1", "#FFFBF4", "#D8B884"],
            disableForReducedMotion: true,
          });
          // Beat 2: Twin celebratory side cannons as the keepsake letter rises to full view
          window.setTimeout(() => {
            confetti({
              particleCount: 24,
              angle: 62,
              spread: 56,
              startVelocity: 40,
              origin: { x: 0.08, y: 0.68 },
              colors: ["#C94B77", "#F48FB1", "#FBE07B", "#6BAED6", "#FFFBF4"],
              disableForReducedMotion: true,
            });
            confetti({
              particleCount: 24,
              angle: 118,
              spread: 56,
              startVelocity: 40,
              origin: { x: 0.92, y: 0.68 },
              colors: ["#C94B77", "#F48FB1", "#FBE07B", "#6BAED6", "#FFFBF4"],
              disableForReducedMotion: true,
            });
          }, 620);
        })
        .catch(() => {});
    }

    openTimer.current = window.setTimeout(
      () => {
        setOpened(true);
        setOpening(false);
        window.scrollTo({ top: 0, behavior: "instant" });
      },
      prefersReducedMotion ? 0 : 2250
    );
  }

  function toggleSound() {
    const nextMuted = opened && !musicStarted ? false : !muted;
    audioController.setMuted(nextMuted);
    if (opened && !musicStarted && !nextMuted) {
      audioController.startLullaby(musicSrc);
      setMusicStarted(true);
    } else if (!nextMuted && opened) {
      audioController.resumePlayback();
    }
    setMuted(nextMuted);
    try {
      sessionStorage.setItem("linggit_sound_muted", String(nextMuted));
    } catch {
      // Keep preference in memory
    }
  }

  function replayEnvelope() {
    audioController.playPop();
    setOpened(false);
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const playingSound = !muted && musicStarted;

  return (
    <div className="min-h-[100svh] flex flex-col relative overflow-x-clip bg-[#FFFBF4]">
      {/* Minimal Floating Top Bar (Compact on Mobile, Full Nav Pill on Desktop) */}
      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-[max(0.65rem,env(safe-area-inset-top))] pointer-events-none">
        <div className="max-w-xl lg:max-w-5xl mx-auto flex items-center justify-between gap-2 px-2.5 sm:px-3.5 lg:px-5 py-1.5 lg:py-2 rounded-full bg-[#FFFBF4]/95 border border-[#E6D7C3] shadow-[0_6px_20px_-10px_rgba(43,31,26,0.22)] pointer-events-auto">
          <button
            type="button"
            onClick={replayEnvelope}
            className="inline-flex items-center gap-2 min-h-[36px] px-1 text-left group active:scale-[0.97] transition-transform"
          >
            <span className="w-7 h-7 rounded-full bg-[#FBE07B]/75 text-[#9E3359] flex items-center justify-center group-hover:rotate-12 transition-transform">
              <Sun className="w-3.5 h-3.5 stroke-[2.3]" aria-hidden="true" />
            </span>
            <span className="font-editorial text-base sm:text-lg font-semibold tracking-tight text-[#2B1F1A]">
              {settings.nickname}
              <span className="text-[#C94B77]">.</span>
            </span>
          </button>

          {/* Desktop-Only Section Navigation Links */}
          {opened && (
            <nav aria-label="Invitation sections" className="hidden lg:flex items-center gap-1">
              {[
                { href: "#letter", label: "Invitation" },
                { href: "#venue", label: "When & Where" },
                { href: "#dress-code", label: "Attire" },
                { href: "#moments", label: "Moments" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="px-3.5 py-1.5 rounded-full text-xs font-extrabold text-[#6B564B] hover:text-[#2B1F1A] hover:bg-[#FAF4E8] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={playingSound}
              aria-label={playingSound ? "Mute music" : "Play music"}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 rounded-full bg-white border border-[#E6D7C3] text-xs font-extrabold text-[#2B1F1A] hover:border-[#C94B77] active:scale-[0.97] transition-[border-color,transform]"
            >
              {playingSound ? (
                <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                  <span className="sound-bar w-[2.5px] h-full rounded-full bg-[#C94B77]" />
                  <span
                    className="sound-bar w-[2.5px] h-full rounded-full bg-[#256F9E]"
                    style={{ animationDelay: "0.22s" }}
                  />
                  <span
                    className="sound-bar w-[2.5px] h-full rounded-full bg-[#C9841A]"
                    style={{ animationDelay: "0.45s" }}
                  />
                </span>
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#6B564B]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {playingSound ? "Music on" : "Sound off"}
              </span>
              {!playingSound && <Music2 className="w-3.5 h-3.5 sm:hidden text-[#C94B77]" />}
            </button>

            {opened && (
              <a
                href="#rsvp"
                className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-full bg-[#C94B77] hover:bg-[#9E3359] text-[#FFFBF4] text-xs font-extrabold shadow-xs active:scale-[0.97] transition-[background-color,transform]"
              >
                RSVP
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {!opened ? (
          <EnvelopeCover
            settings={settings}
            dates={dates}
            coverSrc={coverSrc}
            opening={opening}
            onOpen={openInvitation}
          />
        ) : (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <KeepsakeInvitation
              settings={settings}
              dates={dates}
              photoSrc={photoSrc}
              onReplayEnvelope={replayEnvelope}
            />
          </motion.div>
        )}
      </main>
    </div>
  );
}
