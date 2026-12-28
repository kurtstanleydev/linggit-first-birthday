"use client";

import { useState } from "react";
import { CalendarDays, Eye, MailCheck, MapPin, Navigation, Palette } from "lucide-react";
import { invitationMediaUrl, type InvitationSettings } from "@/lib/invitation-settings";

export const invitationSections = [
  { id: "details", label: "Cover & details", keys: ["nickname", "date", "start", "end", "timeNote", "coverIntro", "welcomeMessage"] },
  { id: "location", label: "Venue", keys: ["venueName", "hall", "address", "landmarks", "mapsUrl", "wazeUrl"] },
  { id: "outfits", label: "Attire", keys: ["dressHeading", "dressIntro", "swatches"] },
  { id: "schedule", label: "Program", keys: ["program"] },
  { id: "contact", label: "RSVP", keys: ["deadline", "whatsapp"] },
] as const;

export type InvitationSection = (typeof invitationSections)[number]["id"];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "full",
  timeZone: "Asia/Manila",
});

function dateLabel(date: string) {
  const value = new Date(`${date}T12:00:00+08:00`);
  return Number.isNaN(value.valueOf()) ? "Choose a date" : dateFormat.format(value);
}

function timeLabel(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return "—";
  const hour = Number(value.slice(0, 2));
  return `${hour % 12 || 12}:${value.slice(3)} ${hour < 12 ? "AM" : "PM"}`;
}

export function InvitationPreview({
  draft,
  section,
  dirty,
}: {
  draft: InvitationSettings;
  section: InvitationSection;
  dirty: boolean;
}) {
  const [detailsView, setDetailsView] = useState<"hero" | "letter">("hero");
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState(0);

  const portrait = invitationMediaUrl(draft.media.portrait) || "/images/yishen-portrait.jpg";
  const activeSwatch = draft.swatches[selectedSwatchIndex] ?? draft.swatches[0] ?? {
    name: "Soft Cream",
    hex: "#FAF3E3",
    tip: "",
  };

  return (
    <aside
      className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] shadow-[0_14px_34px_-24px_rgba(44,34,30,0.16)] overflow-hidden"
      aria-label="Invitation draft preview"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#EFE5D6] bg-[#FFFBF4]">
        <div className="flex items-center gap-2 text-[#9E3359]">
          <Eye className="w-4 h-4" aria-hidden="true" />
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#2C221E]">Live Preview</h3>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            dirty ? "bg-[#FBE8B8] text-[#70451E]" : "bg-[#E6F1E0] text-[#2A5C3D]"
          }`}
        >
          {dirty ? "Unpublished" : "Published"}
        </span>
      </div>

      {/* Editorial Stationery Viewport */}
      <div className="p-3.5">
        <div className="relative rounded-xl border border-[#EFE5D6] overflow-hidden bg-[#FFFBF4] min-h-[340px] flex flex-col justify-between">
          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
            {section === "details" && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-[#FAF4E8] border border-[#E6D7C3] p-0.5 text-[11px] font-bold">
                    {(
                      [
                        { id: "hero", label: "Hero" },
                        { id: "letter", label: "Letter" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDetailsView(tab.id)}
                        className={`px-2.5 py-1 rounded-md transition-colors ${
                          detailsView === tab.id
                            ? "bg-[#9E3359] text-[#FFFBF4]"
                            : "text-[#6B5A50] hover:text-[#2C221E]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A7669]">
                    {draft.media.portrait ? "Custom portrait" : "Default portrait"}
                  </span>
                </div>

                {detailsView === "hero" ? (
                  <div className="space-y-3 my-auto">
                    <div className="relative rounded-xl overflow-hidden border border-[#D8BE8B]/50 bg-[#1B1210] min-h-[210px] flex flex-col justify-end p-4 text-[#FFFBF4]">
                      <img
                        src={portrait}
                        alt={draft.nickname || "Yishen"}
                        className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#1B1210]/90 via-[#1B1210]/30 to-transparent"
                      />
                      <div className="relative z-10 space-y-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8BE8B]">
                          <CalendarDays className="w-3 h-3" aria-hidden="true" />
                          {dateLabel(draft.date)}
                        </span>
                        <h4 className="font-editorial text-2xl font-medium leading-tight">
                          {draft.nickname || "Yishen"} turns one
                        </h4>
                        <p className="text-xs font-medium text-[#E5D7C4] leading-snug line-clamp-2">
                          {draft.coverIntro}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#E6D7C3] text-[11px] font-bold text-[#2C221E]">
                        {timeLabel(draft.start)} – {timeLabel(draft.end)}
                      </span>
                      {draft.timeNote && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#FAF4E8] border border-[#E6D7C3] text-[11px] font-semibold text-[#6B5A50]">
                          {draft.timeNote}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="my-auto rounded-xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 text-center space-y-3">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#9E3359]">
                      Invitation Note
                    </span>
                    <p className="font-editorial text-sm font-medium text-[#2C221E] leading-relaxed">
                      “{draft.welcomeMessage || "Come celebrate with us."}”
                    </p>
                    <div className="pt-2 border-t border-[#EFE5D6] text-[11px] font-semibold text-[#7D6A5E] space-y-0.5">
                      <p className="font-bold text-[#2C221E]">{dateLabel(draft.date)}</p>
                      <p>
                        {timeLabel(draft.start)} – {timeLabel(draft.end)}
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {section === "location" && (
              <div className="space-y-3 my-auto">
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E6D7C3] p-4 space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3359]">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    When &amp; Where
                  </span>
                  <h4 className="font-editorial text-lg font-semibold text-[#2C221E]">
                    {draft.venueName || "Venue name"}
                  </h4>
                  {draft.hall && (
                    <p className="text-xs font-semibold text-[#9E3359]">{draft.hall}</p>
                  )}
                  {draft.address && (
                    <p className="text-xs font-medium text-[#6B5A50] leading-relaxed">{draft.address}</p>
                  )}
                  {draft.landmarks && (
                    <p className="text-[11px] font-medium text-[#7D6A5E] leading-relaxed">
                      {draft.landmarks}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFE5D6]">
                    {draft.mapsUrl && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF4E8] border border-[#E6D7C3] text-[#2C221E] text-[10px] font-bold">
                        <Navigation className="w-2.5 h-2.5 text-[#9E3359]" aria-hidden="true" />
                        Google Maps
                      </span>
                    )}
                    {draft.wazeUrl && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF4E8] border border-[#E6D7C3] text-[#2C221E] text-[10px] font-bold">
                        <Navigation className="w-2.5 h-2.5 text-[#9E3359]" aria-hidden="true" />
                        Waze
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {section === "outfits" && (
              <div className="space-y-3 my-auto">
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E6D7C3] overflow-hidden">
                  <div
                    className="h-20 px-4 py-3 flex flex-col justify-end transition-colors"
                    style={{ backgroundColor: activeSwatch.hex }}
                  >
                    <span className="inline-flex self-start items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFBF4]/90 text-[10px] font-bold uppercase tracking-[0.14em] text-[#2C221E]">
                      <Palette className="w-3 h-3 text-[#9E3359]" aria-hidden="true" />
                      {activeSwatch.name || "Color"} · {activeSwatch.hex}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <h4 className="font-editorial text-base font-semibold text-[#2C221E]">
                      {draft.dressHeading || "Attire Guide"}
                    </h4>
                    <p className="text-xs font-medium text-[#6B5A50] leading-snug">
                      {activeSwatch.tip || draft.dressIntro}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {draft.swatches.map((swatch, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedSwatchIndex(index)}
                      className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left border transition-colors ${
                        index === selectedSwatchIndex
                          ? "bg-white border-[#9E3359]"
                          : "bg-[#FFFDF9] border-[#E6D7C3] hover:bg-white"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-[#2C221E]/15 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="min-w-0">
                        <strong className="block text-[11px] font-bold text-[#2C221E] truncate">
                          {swatch.name || "Color"}
                        </strong>
                        <small className="block text-[10px] font-medium text-[#7D6A5E] uppercase">
                          {swatch.hex}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {section === "schedule" && (
              <div className="space-y-3 my-auto">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3359]">
                    Event Timeline
                  </span>
                  <span className="text-[11px] font-bold text-[#7D6A5E]">
                    {draft.program.length} {draft.program.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {draft.program.length ? (
                  <ol className="rounded-xl bg-[#FFFDF9] border border-[#E6D7C3] divide-y divide-[#EFE5D6] max-h-[240px] overflow-y-auto">
                    {draft.program.map((entry, index) => (
                      <li key={index} className="p-3 flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#F8EAEF] text-[#9E3359] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <time className="text-[10px] font-bold uppercase tracking-wide text-[#9E3359]">
                              {entry.time || "Time"}
                            </time>
                            <strong className="text-xs font-bold text-[#2C221E]">
                              {entry.title || "Activity"}
                            </strong>
                          </div>
                          {entry.description && (
                            <p className="text-[11px] font-medium text-[#7D6A5E] leading-snug mt-0.5">
                              {entry.description}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="rounded-xl bg-[#FFFDF9] border border-[#E6D7C3] p-5 text-center text-xs font-medium text-[#7D6A5E]">
                    No schedule items added yet.
                  </div>
                )}
              </div>
            )}

            {section === "contact" && (
              <div className="space-y-3 my-auto">
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E6D7C3] p-5 space-y-3 text-center">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3359]">
                    <MailCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {draft.deadline ? `RSVP by ${dateLabel(draft.deadline)}` : "1st Birthday & Christening"}
                  </span>
                  <h4 className="font-editorial text-xl font-semibold text-[#2C221E]">
                    Will You Join Us?
                  </h4>
                  <p className="text-xs font-medium text-[#6B5A50] leading-relaxed">
                    {draft.whatsapp
                      ? `WhatsApp confirmation: ${draft.whatsapp}`
                      : "Guests can confirm directly on the invitation and save their 3D Keepsake Pass."}
                  </p>
                  <div className="pt-1">
                    <span className="inline-flex items-center justify-center px-5 py-2 rounded-xl bg-[#9E3359] text-[#FFFBF4] text-xs font-bold">
                      Confirm Attendance
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
