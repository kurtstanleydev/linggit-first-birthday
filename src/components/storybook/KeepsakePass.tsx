"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check, Download, Share2 } from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface KeepsakePassProps {
  guestName: string;
  attending: boolean;
  adults: number;
  childrenCount: number;
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
}

function formatShortEventDateTime(settings: InvitationSettings) {
  const parsed = new Date(`${settings.date}T${settings.start || "09:00"}:00+08:00`);
  const safe = Number.isNaN(parsed.getTime())
    ? new Date(`${eventConfig.event.date}T09:00:00+08:00`)
    : parsed;
  const datePart = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(safe);
  const timePart = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  }).format(safe);
  return { datePart, timePart, combined: `${datePart} · ${timePart}` };
}

async function renderPassToBlob(props: KeepsakePassProps): Promise<Blob | null> {
  const { guestName, attending, adults, childrenCount, settings, dates } = props;
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Warm cream stationery gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#FFFDF9");
  bg.addColorStop(0.55, "#FFF7EC");
  bg.addColorStop(1, "#FCEEF3");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle golden radial glow behind portrait
  const glow = ctx.createRadialGradient(W * 0.5, 390, 40, W * 0.5, 390, 340);
  glow.addColorStop(0, "rgba(251, 224, 123, 0.42)");
  glow.addColorStop(1, "rgba(251, 224, 123, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Double luxury gold filigree border
  ctx.strokeStyle = "#D8B884";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = "rgba(216, 184, 132, 0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  // Top occasion label
  ctx.fillStyle = "#9E3359";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("1ST BIRTHDAY & CHRISTENING · KEEPSAKE PASS", W / 2, 146);

  // Circular Portrait Medallion
  const portrait = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/images/yishen-portrait.jpg";
  });

  const cx = W / 2;
  const cy = 385;
  const r = 178;

  if (portrait) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const scale = Math.max((r * 2) / portrait.naturalWidth, (r * 2) / portrait.naturalHeight);
    const dw = portrait.naturalWidth * scale;
    const dh = portrait.naturalHeight * scale;
    ctx.drawImage(portrait, cx - dw / 2, cy - dh * 0.36, dw, dh);
    ctx.restore();
  }

  // Portrait double ring
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.strokeStyle = "#D8B884";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Celebrant Name
  ctx.fillStyle = "#2B1F1A";
  ctx.font = "600 66px Georgia, serif";
  ctx.fillText("Yishen Konstantina", W / 2, 660);
  ctx.fillStyle = "#9E3359";
  ctx.font = "500 44px Georgia, serif";
  ctx.fillText("De Dios", W / 2, 720);

  // Dashed ticket tear line
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.strokeStyle = "#D9C5AB";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, 800);
  ctx.lineTo(W - 96, 800);
  ctx.stroke();
  ctx.restore();

  // Reserved For Guest Name
  ctx.fillStyle = "#8A7366";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(attending ? "RESERVED FOR" : "WITH WARM REGARDS FROM", W / 2, 875);

  ctx.fillStyle = "#2B1F1A";
  ctx.font = "600 54px Georgia, serif";
  ctx.fillText(guestName.slice(0, 28), W / 2, 945);

  const totalGuests = adults + childrenCount;
  const seatSummary = attending
    ? `${totalGuests} ${totalGuests === 1 ? "Guest" : "Guests"} (${adults} ${adults === 1 ? "Adult" : "Adults"}${childrenCount > 0 ? `, ${childrenCount} ${childrenCount === 1 ? "Child" : "Children"}` : ""})`
    : "Sending Love & Blessings";

  ctx.fillStyle = "#9E3359";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(seatSummary, W / 2, 1005);

  // Date & Location Details
  const { timePart } = formatShortEventDateTime(settings);
  ctx.fillStyle = "#2B1F1A";
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${dates.displayDate} · ${timePart}`, W / 2, 1120);

  ctx.fillStyle = "#6B564B";
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(settings.address, W / 2, 1170);

  // Hosts Footer
  ctx.fillStyle = "#8A7366";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Hosted by ${eventConfig.rsvp.hostsLabel}`, W / 2, 1295);

  ctx.fillStyle = "#C94B77";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText("PASS NO. YKD-2027-0110", W / 2, 1345);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png", 0.96));
}

export function KeepsakePass(props: KeepsakePassProps) {
  const { guestName, attending, adults, childrenCount, settings } = props;
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [savingImg, setSavingImg] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  // Raw normalized tilt coordinates (-0.5 .. 0.5)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 180, damping: 20, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 180, damping: 20, mass: 0.5 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-13, 13]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [13, -13]);
  const sheenX = useTransform(springX, [-0.5, 0.5], [0, 100]);
  const sheenY = useTransform(springY, [-0.5, 0.5], [0, 100]);
  const portraitX = useTransform(springX, [-0.5, 0.5], [-6, 6]);
  const portraitY = useTransform(springY, [-0.5, 0.5], [-6, 6]);

  const foilGradient = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,250,235,0.68) 0%, rgba(251,224,123,0.28) 26%, rgba(244,143,177,0.16) 52%, transparent 74%)`;

  // Subtle mobile gyroscope tilt when supported (non-blocking)
  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;
    const onOrient = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      const nx = Math.max(-0.5, Math.min(0.5, event.gamma / 50));
      const ny = Math.max(-0.5, Math.min(0.5, (event.beta - 42) / 50));
      rawX.set(nx);
      rawY.set(ny);
    };
    window.addEventListener("deviceorientation", onOrient, { passive: true });
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [prefersReducedMotion, rawX, rawY]);

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
    rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
  }

  function handlePointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  async function savePassImage() {
    if (savingImg) return;
    audioController.playPop();
    setSavingImg(true);
    setSavedNotice("");
    try {
      const blob = await renderPassToBlob(props);
      if (!blob) throw new Error("Unable to generate image");
      const fileName = `yishen-keepsake-pass-${guestName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "guest"}.png`;
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${eventConfig.celebrant.fullName} — Keepsake Pass`,
        });
        setSavedNotice("Pass shared!");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1200);
        setSavedNotice("Saved to your device!");
      }
    } catch {
      setSavedNotice("Tap again to download pass.");
    } finally {
      setSavingImg(false);
    }
  }

  const shortEventDateTime = formatShortEventDateTime(settings).combined;
  const totalGuests = adults + childrenCount;

  return (
    <div className="space-y-4">
      {/* 3D Interactive Gold-Foil Keepsake Ticket */}
      <div style={{ perspective: 1000 }} className="w-full max-w-[340px] mx-auto">
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            prefersReducedMotion
              ? undefined
              : { rotateX, rotateY, transformStyle: "preserve-3d" }
          }
          className="relative rounded-[1.75rem] overflow-hidden border border-[#DEC18F] bg-gradient-to-br from-[#FFFDF9] via-[#FFF6E9] to-[#FCEEF3] shadow-[0_22px_48px_-16px_rgba(122,68,46,0.34)] select-none touch-none"
        >
          {/* Dynamic Holographic Rose-Gold Foil Shimmer Overlay */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ background: foilGradient }}
              className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay opacity-90"
            />
          )}

          {/* Inner Gold Filigree Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[1.25rem] border border-[#DEC18F]/70 z-10"
          />

          {/* Scalloped Ticket Notches */}
          <span
            aria-hidden="true"
            className="absolute -left-3 top-[60%] w-6 h-6 rounded-full bg-white border border-[#DEC18F] z-20"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 top-[60%] w-6 h-6 rounded-full bg-white border border-[#DEC18F] z-20"
          />

          <div className="relative z-10 px-6 pt-6 pb-5 text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#9E3359]">
              Keepsake Pass · 1st Birthday &amp; Christening
            </p>

            {/* Parallax Portrait Medallion */}
            <motion.div
              style={prefersReducedMotion ? undefined : { x: portraitX, y: portraitY }}
              className="mt-4 mx-auto w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#D8B884] via-[#FBE07B] to-[#F48FB1] shadow-md"
            >
              <img
                src="/images/yishen-portrait.jpg"
                alt={eventConfig.celebrant.fullName}
                className="w-full h-full rounded-full object-cover object-[center_20%] border-2 border-white"
              />
            </motion.div>

            <h3 className="mt-3 font-editorial text-xl font-semibold text-[#2B1F1A] leading-tight">
              Yishen Konstantina
              <span className="block text-sm font-medium text-[#9E3359]">De Dios</span>
            </h3>

            {/* Perforated Tear Line */}
            <div className="my-4 border-t border-dashed border-[#D9C5AB]" />

            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#8A7366]">
              {attending ? "Reserved For" : "With Warm Regards"}
            </p>
            <p className="mt-1 font-editorial text-xl font-semibold text-[#2B1F1A] truncate">
              {guestName}
            </p>

            <p className="mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FADCE6]/80 text-[11px] font-extrabold text-[#9E3359]">
              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
              <span>
                {attending
                  ? `${totalGuests} ${totalGuests === 1 ? "Guest" : "Guests"} Confirmed`
                  : "Reply Recorded"}
              </span>
            </p>

            <div className="mt-4 pt-3 border-t border-[#EFE4D4] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#6B564B]">
              <span>{shortEventDateTime}</span>
              <span>{settings.venueName}</span>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="text-[11px] font-bold text-[#8A7366] text-center">
        Tilt your phone or drag across the pass to see the foil shimmer
      </p>

      {/* 1-Tap Save Pass as PNG / Share */}
      <button
        type="button"
        onClick={savePassImage}
        disabled={savingImg}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#2B1F1A] hover:bg-[#433129] text-[#FFFBF4] font-extrabold text-sm shadow-md active:scale-[0.98] disabled:opacity-60 transition-[background-color,transform]"
      >
        {typeof navigator !== "undefined" && "share" in navigator ? (
          <Share2 className="w-4 h-4 text-[#FBE07B]" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4 text-[#FBE07B]" aria-hidden="true" />
        )}
        <span>{savingImg ? "Preparing Keepsake Pass..." : "Save Keepsake Pass"}</span>
      </button>

      {savedNotice && (
        <p className="text-xs font-extrabold text-[#2F5A35] text-center" role="status">
          {savedNotice}
        </p>
      )}
    </div>
  );
}
