<div align="center">

<img src="public/images/sunshine-storybook.webp" alt="Yishen's 1st Birthday & Christening Storybook Cover" width="540" />

<h1>Yishen's 1st Birthday &amp; Christening</h1>

<p><em>An interactive editorial storybook invitation, 3D gold-foil keepsake pass, and private RSVP studio built with Next.js 15.</em></p>

<p>
  <a href="https://linggit-first-birthday.vercel.app"><strong>Open the Live Invitation</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="#the-guest-experience">Guest Experience</a>
  &nbsp;&middot;&nbsp;
  <a href="#the-host-studio-kingkong">Host Studio</a>
  &nbsp;&middot;&nbsp;
  <a href="#local-setup--deployment">Setup &amp; Deploy</a>
</p>

</div>

---

> Built to celebrate one blessed year and the christening of **Yishen Konstantina De Dios ("Linggit")** — designed to feel like opening a keepsake print envelope on your phone rather than filling out a generic event form.

## The Guest Experience

Every visit unfolds as a mobile-first **Editorial Keepsake Scroll** tuned for smooth playback on phones and desktops:

1. **The Envelope Unseal (`UnsealEnvelope.tsx`)** — A 2.25-second choreographed reveal with a centered shockwave ring, subtle confetti burst, and an optional background soundtrack (playing a custom MP3 if provided, or falling back to a synthesized Web Audio music box).
2. **Storybook Spreads & Ms. Rachel Palette (`src/components/storybook/`)** — Interactive color swatches (*Headband Pink*, *Overalls Blue*, *Sunshine Yellow*, *Crisp White*) so guests can coordinate outfits effortlessly for both church and reception.
3. **Sweet Moments Gallery** — A curated 20-photo portrait & milestone showcase with `whileInView` reveals and isolated countdown timer updates so scrolling stays stutter-free.
4. **3D Gold-Foil Keepsake Pass (`KeepsakePass.tsx`)** — A tilt-reactive digital event pass with gyroscope shimmer that guests can export as a high-resolution PNG straight to their camera roll.
5. **Directions & One-Tap Calendar (`src/lib/calendar.ts`)** — Direct Google Maps and Waze links alongside a downloadable `.ics` calendar invite.
6. **Built-In RSVP (`RsvpScene.tsx` -> `/api/rsvp`)** — Zod-validated guest submissions saved directly to the host dashboard, with an optional WhatsApp confirmation share.
7. **Editorial Link Preview (`src/app/opengraph-image.tsx`)** — Automatically renders a custom `1200x630` Open Graph card whenever the invitation link is shared in Messenger, Viber, or WhatsApp.

## The Host Studio (`/kingkong`)

A private editorial dashboard lets the hosts manage the entire celebration without touching code:

| Module | What It Controls |
| :--- | :--- |
| **Overview (`overview-panel.tsx`)** | Live headcount totals, attending vs. declined breakdown, and recent replies |
| **Invitation Editor (`invitation-form.tsx`)** | Update copy, schedule, venue details, and dress code, then publish live |
| **Live Preview (`invitation-preview.tsx`)** | Side-by-side preview of draft edits before pushing them to guests |
| **Media Manager (`/api/kingkong/upload`)** | Upload and swap celebration photos via Vercel Blob (with local dev fallback) |
| **Guest Replies Board (`rsvp-board.tsx`)** | Search guests, manually log replies received via text/WhatsApp, edit party counts, and export filtered CSVs |

## Technical Architecture

- **Framework:** Next.js 15 (`App Router`), React 18, TypeScript 5.6
- **Styling & Motion:** Tailwind CSS 3, Framer Motion 11, `canvas-confetti`, Lucide icons
- **Validation & Storage:** Zod v4 + `@vercel/blob` for production persistence, with automatic local JSON fallback (`src/lib/kingkong-store.ts`) when `BLOB_READ_WRITE_TOKEN` is unset during local development

```text
src/
├── app/
│   ├── page.tsx                  # Public guest invitation entry
│   ├── opengraph-image.tsx       # Dynamic 1200x630 editorial OG preview
│   ├── kingkong/                 # Private host CMS & RSVP board
│   └── api/
│       ├── rsvp/                 # Public guest RSVP intake
│       ├── invitation-media/     # Uploaded media delivery
│       └── kingkong/             # Auth session, settings, uploads & RSVPs
├── components/
│   ├── invitation/               # EditorialInvitation, UnsealEnvelope, InvitationHome
│   └── storybook/                # KeepsakePass, DressCode, Venue, Milestones, RSVP scenes
├── config/event-config.ts        # Default celebration date, venue, palette & program
└── lib/                          # Web Audio music box, .ics calendar builder, storage
```

## Local Setup & Deployment

### Run Locally

```bash
git clone https://github.com/kurtstanleydev/linggit-first-birthday.git
cd linggit-first-birthday
npm install
npm run dev
```

Visit `http://localhost:3000` for the guest invitation and `http://localhost:3000/kingkong` for the host studio.

### Customize Defaults & Media

- **Event defaults:** Edit [`src/config/event-config.ts`](src/config/event-config.ts) to adjust the celebrant details, date, venue links, palette swatches, or schedule.
- **Photos:** Place curated images inside `public/images/` (or upload live from `/kingkong`).
- **Soundtrack:** Add an optional audio track under `public/audio/` — if absent, the built-in Web Audio chime plays automatically.

### Deploy to Vercel

Connect the repository to Vercel and configure your Vercel Blob store (`BLOB_READ_WRITE_TOKEN`) plus your `/kingkong` admin credentials in Project Environment Variables. Every push to `main` deploys automatically to `https://linggit-first-birthday.vercel.app`.
