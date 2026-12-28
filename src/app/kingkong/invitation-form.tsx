"use client";

import type { ReactNode } from "react";
import { Clock, FileText, ImagePlus, MailCheck, MapPin, Music2, Palette, Plus, Trash2 } from "lucide-react";
import { invitationMediaUrl, type InvitationSettings, type MediaSlot } from "@/lib/invitation-settings";
import { invitationSections, type InvitationSection } from "./invitation-preview";

export type TextKey = Exclude<keyof InvitationSettings, "swatches" | "program" | "media">;

const sectionIcons: Record<InvitationSection, typeof FileText> = {
  details: FileText,
  location: MapPin,
  outfits: Palette,
  schedule: Clock,
  contact: MailCheck,
};

const mediaSlots: { key: MediaSlot; title: string; subtitle: string; hint: string }[] = [
  {
    key: "portrait",
    title: "Birthday portrait",
    subtitle: "Shown in the hero and keepsake pass.",
    hint: "Vertical 4:5 photos work best. Defaults to Yishen’s fairy portrait.",
  },
  {
    key: "cover",
    title: "Envelope backdrop",
    subtitle: "Shown behind the opening envelope cover.",
    hint: "Soft horizontal imagery works best.",
  },
  {
    key: "music",
    title: "Background music",
    subtitle: "Plays after guests open the envelope.",
    hint: "MP3 up to 4 MB. Defaults to the built-in lullaby.",
  },
];

function SectionPanel({
  id,
  title,
  description,
  hidden,
  children,
}: {
  id: string;
  title: string;
  description: string;
  hidden?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      hidden={hidden}
      className={
        hidden
          ? "hidden"
          : "rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(44,34,30,0.16)] space-y-5"
      }
    >
      <div className="border-b border-[#EFE5D6] pb-3.5">
        <h3 className="font-editorial text-xl font-semibold text-[#2C221E] tracking-tight">{title}</h3>
        <p className="text-xs font-medium text-[#7D6A5E] mt-1">{description}</p>
      </div>
      {children}
    </section>
  );
}

const inputBase =
  "w-full min-h-[46px] rounded-xl border border-[#DFCDAF] bg-white px-3.5 py-2.5 text-sm sm:text-base font-medium text-[#2C221E] placeholder:text-[#9A887C]/70 transition-all focus:border-[#9E3359] focus:ring-4 focus:ring-[#9E3359]/10 focus:outline-none";

const labelClass = "block space-y-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5A50]";

export function InvitationSectionTabs({
  section,
  onSelectSection,
}: {
  section: InvitationSection;
  onSelectSection: (next: InvitationSection) => void;
}) {
  return (
    <nav aria-label="Invitation sections" className="flex flex-wrap gap-2">
      {invitationSections.map(({ id, label }) => {
        const Icon = sectionIcons[id];
        const active = section === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectSection(id)}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl text-xs font-bold border transition-all ${
              active
                ? "bg-[#9E3359] border-[#9E3359] text-[#FFFBF4] shadow-[0_10px_20px_-10px_rgba(158,51,89,0.5)]"
                : "bg-[#FFFDF9] border-[#E2D3BC] text-[#6B5A50] hover:bg-[#FAF4E8] hover:text-[#2C221E]"
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export function InvitationFormSections({
  draft,
  section,
  setDraft,
  onTextChange,
}: {
  draft: InvitationSettings;
  section: InvitationSection;
  setDraft: React.Dispatch<React.SetStateAction<InvitationSettings>>;
  onTextChange: (key: TextKey, value: string) => void;
}) {
  function field(
    key: TextKey,
    label: string,
    options: { type?: string; multiline?: boolean; limit?: number; optional?: boolean } = {},
  ) {
    return (
      <label
        data-setting={key}
        className={`${labelClass} ${options.multiline ? "sm:col-span-2" : ""}`}
      >
        <span>{label}</span>
        {options.multiline ? (
          <textarea
            rows={3}
            value={draft[key]}
            onChange={(event) => onTextChange(key, event.target.value)}
            maxLength={options.limit}
            required={!options.optional}
            className={`${inputBase} min-h-[90px] resize-y`}
          />
        ) : (
          <input
            type={options.type ?? "text"}
            value={draft[key]}
            onChange={(event) => onTextChange(key, event.target.value)}
            maxLength={options.limit}
            required={!options.optional}
            className={inputBase}
          />
        )}
      </label>
    );
  }

  return (
    <div className="space-y-4">
      <SectionPanel
        id="details"
        title="Cover & party details"
        description="Edit the celebrant name, event date, timing, and opening invitation message."
        hidden={section !== "details"}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("nickname", "Birthday name", { limit: 30 })}
          {field("date", "Party date", { type: "date" })}
          {field("start", "Start time (Manila)", { type: "time" })}
          {field("end", "End time (Manila)", { type: "time" })}
          {field("timeNote", "Time note", { limit: 150, optional: true })}
          {field("coverIntro", "Cover message", { multiline: true, limit: 180 })}
          {field("welcomeMessage", "Invitation note", { multiline: true, limit: 450 })}
        </div>
      </SectionPanel>

      <SectionPanel
        id="location"
        title="Venue & directions"
        description="Update the ceremony or reception address, parking notes, and navigation links."
        hidden={section !== "location"}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("venueName", "Venue name", { limit: 140 })}
          {field("hall", "Room or hall", { limit: 140, optional: true })}
          {field("address", "Address", { multiline: true, limit: 240 })}
          {field("landmarks", "Landmarks and parking", { multiline: true, limit: 350, optional: true })}
          {field("mapsUrl", "Google Maps link", { type: "url", optional: true })}
          {field("wazeUrl", "Waze link", { type: "url", optional: true })}
        </div>
      </SectionPanel>

      <SectionPanel
        id="outfits"
        title="Attire palette"
        description="Configure the dress-code heading, guidance, and interactive color swatches."
        hidden={section !== "outfits"}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("dressHeading", "Heading", { limit: 62 })}
          {field("dressIntro", "Outfit instructions", { multiline: true, limit: 300 })}
        </div>

        <div className="space-y-2.5 pt-2" data-setting="swatches">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5A50]">
              Color Swatches ({draft.swatches.length}/6)
            </span>
          </div>
          {draft.swatches.map((swatch, index) => (
            <div
              key={index}
              className="rounded-xl border border-[#EFE5D6] bg-[#FFFBF4] p-3 grid grid-cols-[54px_minmax(0,1fr)_38px] sm:grid-cols-[54px_minmax(0,0.8fr)_minmax(0,1.2fr)_38px] gap-2.5 items-end"
            >
              <label data-setting={`swatches.${index}.hex`} className="block space-y-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6A5E]">
                <span>Color</span>
                <input
                  type="color"
                  value={swatch.hex}
                  onChange={({ target }) =>
                    setDraft((current) => ({
                      ...current,
                      swatches: current.swatches.map((item, i) =>
                        i === index ? { ...item, hex: target.value } : item,
                      ),
                    }))
                  }
                  className="w-full h-[42px] rounded-xl border border-[#DFCDAF] bg-white p-1 cursor-pointer"
                />
              </label>

              <label data-setting={`swatches.${index}.name`} className="block space-y-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6A5E]">
                <span>Name</span>
                <input
                  required
                  maxLength={32}
                  value={swatch.name}
                  placeholder="Soft Cream"
                  onChange={({ target }) =>
                    setDraft((current) => ({
                      ...current,
                      swatches: current.swatches.map((item, i) =>
                        i === index ? { ...item, name: target.value } : item,
                      ),
                    }))
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#DFCDAF] bg-white px-3 py-1.5 text-sm font-medium text-[#2C221E] focus:border-[#9E3359] focus:outline-none"
                />
              </label>

              <label data-setting={`swatches.${index}.tip`} className="block space-y-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6A5E] col-span-3 sm:col-span-1">
                <span>Styling tip</span>
                <input
                  maxLength={150}
                  value={swatch.tip}
                  placeholder="Airy linen or soft cotton"
                  onChange={({ target }) =>
                    setDraft((current) => ({
                      ...current,
                      swatches: current.swatches.map((item, i) =>
                        i === index ? { ...item, tip: target.value } : item,
                      ),
                    }))
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#DFCDAF] bg-white px-3 py-1.5 text-sm font-medium text-[#2C221E] focus:border-[#9E3359] focus:outline-none"
                />
              </label>

              <button
                type="button"
                aria-label={`Remove color ${index + 1}`}
                disabled={draft.swatches.length <= 1}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    swatches: current.swatches.filter((_, i) => i !== index),
                  }))
                }
                className="col-start-3 row-start-1 sm:col-auto sm:row-auto w-[38px] h-[42px] rounded-xl border border-transparent hover:border-[#9E3359]/25 hover:bg-[#F8EAEF] text-[#9E3359] flex items-center justify-center transition-colors disabled:opacity-35"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={draft.swatches.length >= 6}
          onClick={() =>
            setDraft((current) => ({
              ...current,
              swatches: [...current.swatches, { name: "", hex: "#FAF3E3", tip: "" }],
            }))
          }
          className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#FAF4E8] hover:bg-[#F3E8D4] border border-[#E2D3BC] text-xs font-bold text-[#2C221E] transition-colors disabled:opacity-45"
        >
          <Plus className="w-3.5 h-3.5 text-[#9E3359]" aria-hidden="true" />
          Add color
        </button>
      </SectionPanel>

      <SectionPanel
        id="schedule"
        title="Program schedule"
        description="Optional event timeline for the christening and birthday reception."
        hidden={section !== "schedule"}
      >
        <div className="space-y-2.5" data-setting="program">
          {draft.program.map((item, index) => (
            <div
              key={index}
              className="rounded-xl border border-[#EFE5D6] bg-[#FFFBF4] p-3 grid grid-cols-[minmax(84px,0.5fr)_minmax(0,1fr)_38px] sm:grid-cols-[minmax(96px,0.45fr)_minmax(0,0.9fr)_minmax(0,1.25fr)_38px] gap-2.5 items-end"
            >
              {(["time", "title", "description"] as const).map((key) => (
                <label
                  key={key}
                  data-setting={`program.${index}.${key}`}
                  className={`block space-y-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6A5E] ${
                    key === "description" ? "col-span-3 sm:col-span-1" : ""
                  }`}
                >
                  <span>{key === "time" ? "Time" : key === "title" ? "Activity" : "Description"}</span>
                  <input
                    value={item[key]}
                    required={key !== "description"}
                    maxLength={key === "time" ? 26 : key === "title" ? 100 : 250}
                    placeholder={key === "time" ? "9:00 AM" : key === "title" ? "Christening" : "Optional detail"}
                    onChange={({ target }) =>
                      setDraft((current) => ({
                        ...current,
                        program: current.program.map((entry, i) =>
                          i === index ? { ...entry, [key]: target.value } : entry,
                        ),
                      }))
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#DFCDAF] bg-white px-3 py-1.5 text-sm font-medium text-[#2C221E] focus:border-[#9E3359] focus:outline-none"
                  />
                </label>
              ))}

              <button
                type="button"
                aria-label={`Remove activity ${index + 1}`}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    program: current.program.filter((_, i) => i !== index),
                  }))
                }
                className="col-start-3 row-start-1 sm:col-auto sm:row-auto w-[38px] h-[42px] rounded-xl border border-transparent hover:border-[#9E3359]/25 hover:bg-[#F8EAEF] text-[#9E3359] flex items-center justify-center transition-colors"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={draft.program.length >= 14}
          onClick={() =>
            setDraft((current) => ({
              ...current,
              program: [...current.program, { time: "", title: "", description: "" }],
            }))
          }
          className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#FAF4E8] hover:bg-[#F3E8D4] border border-[#E2D3BC] text-xs font-bold text-[#2C221E] transition-colors disabled:opacity-45"
        >
          <Plus className="w-3.5 h-3.5 text-[#9E3359]" aria-hidden="true" />
          Add activity
        </button>
      </SectionPanel>

      <SectionPanel
        id="contact"
        title="RSVP settings"
        description="Set an optional RSVP deadline and host WhatsApp contact number."
        hidden={section !== "contact"}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field("deadline", "RSVP deadline (optional)", { type: "date", optional: true })}
          {field("whatsapp", "Host WhatsApp number", {
            type: "tel",
            limit: 16,
            optional: true,
          })}
        </div>
        <p className="text-xs font-medium text-[#7D6A5E] rounded-xl bg-[#FAF4E8] border border-[#EFE5D6] px-3.5 py-2.5">
          Leave the WhatsApp number blank to let guests choose their recipient inside WhatsApp.
        </p>
      </SectionPanel>
    </div>
  );
}

export function MediaPanel({
  draft,
  saved,
  busy,
  onUpload,
  onRestoreDefault,
}: {
  draft: InvitationSettings;
  saved: InvitationSettings;
  busy: string;
  onUpload: (slot: MediaSlot, file?: File) => void;
  onRestoreDefault: (slot: MediaSlot) => void;
}) {
  return (
    <section
      id="media"
      className="rounded-2xl border border-[#E6D7C3] bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(44,34,30,0.16)] space-y-5"
    >
      <div className="border-b border-[#EFE5D6] pb-3.5">
        <h3 className="font-editorial text-xl font-semibold text-[#2C221E] tracking-tight">
          Photos &amp; Music
        </h3>
        <p className="text-xs font-medium text-[#7D6A5E] mt-1">
          Upload custom visuals or a background track, then publish changes to update the live invitation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mediaSlots.map(({ key, title, subtitle, hint }) => {
          const source = invitationMediaUrl(draft.media[key]);
          const isStaged = draft.media[key] !== saved.media[key];
          const statusLabel = isStaged ? "Ready to publish" : source ? "Published" : "Default";

          return (
            <article
              key={key}
              className="rounded-2xl border border-[#EFE5D6] bg-[#FFFBF4] p-4 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-editorial text-base font-semibold text-[#2C221E]">{title}</h4>
                    <p className="text-[11px] font-medium text-[#7D6A5E] mt-0.5">{subtitle}</p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isStaged
                        ? "bg-[#FBE8B8] text-[#70451E]"
                        : source
                          ? "bg-[#E6F1E0] text-[#2A5C3D]"
                          : "bg-[#EFE5D6] text-[#6B5A50]"
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

                {key === "music" ? (
                  source ? (
                    <div className="rounded-xl bg-white border border-[#E6D7C3] p-2.5">
                      <audio controls preload="none" src={source} className="w-full h-10" />
                    </div>
                  ) : (
                    <div className="h-36 rounded-xl bg-[#1B1210] border border-[#D8BE8B]/35 flex flex-col items-center justify-center gap-2 text-[#D8BE8B]">
                      <Music2 className="w-6 h-6" aria-hidden="true" />
                      <span className="text-[11px] font-semibold tracking-wide text-[#F6E8CC]">
                        Built-in Lullaby Track
                      </span>
                    </div>
                  )
                ) : (
                  <div className="h-36 rounded-xl overflow-hidden border border-[#E6D7C3] bg-[#1B1210]">
                    <img
                      loading="lazy"
                      src={
                        source ||
                        (key === "portrait" ? "/images/yishen-portrait.jpg" : "/images/sunshine-storybook.webp")
                      }
                      alt={title}
                      className={`w-full h-full object-cover ${key === "portrait" ? "object-[center_20%]" : "object-center"}`}
                    />
                  </div>
                )}

                <p className="text-[11px] font-medium text-[#7D6A5E] leading-relaxed">{hint}</p>
              </div>

              <div className="space-y-2 pt-1">
                <label className="relative flex items-center justify-center gap-2 min-h-[40px] rounded-xl bg-white hover:bg-[#FAF4E8] border border-[#DFCDAF] px-4 text-xs font-bold text-[#2C221E] cursor-pointer transition-colors">
                  <ImagePlus className="w-4 h-4 text-[#9E3359]" aria-hidden="true" />
                  <span>{busy === key ? "Uploading…" : source ? "Replace file" : "Upload file"}</span>
                  <input
                    type="file"
                    aria-label={`Upload ${title.toLowerCase()}`}
                    accept={key === "music" ? ".mp3,audio/mpeg" : "image/*"}
                    disabled={Boolean(busy)}
                    onChange={(event) => {
                      onUpload(key, event.currentTarget.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>

                {source && (
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => onRestoreDefault(key)}
                    className="w-full text-center text-xs font-bold text-[#9E3359] hover:underline py-1 disabled:opacity-45"
                  >
                    Restore default
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
