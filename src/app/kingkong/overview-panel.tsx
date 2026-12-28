"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clipboard,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Users,
} from "lucide-react";
import { invitationMediaUrl, type InvitationSettings } from "@/lib/invitation-settings";
import type { RsvpEntry } from "@/lib/rsvp";
import { formatHeadcount, guestTotals, manilaTimestamp } from "./rsvp-board";

type OverviewView = "overview" | "guests" | "invitation" | "media";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

const eventDateFormat = new Intl.DateTimeFormat("en-PH", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Manila",
});

function guestInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export type CopyLinkState = { kind: "idle" | "copied" | "fallback"; text: string };

export function OverviewPanel({
  saved,
  publishedAt,
  entries,
  entriesError,
  linkState,
  entranceDelay = 0,
  onSelectView,
  onSelectReply,
  onCopyGuestLink,
  onDismissLinkFallback,
}: {
  saved: InvitationSettings;
  publishedAt: string | null;
  entries: RsvpEntry[] | null;
  entriesError: string;
  linkState: CopyLinkState;
  entranceDelay?: number;
  onSelectView: (view: OverviewView) => void;
  onSelectReply: (entry: RsvpEntry) => void;
  onCopyGuestLink: () => void;
  onDismissLinkFallback: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const instant = Boolean(prefersReducedMotion);
  const d = instant ? 0 : entranceDelay;

  const totals = guestTotals(entries ?? []);
  const totalReplies = totals.attending + totals.declined;
  const attendancePct = totalReplies > 0 ? Math.round((totals.attending / totalReplies) * 100) : 0;
  const portraitSrc = invitationMediaUrl(saved.media.portrait) || "/images/yishen-portrait.jpg";

  return (
    <section className="space-y-6 sm:space-y-7" aria-labelledby="overview-title">
      {/* Header Row */}
      <motion.div
        initial={instant ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: d, ease: EASE_EDITORIAL }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-[#9E3359]">
            Celebration Hub
          </span>
          <h2
            id="overview-title"
            className="font-editorial text-3xl sm:text-[34px] font-semibold text-[#2C221E] leading-[1.12] tracking-tight mt-1"
          >
            Party Overview
          </h2>
          <p className="text-sm font-medium text-[#6B5A50] mt-1.5">
            Live attendance headcount and quick access to the keepsake invitation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectView("guests")}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 rounded-xl bg-[#9E3359] hover:bg-[#862849] active:scale-[0.985] text-[#FFFBF4] text-xs font-bold tracking-wide shadow-[0_12px_24px_-12px_rgba(158,51,89,0.55)] transition-all"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            View guest replies
          </button>
          <button
            type="button"
            onClick={onCopyGuestLink}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#FFFDF9] hover:bg-[#F7EFE1] active:scale-[0.985] border border-[#E2D3BC] text-[#2C221E] text-xs font-bold tracking-wide transition-all"
          >
            {linkState.kind === "copied" ? (
              <Check className="w-4 h-4 text-[#2A5C3D]" aria-hidden="true" />
            ) : (
              <Clipboard className="w-4 h-4 text-[#9E3359]" aria-hidden="true" />
            )}
            {linkState.kind === "copied" ? "RSVP link copied" : "Copy RSVP link"}
          </button>
        </div>
      </motion.div>

      {linkState.kind === "copied" && (
        <p role="status" className="sr-only">
          {linkState.text}
        </p>
      )}

      {linkState.kind === "fallback" && (
        <div
          role="status"
          className="rounded-2xl border border-[#D8BE8B] bg-[#FFF8EA] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#70451E]">
              Copy RSVP link manually
            </span>
            <code className="block text-xs font-semibold text-[#2C221E] select-all break-all">
              {linkState.text}
            </code>
          </div>
          <button
            type="button"
            onClick={onDismissLinkFallback}
            className="text-xs font-bold text-[#9E3359] hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3 Editorial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="RSVP totals">
        <motion.div
          initial={instant ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: d + 0.08, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(44,34,30,0.18)] flex flex-col justify-between"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7D6A5E]">
            Expected Guests
          </span>
          <strong className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#9E3359] mt-3 leading-none tabular-nums">
            {entries ? totals.adults + totals.children : "—"}
          </strong>
          <small className="text-xs font-semibold text-[#6B5A50] mt-3">
            {entries ? formatHeadcount(totals.adults, totals.children) : "Guest list unavailable"}
          </small>
        </motion.div>

        <motion.div
          initial={instant ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: d + 0.16, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(44,34,30,0.18)] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7D6A5E]">
              Attending Replies
            </span>
            {totalReplies > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E6F1E0] text-[#2A5C3D] text-[11px] font-bold tabular-nums">
                {attendancePct}% yes
              </span>
            )}
          </div>
          <strong className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#2A5C3D] mt-3 leading-none tabular-nums">
            {entries ? totals.attending : "—"}
          </strong>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-[#EFE5D6] overflow-hidden">
            <motion.div
              initial={instant ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, delay: d + 0.34, ease: EASE_EDITORIAL }}
              className="h-full origin-left rounded-full bg-[#4E8550]"
              style={{ width: `${attendancePct}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={instant ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: d + 0.24, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(44,34,30,0.18)] flex flex-col justify-between"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7D6A5E]">
            Declined Replies
          </span>
          <strong className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#5C4B42] mt-3 leading-none tabular-nums">
            {entries ? totals.declined : "—"}
          </strong>
          <small className="text-xs font-semibold text-[#6B5A50] mt-3">
            {entries
              ? `${totalReplies} total ${totalReplies === 1 ? "reply" : "replies"}`
              : "Waiting for sync"}
          </small>
        </motion.div>
      </div>

      {entriesError && (
        <p
          role="alert"
          className="rounded-xl bg-[#9E3359]/[0.08] border border-[#9E3359]/25 px-4 py-3 text-xs font-semibold text-[#9E3359]"
        >
          {entriesError}
        </p>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.42fr)_minmax(300px,1fr)] gap-5 items-start">
        {/* Recent Replies Card */}
        <motion.section
          initial={instant ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: d + 0.3, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] shadow-[0_16px_40px_-28px_rgba(44,34,30,0.18)] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#EFE5D6]">
            <div>
              <h3 className="font-editorial text-lg font-semibold text-[#2C221E] tracking-tight">
                Recent Replies
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectView("guests")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#9E3359] hover:text-[#7D2444] transition-colors"
            >
              See all
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {entries?.length ? (
            <ul className="divide-y divide-[#EFE5D6]">
              {entries.slice(0, 5).map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView("guests");
                      onSelectReply(entry);
                    }}
                    className="group w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FAF4E8]/80 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-[#F8EAEF] border border-[#ECCAD6] text-[#9E3359] text-xs font-bold flex items-center justify-center shrink-0">
                        {guestInitials(entry.name)}
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-sm font-bold text-[#2C221E] truncate group-hover:text-[#9E3359] transition-colors">
                          {entry.name}
                        </strong>
                        <small className="block text-xs font-medium text-[#7D6A5E] mt-0.5 truncate">
                          {manilaTimestamp(entry.updatedAt)}
                          {entry.attending
                            ? ` · ${entry.adults + entry.children} ${
                                entry.adults + entry.children === 1 ? "guest" : "guests"
                              }`
                            : ""}
                        </small>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        entry.attending
                          ? "bg-[#E6F1E0] text-[#2A5C3D]"
                          : "bg-[#F8EAEF] text-[#9E3359]"
                      }`}
                    >
                      {entry.attending ? "Attending" : "Declined"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-12 px-6 text-center space-y-2">
              <span className="inline-flex w-11 h-11 rounded-full bg-[#F8EAEF] border border-[#ECCAD6] text-[#9E3359] items-center justify-center mx-auto">
                <Users className="w-5 h-5" aria-hidden="true" />
              </span>
              <h4 className="font-editorial text-base font-semibold text-[#2C221E]">
                {entries === null ? "Replies could not load" : "No RSVPs yet"}
              </h4>
              <p className="text-xs font-medium text-[#7D6A5E]">
                {entries === null
                  ? "Open Guest replies to retry."
                  : "Guest names and responses will appear here as replies arrive."}
              </p>
            </div>
          )}
        </motion.section>

        {/* Live Keepsake Snapshot Card */}
        <motion.section
          aria-labelledby="event-summary-title"
          initial={instant ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: d + 0.38, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-[#D8BE8B]/50 bg-[#1B1210] text-[#FFFBF4] shadow-[0_24px_54px_-24px_rgba(27,18,16,0.55)] overflow-hidden"
        >
          <div className="relative h-44 overflow-hidden">
            <img
              src={portraitSrc}
              alt="Yishen Konstantina De Dios"
              className="w-full h-full object-cover object-[center_20%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(27,18,16,0.18) 0%, rgba(27,18,16,0.1) 45%, #1B1210 100%)",
              }}
            />
            {!instant && (
              <motion.div
                aria-hidden="true"
                initial={{ x: "-130%", opacity: 0 }}
                animate={{ x: "160%", opacity: [0, 0.45, 0] }}
                transition={{ duration: 1.05, delay: d + 0.65, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-y-0 -inset-x-1/2 w-[50%] skew-x-[-22deg] pointer-events-none"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(246,232,204,0.38) 50%, transparent 100%)",
                }}
              />
            )}
            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#1B1210]/75 backdrop-blur-md text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E8CC] border border-[#D8BE8B]/35">
              {publishedAt ? `Published ${manilaTimestamp(publishedAt)}` : "Invitation live"}
            </span>
          </div>

          <div className="p-5 sm:p-6 pt-2 space-y-4">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#D8BE8B]">
                Live Invitation
              </span>
              <h3
                id="event-summary-title"
                className="font-editorial text-xl font-medium text-[#FFFBF4] mt-1 tracking-tight"
              >
                {saved.nickname}’s 1st Birthday
              </h3>
            </div>

            <div className="space-y-2 text-xs font-medium text-[#E5D7C4]">
              <p className="flex items-start gap-2.5">
                <CalendarDays className="w-4 h-4 text-[#D8BE8B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{eventDateFormat.format(new Date(`${saved.date}T12:00:00+08:00`))}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D8BE8B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{saved.venueName}</span>
              </p>
            </div>

            <div className="pt-4 border-t border-[#D8BE8B]/20 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectView("invitation")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6E8CC] hover:text-white transition-colors"
              >
                <Pencil className="w-3.5 h-3.5 text-[#D8BE8B]" aria-hidden="true" />
                Edit invitation
              </button>
              <button
                type="button"
                onClick={() => onSelectView("media")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D8BE8B] hover:text-[#F6E8CC] transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Manage media
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </section>
  );
}
