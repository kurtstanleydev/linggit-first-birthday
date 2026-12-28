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
    <section className="space-y-4" aria-label="Party overview">
      {/* Compact Action Strip */}
      <motion.div
        initial={instant ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: d, ease: EASE_EDITORIAL }}
        className="flex flex-wrap items-center justify-end gap-2"
      >
        <button
          type="button"
          onClick={() => onSelectView("guests")}
          className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 rounded-lg bg-[#9E3359] hover:bg-[#862849] active:scale-[0.985] text-[#FFFBF4] text-xs font-bold transition-all"
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          Guest replies
        </button>
        <button
          type="button"
          onClick={onCopyGuestLink}
          className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-[#FFFDF9] hover:bg-[#F7EFE1] active:scale-[0.985] border border-[#E2D3BC] text-[#2C221E] text-xs font-bold transition-all"
        >
          {linkState.kind === "copied" ? (
            <Check className="w-3.5 h-3.5 text-[#2A5C3D]" aria-hidden="true" />
          ) : (
            <Clipboard className="w-3.5 h-3.5 text-[#9E3359]" aria-hidden="true" />
          )}
          {linkState.kind === "copied" ? "Copied" : "Copy RSVP link"}
        </button>
      </motion.div>

      {linkState.kind === "copied" && (
        <p role="status" className="sr-only">
          {linkState.text}
        </p>
      )}

      {linkState.kind === "fallback" && (
        <div
          role="status"
          className="rounded-xl border border-[#D8BE8B] bg-[#FFF8EA] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <code className="text-xs font-semibold text-[#2C221E] select-all break-all">
            {linkState.text}
          </code>
          <button
            type="button"
            onClick={onDismissLinkFallback}
            className="text-xs font-bold text-[#9E3359] hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3 Compact KPI Cards */}
      <div className="grid grid-cols-3 gap-3" aria-label="RSVP totals">
        <motion.div
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: d + 0.06, ease: EASE_EDITORIAL }}
          className="rounded-xl border border-[#E6D7C3] bg-[#FFFDF9] p-3.5 sm:p-4 flex flex-col justify-between"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D6A5E]">
            Expected
          </span>
          <strong className="font-editorial text-2xl sm:text-3xl font-semibold text-[#9E3359] mt-1.5 leading-none tabular-nums">
            {entries ? totals.adults + totals.children : "—"}
          </strong>
          <small className="text-[11px] font-medium text-[#6B5A50] mt-1.5 truncate">
            {entries ? formatHeadcount(totals.adults, totals.children) : "Unavailable"}
          </small>
        </motion.div>

        <motion.div
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: d + 0.12, ease: EASE_EDITORIAL }}
          className="rounded-xl border border-[#E6D7C3] bg-[#FFFDF9] p-3.5 sm:p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D6A5E]">
              Attending
            </span>
            {totalReplies > 0 && (
              <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded-full bg-[#E6F1E0] text-[#2A5C3D] text-[10px] font-bold tabular-nums">
                {attendancePct}%
              </span>
            )}
          </div>
          <strong className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A5C3D] mt-1.5 leading-none tabular-nums">
            {entries ? totals.attending : "—"}
          </strong>
          <div className="mt-2 h-1 w-full rounded-full bg-[#EFE5D6] overflow-hidden">
            <motion.div
              initial={instant ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.75, delay: d + 0.25, ease: EASE_EDITORIAL }}
              className="h-full origin-left rounded-full bg-[#4E8550]"
              style={{ width: `${attendancePct}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: d + 0.18, ease: EASE_EDITORIAL }}
          className="rounded-xl border border-[#E6D7C3] bg-[#FFFDF9] p-3.5 sm:p-4 flex flex-col justify-between"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D6A5E]">
            Declined
          </span>
          <strong className="font-editorial text-2xl sm:text-3xl font-semibold text-[#5C4B42] mt-1.5 leading-none tabular-nums">
            {entries ? totals.declined : "—"}
          </strong>
          <small className="text-[11px] font-medium text-[#6B5A50] mt-1.5 truncate">
            {entries ? `${totalReplies} ${totalReplies === 1 ? "reply" : "replies"}` : "Syncing"}
          </small>
        </motion.div>
      </div>

      {entriesError && (
        <p
          role="alert"
          className="rounded-xl bg-[#9E3359]/[0.08] border border-[#9E3359]/25 px-3.5 py-2.5 text-xs font-semibold text-[#9E3359]"
        >
          {entriesError}
        </p>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(270px,1fr)] gap-4 items-start">
        {/* Recent Replies Card */}
        <motion.section
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: d + 0.22, ease: EASE_EDITORIAL }}
          className="rounded-xl border border-[#E6D7C3] bg-[#FFFDF9] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#EFE5D6]">
            <h3 className="font-editorial text-sm font-semibold text-[#2C221E] tracking-tight">
              Recent replies
            </h3>
            <button
              type="button"
              onClick={() => onSelectView("guests")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9E3359] hover:text-[#7D2444] transition-colors"
            >
              All
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          {entries?.length ? (
            <ul className="divide-y divide-[#EFE5D6]">
              {entries.slice(0, 6).map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView("guests");
                      onSelectReply(entry);
                    }}
                    className="group w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF4E8]/80 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#F8EAEF] border border-[#ECCAD6] text-[#9E3359] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {guestInitials(entry.name)}
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-xs font-bold text-[#2C221E] truncate group-hover:text-[#9E3359] transition-colors">
                          {entry.name}
                        </strong>
                        <small className="block text-[11px] font-medium text-[#7D6A5E] truncate">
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
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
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
            <div className="py-10 px-5 text-center space-y-1.5">
              <h4 className="font-editorial text-sm font-semibold text-[#2C221E]">
                {entries === null ? "Replies unavailable" : "No RSVPs yet"}
              </h4>
              <p className="text-xs font-medium text-[#7D6A5E]">
                {entries === null ? "Open Guest replies to retry." : "Responses will appear here."}
              </p>
            </div>
          )}
        </motion.section>

        {/* Compact Keepsake Snapshot Card */}
        <motion.section
          aria-labelledby="event-summary-title"
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: d + 0.28, ease: EASE_EDITORIAL }}
          className="rounded-xl border border-[#D8BE8B]/50 bg-[#1B1210] text-[#FFFBF4] overflow-hidden"
        >
          <div className="relative h-36 overflow-hidden">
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
                  "linear-gradient(180deg, rgba(27,18,16,0.12) 0%, rgba(27,18,16,0.08) 45%, #1B1210 100%)",
              }}
            />
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#1B1210]/75 backdrop-blur-md text-[10px] font-bold text-[#F6E8CC] border border-[#D8BE8B]/35">
              {publishedAt ? `Published ${manilaTimestamp(publishedAt)}` : "Live"}
            </span>
          </div>

          <div className="p-4 pt-1.5 space-y-3">
            <h3
              id="event-summary-title"
              className="font-editorial text-lg font-medium text-[#FFFBF4] tracking-tight"
            >
              {saved.nickname}’s 1st Birthday
            </h3>

            <div className="space-y-1.5 text-xs font-medium text-[#E5D7C4]">
              <p className="flex items-start gap-2">
                <CalendarDays className="w-3.5 h-3.5 text-[#D8BE8B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{eventDateFormat.format(new Date(`${saved.date}T12:00:00+08:00`))}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#D8BE8B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{saved.venueName}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-[#D8BE8B]/20 flex items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectView("invitation")}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F6E8CC] hover:text-white transition-colors"
              >
                <Pencil className="w-3 h-3 text-[#D8BE8B]" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onSelectView("media")}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#D8BE8B] hover:text-[#F6E8CC] transition-colors"
              >
                <ImageIcon className="w-3 h-3" aria-hidden="true" />
                Media
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </section>
  );
}
