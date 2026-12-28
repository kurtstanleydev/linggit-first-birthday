import type { Metadata, Viewport } from "next";
import { Fraunces, Fredoka, Nunito } from "next/font/google";
import { eventConfig } from "@/config/event-config";
import "./globals.css";

const editorial = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-editorial",
  display: "swap",
});

const display = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const title = `${eventConfig.celebrant.fullName} — ${eventConfig.celebrant.occasion}`;
const description =
  "You are invited to the 1st Birthday & Christening of Yishen Konstantina De Dios — Sunday, January 10, 2027 at 9:00 AM in Parañaque City. Open for details, attire palette, and RSVP.";

export const metadata: Metadata = {
  metadataBase: new URL("https://linggit-first-birthday.vercel.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Yishen Konstantina De Dios",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#FFFBF4",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${editorial.variable} ${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
