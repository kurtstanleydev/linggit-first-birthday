"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Lock } from "lucide-react";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

async function signInRequest(key: FormDataEntryValue | null) {
  const response = await fetch("/api/kingkong/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The request failed. Try again.");
  }
  return result;
}

function MonogramSeal({ size = "md" }: { size?: "sm" | "md" }) {
  const dims = size === "sm" ? "w-11 h-11 text-xl" : "w-12 h-12 text-2xl";
  return (
    <span
      aria-hidden="true"
      className={`${dims} inline-flex items-center justify-center rounded-full bg-[#FFFBF4] border border-[#D8BE8B] shadow-[0_6px_20px_-8px_rgba(44,34,30,0.22)] relative shrink-0`}
    >
      <span className="absolute inset-[3px] rounded-full border border-[#E7D4AE]/80 pointer-events-none" />
      <span className="font-editorial font-semibold text-[#9E3359] leading-none tracking-tight select-none">
        Y
      </span>
    </span>
  );
}

export function KingkongStatusScreen({ title, description }: { title: string; description: string }) {
  return (
    <main className="min-h-[100svh] bg-[#FFFBF4] text-[#2C221E] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-8 shadow-[0_24px_60px_-28px_rgba(44,34,30,0.16)] text-center space-y-4">
        <div className="flex justify-center">
          <MonogramSeal />
        </div>
        <h1 className="font-editorial text-2xl font-semibold text-[#2C221E] tracking-tight">{title}</h1>
        <p className="text-sm font-medium text-[#6B5A50] leading-relaxed">{description}</p>
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#9E3359] hover:text-[#7D2444] transition-colors pt-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to invitation
        </a>
      </div>
    </main>
  );
}

export function KingkongSignIn() {
  const prefersReducedMotion = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [shakeCount, setShakeCount] = useState(0);
  const [ready, setReady] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => setReady(true), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = new FormData(event.currentTarget).get("key");
    setBusy(true);
    setError("");
    try {
      await signInRequest(key);
      try {
        sessionStorage.setItem("kingkong-just-signed-in", "1");
      } catch {
        // Storage is optional
      }
      setUnlocked(true);
      window.setTimeout(() => {
        location.replace(location.pathname + location.search);
      }, prefersReducedMotion ? 50 : 420);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Try again.");
      setShakeCount((c) => c + 1);
      setBusy(false);
    }
  }

  const instant = Boolean(prefersReducedMotion);

  return (
    <div className="relative min-h-[100svh] bg-[#FFFBF4] text-[#2C221E] overflow-hidden flex flex-col lg:grid lg:grid-cols-12">
      {/* 1.5s Editorial Curtain Intro Overlay */}
      {!instant && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0, transitionEnd: { display: "none" } }}
          transition={{ duration: 0.55, delay: 0.62, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-50 bg-[#1B1210] flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.86, 1, 1.04, 1.12] }}
            transition={{ duration: 0.95, times: [0, 0.35, 0.68, 1], ease: EASE_EDITORIAL }}
            className="flex flex-col items-center gap-3"
          >
            <div className="w-16 h-16 rounded-full border border-[#D8BE8B]/70 flex items-center justify-center">
              <span className="font-editorial text-3xl font-semibold text-[#F6E8CC] leading-none">
                Y
              </span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D8BE8B]/85">
              Host Studio
            </span>
          </motion.div>
        </motion.div>
      )}

      {/* Unlock Dissolve Veil */}
      <AnimatePresence>
        {unlocked && !instant && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-40 bg-[#FFFBF4] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Mobile Top Portrait Banner (< lg) */}
      <motion.header
        initial={instant ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5, ease: EASE_EDITORIAL }}
        className="relative lg:hidden h-[32svh] min-h-[210px] max-h-[280px] w-full overflow-hidden bg-[#1B1210] shrink-0"
      >
        <motion.img
          src="/images/yishen-portrait.jpg"
          alt="Yishen Konstantina De Dios"
          initial={instant ? false : { scale: 1.12, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.55, ease: EASE_EDITORIAL }}
          className="w-full h-full object-cover object-[center_20%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(27,18,16,0.22) 0%, rgba(27,18,16,0.08) 42%, rgba(255,251,244,0.82) 86%, #FFFBF4 100%)",
          }}
        />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBF4]/90 backdrop-blur-md border border-[#E6D7C3] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#2C221E] shadow-sm"
          >
            <ArrowLeft className="w-3 h-3 text-[#9E3359]" aria-hidden="true" />
            Invitation
          </a>
          <span className="rounded-full bg-[#1B1210]/65 backdrop-blur-md border border-[#D8BE8B]/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E8CC]">
            Jan 10, 2027
          </span>
        </div>
      </motion.header>

      {/* Desktop Left: Editorial Portrait Atelier (lg+) */}
      <aside
        aria-label="Yishen keepsake portrait"
        className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative min-h-[100svh] bg-[#1B1210] text-[#FFFBF4] items-center justify-center p-12 xl:p-16 overflow-hidden"
      >
        {/* Subtle warm radial glow behind frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(201,164,101,0.16) 0%, rgba(158,51,89,0.08) 38%, rgba(27,18,16,0.96) 76%)",
          }}
        />

        {/* Outer archival hairline frame */}
        <motion.div
          aria-hidden="true"
          initial={instant ? false : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.0, delay: 0.72, ease: EASE_EDITORIAL }}
          className="absolute inset-6 xl:inset-8 border border-[#D8BE8B]/20 rounded-2xl pointer-events-none"
        />

        <div className="relative z-10 w-full max-w-[440px] flex flex-col items-center">
          {/* Framed 4:5 Portrait */}
          <motion.div
            initial={instant ? false : { opacity: 0, y: 24, clipPath: "inset(8% 0% 8% 0% round 20px)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 20px)" }}
            transition={{ duration: 1.05, delay: 0.62, ease: EASE_EDITORIAL }}
            className="relative w-full aspect-[4/5] max-h-[64svh] rounded-[20px] overflow-hidden border border-[#D8BE8B]/40 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)]"
          >
            <motion.img
              src="/images/yishen-portrait.jpg"
              alt="Yishen Konstantina De Dios"
              initial={instant ? false : { scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.35, delay: 0.62, ease: EASE_EDITORIAL }}
              className="w-full h-full object-cover object-[center_18%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(27,18,16,0.05) 0%, rgba(27,18,16,0) 58%, rgba(27,18,16,0.52) 100%)",
              }}
            />
            {/* Single Diagonal Gold Foil Sheen Sweep */}
            {!instant && (
              <motion.div
                aria-hidden="true"
                initial={{ x: "-130%", opacity: 0 }}
                animate={{ x: "150%", opacity: [0, 0.55, 0] }}
                transition={{ duration: 1.1, delay: 0.95, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-y-0 -inset-x-1/2 w-[55%] skew-x-[-22deg] pointer-events-none"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(246,232,204,0.42) 50%, transparent 100%)",
                }}
              />
            )}
          </motion.div>

          {/* Editorial Colophon */}
          <motion.div
            initial={instant ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05, ease: EASE_EDITORIAL }}
            className="mt-7 text-center space-y-2"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D8BE8B]">
              1st Birthday &amp; Christening
            </p>
            <p className="font-editorial text-2xl font-medium text-[#FFFBF4] tracking-tight">
              Yishen Konstantina De Dios
            </p>
            <div className="flex items-center justify-center gap-3 pt-1 text-[11px] font-medium tracking-[0.14em] text-[#D8BE8B]/75 uppercase">
              <span>January 10, 2027</span>
              <span className="w-1 h-1 rounded-full bg-[#D8BE8B]/50" aria-hidden="true" />
              <span>Parañaque City</span>
            </div>
          </motion.div>
        </div>
      </aside>

      {/* Right / Mobile Main: Stationery Sign-In Desk */}
      <main className="relative flex-1 lg:col-span-6 xl:col-span-5 flex flex-col items-center justify-start lg:justify-center px-6 pb-10 pt-0 lg:p-12 xl:p-16">
        {/* Subtle desktop top-right return link */}
        <motion.div
          initial={instant ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 1.15, ease: EASE_EDITORIAL }}
          className="hidden lg:flex absolute top-8 right-10"
        >
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7D6A5E] hover:text-[#9E3359] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Invitation
          </a>
        </motion.div>

        <div className="w-full max-w-[388px] -mt-6 lg:mt-0">
          {/* Monogram + Heading */}
          <motion.div
            initial={instant ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.78, ease: EASE_EDITORIAL }}
            className="flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            <MonogramSeal />
            <span className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9E3359]">
              Host Access
            </span>
            <h1 className="mt-1.5 font-editorial text-3xl sm:text-[34px] font-semibold text-[#2C221E] leading-[1.12] tracking-tight">
              Party Dashboard
            </h1>
            <p className="mt-2.5 text-sm font-medium text-[#6B5A50] leading-relaxed max-w-[320px] lg:max-w-none">
              Sign in with your host key to manage guest RSVPs and invitation details.
            </p>
          </motion.div>

          {/* Ornamental Hairline */}
          <motion.div
            aria-hidden="true"
            initial={instant ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.94, ease: EASE_EDITORIAL }}
            className="origin-center lg:origin-left my-6 h-px w-full bg-gradient-to-r from-transparent via-[#DFCDAF] to-transparent lg:from-[#DFCDAF] lg:via-[#E8DCC8] lg:to-transparent"
          />

          {/* Sign-In Form */}
          <motion.form
            method="post"
            onSubmit={handleSubmit}
            initial={instant ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 1.02, ease: EASE_EDITORIAL }}
            className="space-y-4"
          >
            <motion.label
              key={shakeCount}
              animate={shakeCount > 0 && !instant ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
              transition={{ duration: 0.36, ease: "easeInOut" }}
              className="block space-y-2"
            >
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C4B42]">
                Access Key
              </span>
              <div className="relative group">
                <Lock
                  className="w-4 h-4 text-[#8A7669] group-focus-within:text-[#9E3359] transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  name="key"
                  type={showKey ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  placeholder="Enter dashboard key"
                  className="w-full min-h-[50px] rounded-xl border border-[#DFCDAF] bg-[#FFFDF9] pl-11 pr-12 py-3 text-base font-semibold text-[#2C221E] placeholder:text-[#9A887C]/70 shadow-[0_2px_10px_-4px_rgba(44,34,30,0.06)] transition-all focus:border-[#9E3359] focus:bg-white focus:ring-4 focus:ring-[#9E3359]/10 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((current) => !current)}
                  aria-label={showKey ? "Hide access key" : "Show access key"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#7D6A5E] hover:bg-[#F6ECDC] hover:text-[#2C221E] transition-colors"
                >
                  {showKey ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </motion.label>

            <AnimatePresence mode="wait">
              {error && (
                <motion.p
                  key="signin-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-xl bg-[#9E3359]/[0.08] border border-[#9E3359]/25 px-3.5 py-2.5 text-xs font-semibold text-[#9E3359]"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={!ready || busy || unlocked}
              className="group w-full min-h-[50px] rounded-xl bg-[#9E3359] hover:bg-[#862849] active:scale-[0.985] text-[#FFFBF4] font-bold text-sm tracking-wide shadow-[0_14px_28px_-12px_rgba(158,51,89,0.55)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {unlocked ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Unlocked</span>
                </>
              ) : busy ? (
                <span>Verifying…</span>
              ) : (
                <>
                  <span>Unlock Dashboard</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </motion.form>

          {/* Subtle Footer Colophon */}
          <motion.p
            initial={instant ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1.25, ease: EASE_EDITORIAL }}
            className="mt-8 text-center lg:text-left text-[11px] font-medium text-[#8C7A6E]"
          >
            Private host workspace · Ria Andrea Bautista &amp; Antonio De Dios
          </motion.p>
        </div>
      </main>
    </div>
  );
}
