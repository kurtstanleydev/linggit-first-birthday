"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
} from "lucide-react";
import { eventConfig } from "@/config/event-config";
import type { formatInvitation, InvitationSettings } from "@/lib/invitation-settings";
import { audioController } from "@/lib/audio";

interface RsvpSceneProps {
  settings: InvitationSettings;
  dates: ReturnType<typeof formatInvitation>;
  onReplayEnvelope?: () => void;
}

type RsvpReceipt = { id: string; editKey: string };
const receiptUuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

async function rsvpStorageKey(name: string) {
  const normalized = name.toLowerCase().replace(/\s+/g, " ");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  const nameKey = Array.from(new Uint8Array(digest).slice(0, 12), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
  return `linggit-rsvp-receipt:${nameKey}`;
}

function readReceipt(key: string): RsvpReceipt | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      typeof value?.id === "string" &&
      typeof value?.editKey === "string" &&
      receiptUuid.test(value.id) &&
      receiptUuid.test(value.editKey)
    ) {
      return { id: value.id, editKey: value.editKey };
    }
  } catch {
    return undefined;
  }
}

function GuestStepper({
  label,
  name,
  initial,
  disabled,
  invalid,
  onAdjust,
}: {
  label: "Adults" | "Children";
  name: "adults" | "kids";
  initial: number;
  disabled: boolean;
  invalid: boolean;
  onAdjust: () => void;
}) {
  const [value, setValue] = useState(String(initial));
  const count = Number(value) || 0;

  function step(delta: number) {
    audioController.playPop();
    setValue(String(Math.max(0, Math.min(100, Math.trunc(count) + delta))));
    onAdjust();
  }

  return (
    <div
      className={`rounded-2xl bg-[#FAF4E8]/75 border px-3 py-2.5 flex flex-col gap-2 ${
        invalid ? "border-[#C94B77]" : "border-[#EADCC8]"
      }`}
    >
      <label
        htmlFor={`guest-${name}`}
        className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8A7366] text-center"
      >
        {label}
      </label>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label={`Remove one ${name === "adults" ? "adult" : "child"}`}
          disabled={disabled || count <= 0}
          onClick={() => step(-1)}
          className="w-9 h-9 rounded-full bg-white border border-[#E6D7C3] hover:border-[#C94B77] text-[#9E3359] flex items-center justify-center disabled:opacity-35 active:scale-95 transition-[border-color,transform]"
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          id={`guest-${name}`}
          name={name}
          type="number"
          inputMode="numeric"
          min={0}
          max={100}
          value={value}
          disabled={disabled}
          required
          onChange={(e) => {
            setValue(e.target.value);
            onAdjust();
          }}
          className="w-10 text-center font-editorial text-xl font-semibold text-[#2B1F1A] bg-transparent focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`Add one ${name === "adults" ? "adult" : "child"}`}
          disabled={disabled || count >= 100}
          onClick={() => step(1)}
          className="w-9 h-9 rounded-full bg-white border border-[#E6D7C3] hover:border-[#C94B77] text-[#9E3359] flex items-center justify-center disabled:opacity-35 active:scale-95 transition-[border-color,transform]"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function RsvpScene({ settings, dates }: RsvpSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [attending, setAttending] = useState(true);
  const [reply, setReply] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [guestCountError, setGuestCountError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const guestNameRef = useRef<HTMLInputElement>(null);
  const replyHeadingRef = useRef<HTMLHeadingElement>(null);
  const receipt = useRef<RsvpReceipt>();
  const receiptSlot = useRef<string>();
  const sending = useRef(false);

  useEffect(() => {
    if (reply) replyHeadingRef.current?.focus();
  }, [reply]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;

    const message = String(form.get("message") ?? "").trim();
    const adults = attending ? Number(form.get("adults")) : 0;
    const children = attending ? Number(form.get("kids")) : 0;

    if (attending && adults + children < 1) {
      setGuestCountError(true);
      e.currentTarget.querySelector<HTMLInputElement>('[name="adults"]')?.focus();
      return;
    }

    const lines = [
      `Hi! Here’s my RSVP for ${eventConfig.celebrant.fullName}’s ${eventConfig.celebrant.occasion}.`,
      `Name: ${name}`,
      `Attending: ${attending ? "Yes" : "No"}`,
    ];
    if (attending) {
      lines.push(
        `Guests: ${adults} ${adults === 1 ? "adult" : "adults"}, ${children} ${children === 1 ? "child" : "children"}`
      );
    }
    if (message) lines.push(`Note: ${message}`);

    sending.current = true;
    setSaving(true);
    setSubmitError("");

    try {
      const storageKey = await rsvpStorageKey(name).catch(() => undefined);
      if (!receipt.current) {
        receipt.current =
          (storageKey ? readReceipt(storageKey) : undefined) ?? {
            id: crypto.randomUUID(),
            editKey: crypto.randomUUID(),
          };
        receiptSlot.current = storageKey;
        if (storageKey) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(receipt.current));
          } catch {
            // Keep in memory
          }
        }
      }

      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...receipt.current,
          fields: { name, attending, adults, children, message },
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Your RSVP could not be saved. Try again.");
      }

      if (storageKey && storageKey !== receiptSlot.current) {
        try {
          const existing = readReceipt(storageKey);
          if (!existing || existing.id === receipt.current.id) {
            localStorage.setItem(storageKey, JSON.stringify(receipt.current));
            const previous = receiptSlot.current;
            if (previous && readReceipt(previous)?.id === receipt.current.id) {
              localStorage.removeItem(previous);
            }
            receiptSlot.current = storageKey;
          }
        } catch {
          // Server already saved
        }
      }

      audioController.playSparkle();
      if (!prefersReducedMotion) {
        void import("canvas-confetti")
          .then(({ default: confetti }) => {
            confetti({
              particleCount: 60,
              spread: 70,
              origin: { y: 0.65 },
              colors: ["#C94B77", "#FBE07B", "#6BAED6", "#FFFBF4"],
              disableForReducedMotion: true,
            });
          })
          .catch(() => {});
      }

      setReply(lines.join("\n"));
      setCopyStatus("");
    } catch (cause) {
      setSubmitError(
        cause instanceof TypeError
          ? "Check your connection, then try sending your RSVP again."
          : cause instanceof Error
            ? cause.message
            : "Your RSVP could not be saved. Try again."
      );
    } finally {
      sending.current = false;
      setSaving(false);
    }
  }

  async function copyReply() {
    audioController.playPop();
    try {
      await navigator.clipboard.writeText(reply);
      setCopyStatus("Reply copied.");
    } catch {
      setCopyStatus("Select and copy the reply above.");
    }
  }

  return (
    <div className="rounded-[1.75rem] bg-white border border-[#E6D7C3] shadow-[0_12px_32px_-16px_rgba(43,31,26,0.16)] p-5 sm:p-7">
      {/* Editorial Stationery Header */}
      <div className="text-center pb-5 border-b border-[#F1E6D6]">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#9E3359]">
          {dates.displayDeadline ? `RSVP by ${dates.displayDeadline}` : "RSVP"}
        </p>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2B1F1A] mt-1">
          Will You Join Us?
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm font-semibold text-[#6B564B] max-w-sm mx-auto leading-relaxed">
          Kindly let <span className="text-[#2B1F1A] font-bold">{eventConfig.rsvp.hostsLabel}</span> know so we can save your seats.
        </p>
      </div>

      <form
        method="post"
        onSubmit={handleSubmit}
        onChange={() => setGuestCountError(false)}
        hidden={Boolean(reply)}
        aria-busy={saving}
        className="pt-5"
      >
        <fieldset disabled={saving} className="space-y-4 border-0 p-0 m-0">
          <div>
            <label
              htmlFor="guest-name"
              className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8A7366] mb-1.5"
            >
              Guest or Family Name
            </label>
            <input
              ref={guestNameRef}
              id="guest-name"
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              maxLength={100}
              placeholder="e.g. Ninang Sarah & Family"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FAF4E8]/65 border border-[#E6D7C3] text-sm sm:text-base font-semibold text-[#2B1F1A] placeholder:text-[#8A7366]/60 focus:bg-white focus:outline-none focus:border-[#C94B77] transition-colors"
            />
          </div>

          <fieldset className="border-0 p-0 m-0">
            <legend className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8A7366] mb-1.5">
              Attendance
            </legend>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FAF4E8] border border-[#EADCC8]">
              <button
                type="button"
                aria-pressed={attending}
                onClick={() => {
                  audioController.playPop();
                  setAttending(true);
                }}
                className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all active:scale-[0.98] ${
                  attending
                    ? "bg-[#C94B77] text-[#FFFBF4] shadow-xs"
                    : "text-[#6B564B] hover:text-[#2B1F1A]"
                }`}
              >
                Joyfully Attending
              </button>
              <button
                type="button"
                aria-pressed={!attending}
                onClick={() => {
                  audioController.playPop();
                  setAttending(false);
                }}
                className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all active:scale-[0.98] ${
                  !attending
                    ? "bg-[#2B1F1A] text-[#FFFBF4] shadow-xs"
                    : "text-[#6B564B] hover:text-[#2B1F1A]"
                }`}
              >
                Unable to Attend
              </button>
            </div>
          </fieldset>

          <div className="grid grid-cols-2 gap-3" hidden={!attending}>
            <GuestStepper
              label="Adults"
              name="adults"
              initial={2}
              disabled={!attending}
              invalid={guestCountError}
              onAdjust={() => setGuestCountError(false)}
            />
            <GuestStepper
              label="Children"
              name="kids"
              initial={0}
              disabled={!attending}
              invalid={guestCountError}
              onAdjust={() => setGuestCountError(false)}
            />
          </div>

          {guestCountError && (
            <p className="text-xs font-extrabold text-[#9E3359]" role="alert">
              Please include at least one adult or child who will attend.
            </p>
          )}

          <div>
            <label
              htmlFor="guest-message"
              className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8A7366] mb-1.5"
            >
              Message for {settings.nickname} <span className="normal-case font-semibold">(optional)</span>
            </label>
            <textarea
              id="guest-message"
              name="message"
              rows={3}
              maxLength={500}
              placeholder={`Write a birthday & christening wish for ${settings.nickname}...`}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF4E8]/65 border border-[#E6D7C3] text-sm sm:text-base font-semibold text-[#2B1F1A] placeholder:text-[#8A7366]/60 focus:bg-white focus:outline-none focus:border-[#C94B77] resize-y transition-colors"
            />
          </div>

          {submitError && (
            <p className="text-xs font-extrabold text-[#9E3359]" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full bg-[#C94B77] hover:bg-[#9E3359] text-[#FFFBF4] font-extrabold text-sm sm:text-base shadow-[0_10px_22px_-8px_rgba(158,51,89,0.5)] active:scale-[0.98] disabled:opacity-65 transition-[background-color,transform]"
          >
            <span>{saving ? "Saving your RSVP..." : "Confirm Attendance"}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </fieldset>
      </form>

      {reply && (
        <div className="pt-5 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-[#E4EFDC] text-[#2F5A35] flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 ref={replyHeadingRef} tabIndex={-1} className="font-editorial text-2xl font-semibold text-[#2B1F1A]">
              Thank You!
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#6B564B] mt-1">
              Your RSVP has been saved for {eventConfig.rsvp.hostsLabel}.
            </p>
          </div>

          <pre className="p-4 rounded-2xl bg-[#FAF4E8] border border-[#EADCC8] text-xs sm:text-sm font-semibold text-[#2B1F1A] whitespace-pre-wrap break-words font-sans text-left">
            {reply}
          </pre>

          {settings.whatsapp && (
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/^\+/, "")}?text=${encodeURIComponent(reply)}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#2F7D4C] hover:bg-[#25653D] text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition-[background-color,transform]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Share copy on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          )}

          <div className="flex items-center justify-center gap-5 pt-1 text-xs font-extrabold text-[#9E3359]">
            <button type="button" onClick={copyReply} className="inline-flex items-center gap-1.5 hover:underline">
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy reply</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReply("");
                window.requestAnimationFrame(() => guestNameRef.current?.focus());
              }}
              className="hover:underline"
            >
              Edit reply
            </button>
            {copyStatus && (
              <span className="text-[#6B564B] font-semibold" role="status">
                {copyStatus}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
