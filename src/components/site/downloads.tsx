"use client";
import { Apple, Download, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { DOWNLOADS, RELEASES_URL } from "@/lib/site";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  en: {
    windows: "Download for Windows",
    windowsSub: "Windows 10 / 11 · installer (.exe)",
    mac: "Download for Mac",
    macArm: "Apple chip (M1–M4, 2020+)",
    macIntel: "Intel Mac (older)",
    team: "Team leader app",
    teamSub: "For offline contests · works on any phone",
    other: "All versions & release notes",
    free: "Free · works offline after download",
  },
  ar: {
    windows: "تنزيل لويندوز",
    windowsSub: "ويندوز ١٠ / ١١ · ملف تثبيت (.exe)",
    mac: "تنزيل لماك",
    macArm: "شريحة Apple (M1–M4، من ٢٠٢٠)",
    macIntel: "ماك Intel (الأقدم)",
    team: "تطبيق قائد الفريق",
    teamSub: "للمسابقات بدون شبكة · يعمل على أي هاتف",
    other: "كل الإصدارات وملاحظات التحديث",
    free: "مجاني · يعمل بدون إنترنت بعد التنزيل",
  },
};

/** Download buttons for the desktop app (+ link to the team-leader app). */
export function Downloads({ className, showTeam = true, tone = "dark" }: { className?: string; showTeam?: boolean; tone?: "dark" | "light" }) {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const sub = tone === "dark" ? "text-white/70" : "text-muted-foreground";
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="grid gap-4 md:grid-cols-2">
        <a
          href={DOWNLOADS.windows}
          className="group flex items-center gap-4 rounded-3xl bg-white p-5 text-foreground shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-tile-1 text-white">
            <Monitor className="size-7" />
          </span>
          <span className="flex flex-1 flex-col">
            <span className="text-lg font-black">{tx.windows}</span>
            <span className="text-sm text-muted-foreground">{tx.windowsSub}</span>
          </span>
          <Download className="size-6 text-primary transition group-hover:translate-y-0.5" />
        </a>
        <div className="flex flex-col gap-2 rounded-3xl bg-white p-5 text-foreground shadow-xl">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-foreground text-white">
              <Apple className="size-7" />
            </span>
            <span className="text-lg font-black">{tx.mac}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a href={DOWNLOADS.macArm} className="flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-center text-sm font-bold text-secondary-foreground transition hover:bg-primary hover:text-white">
              <Download className="size-4 shrink-0" /> {tx.macArm}
            </a>
            <a href={DOWNLOADS.macIntel} className="flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-center text-sm font-bold text-secondary-foreground transition hover:bg-primary hover:text-white">
              <Download className="size-4 shrink-0" /> {tx.macIntel}
            </a>
          </div>
        </div>
      </div>
      {showTeam && (
        <Link
          href="/team"
          className="flex items-center gap-4 rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 transition hover:bg-white/20"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tile-3 text-white">
            <Smartphone className="size-6" />
          </span>
          <span className="flex flex-col">
            <span className="text-lg font-black">{tx.team}</span>
            <span className={cn("text-sm", sub)}>{tx.teamSub}</span>
          </span>
        </Link>
      )}
      <p className={cn("flex flex-wrap items-center justify-center gap-x-3 text-sm font-semibold", sub)}>
        <span>{tx.free}</span>·
        <a href={RELEASES_URL} className="underline underline-offset-4">
          {tx.other}
        </a>
      </p>
    </div>
  );
}
