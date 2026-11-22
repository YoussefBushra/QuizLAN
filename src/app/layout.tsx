import type { Metadata, Viewport } from "next";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/cairo/500.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/cairo/900.css";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { Toaster } from "@/components/ui/sonner";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// The public website is Arabic-first (Egyptian audience); the desktop app keeps the device language.
const isSite = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export const metadata: Metadata = {
  title: isSite ? "مسابقات الكنيسة — مسابقات تفاعلية من غير إنترنت" : "Church Quiz",
  description: isSite
    ? "برنامج مجاني لمسابقات تفاعلية في الكنيسة زي كاهوت: المتسابقين بيجاوبوا من موبايلاتهم على واي فاي محلي، من غير إنترنت."
    : "Live quiz competitions for church — works without internet.",
  manifest: `${base}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${base}/favicon.ico`, sizes: "48x48" },
      { url: `${base}/icon.svg`, type: "image/svg+xml" },
    ],
    shortcut: `${base}/favicon.ico`,
    apple: `${base}/apple-touch-icon.png`,
  },
  appleWebApp: { capable: true, title: isSite ? "مسابقات الكنيسة" : "Church Quiz", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#2a1458",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={isSite ? "ar" : "en"} dir={isSite ? "rtl" : "ltr"} suppressHydrationWarning>
      <body className="min-h-dvh">
        <I18nProvider>
          {children}
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  );
}
