import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "AIResume — One-page resume builder by wtfbuilds",
    template: "%s · AIResume",
  },
  description: "Create a one-page resume with structured forms, live preview and selectable PDF text. Launched in wtfbuilds. Supported by INVERTISPREP.",
  twitter: {
    card: "summary_large_image",
    title: "AIResume · Your best work, on one page.",
    description: "Pick a template, fill in your details and export a one-page PDF.",
    images: ["/brand/social.png"],
  },
  keywords: [
    "ai resume builder",
    "ats friendly resume builder",
    "free resume builder",
    "online resume maker",
    "resume builder for students",
  ],
  openGraph: {
    siteName: "AIResume",
    title: "AIResume — Your best work, on one page.",
    description: "Edit in simple forms, preview live, and download a one-page PDF.",
    images: [{ url: "/brand/social.png", width: 1200, height: 630, alt: "AIResume by wtfbuilds, supported by INVERTISPREP" }],
    type: "website",
  },
  icons: {
    apple: "/apple-touch-icon.png",
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#101110" },
  ],
};

const themeInit = `
try {
  var stored = localStorage.getItem("airesume-theme");
  var dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (dark) document.documentElement.classList.add("dark");
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        {children}
        <Toaster position="bottom-right" toastOptions={{ style: { background: "var(--surface)", color: "var(--ink)", border: "1px solid var(--line)" } }} />
      </body>
    </html>
  );
}
