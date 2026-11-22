"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Apple, ChevronDown, Download, Info, Laptop, Monitor } from "lucide-react";
import { DOWNLOADS, RELEASES_URL } from "@/lib/site";
import { useI18n } from "@/lib/i18n";
import { useDetectedOS, type DetectedOS } from "@/lib/platform";
import { cn } from "@/lib/utils";

type Choice = "windows" | "macArm" | "macIntel";

const TEXT = {
  ar: {
    windows: "نزّل لويندوز",
    macArm: "نزّل للماك (Apple M1 أو أحدث)",
    macIntel: "نزّل للماك (Intel)",
    windowsSub: "ويندوز 10 و 11 · ملف تثبيت ‎.exe",
    macArmSub: "لأجهزة الماك من 2020 وانت طالع · ملف ‎.dmg",
    macIntelSub: "لأجهزة الماك الأقدم · ملف ‎.dmg",
    detected: "إحنا شايفين إن جهازك",
    detectedName: {
      windows: "ويندوز",
      "mac-arm": "ماك بمعالج Apple",
      "mac-intel": "ماك بمعالج Intel",
      "mac-unknown": "ماك",
      android: "موبايل أندرويد",
      ios: "آيفون / آيباد",
      linux: "لينكس",
      unknown: "",
    },
    macUnsure: "مش متأكد نوع الماك؟ من قائمة  ← About This Mac: لو مكتوب Chip: Apple يبقى اختار Apple، غير كده اختار Intel.",
    phone: "البرنامج بيتثبت على اللابتوب أو الكمبيوتر اللي هيتوصل بالبروجكتور، مش على الموبايل. افتح الموقع ده من اللابتوب، أو نزّل من الاختيارات تحت.",
    linux: "لسه مفيش نسخة للينكس. تقدر تشغّله من الكود المصدري، أو تنزّل نسخة ويندوز أو ماك من تحت.",
    other: "اختيارات تنزيل تانية",
    all: "كل الإصدارات وملاحظات التحديث",
    free: "مجاني · بعد التنزيل بيشتغل من غير إنترنت",
  },
  en: {
    windows: "Download for Windows",
    macArm: "Download for Mac (Apple M1 or newer)",
    macIntel: "Download for Mac (Intel)",
    windowsSub: "Windows 10 & 11 · .exe installer",
    macArmSub: "Macs from 2020 onwards · .dmg",
    macIntelSub: "Older Macs · .dmg",
    detected: "Looks like you're on",
    detectedName: {
      windows: "Windows",
      "mac-arm": "a Mac with Apple chip",
      "mac-intel": "an Intel Mac",
      "mac-unknown": "a Mac",
      android: "an Android phone",
      ios: "an iPhone / iPad",
      linux: "Linux",
      unknown: "",
    },
    macUnsure: "Not sure which Mac? Apple menu  → About This Mac: if it says “Chip: Apple”, pick Apple; otherwise pick Intel.",
    phone: "The app is installed on the laptop or computer connected to the projector, not on the phone. Open this site on the laptop, or pick a download below.",
    linux: "There's no Linux version yet. You can run it from the source code, or pick the Windows or Mac version below.",
    other: "Other download options",
    all: "All versions & release notes",
    free: "Free · works without internet after download",
  },
};

const ICON: Record<Choice, typeof Monitor> = { windows: Monitor, macArm: Apple, macIntel: Apple };

function primaryFor(os: DetectedOS | null): Choice | null {
  if (os === "windows") return "windows";
  if (os === "mac-arm" || os === "mac-unknown") return "macArm";
  if (os === "mac-intel") return "macIntel";
  return null;
}

/** Download block: the right installer for this computer first, every option one click away. */
export function Downloads({ className }: { className?: string }) {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const os = useDetectedOS();
  const primary = primaryFor(os);
  const [open, setOpen] = useState(false);
  const showAllOpen = os !== null && primary === null; // phones / Linux / unknown: show every option

  const label: Record<Choice, string> = { windows: tx.windows, macArm: tx.macArm, macIntel: tx.macIntel };
  const sub: Record<Choice, string> = { windows: tx.windowsSub, macArm: tx.macArmSub, macIntel: tx.macIntelSub };
  const others = (["windows", "macArm", "macIntel"] as Choice[]).filter((c) => c !== primary);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {os && tx.detectedName[os] && (
        <p className="flex items-center gap-2 text-sm font-semibold text-white/75">
          <Laptop className="size-4" /> {tx.detected} <span className="font-black text-white">{tx.detectedName[os]}</span>
        </p>
      )}

      {/* Main button (skeleton while detecting, to avoid showing the wrong OS first) */}
      {os === null ? (
        <div className="h-24 w-full max-w-md animate-pulse rounded-3xl bg-white/15" />
      ) : primary ? (
        <motion.a
          href={DOWNLOADS[primary]}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="group flex w-full max-w-md items-center gap-4 rounded-3xl bg-accent p-5 text-accent-foreground shadow-[0_6px_0_0_oklch(0.65_0.14_70)] transition hover:brightness-105 active:translate-y-0.5"
          data-testid="primary-download"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/60">
            {(() => {
              const I = ICON[primary];
              return <I className="size-7" />;
            })()}
          </span>
          <span className="flex flex-1 flex-col text-start">
            <span className="text-lg font-black leading-tight">{label[primary]}</span>
            <span className="text-sm font-semibold opacity-75">{sub[primary]}</span>
          </span>
          <Download className="size-7 shrink-0 transition group-hover:translate-y-0.5" />
        </motion.a>
      ) : (
        <p className="flex max-w-md items-start gap-2 rounded-2xl bg-white/10 p-4 text-sm font-semibold ring-1 ring-white/15">
          <Info className="mt-0.5 size-4 shrink-0" /> {os === "linux" ? tx.linux : tx.phone}
        </p>
      )}

      {primary && primary !== "windows" && os === "mac-unknown" && (
        <p className="max-w-md text-center text-xs font-semibold text-white/65">{tx.macUnsure}</p>
      )}

      {/* Other options */}
      {!showAllOpen && os !== null && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-1.5 text-sm font-bold text-white/80 underline-offset-4 hover:underline"
        >
          {tx.other}
          <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
        </button>
      )}
      <AnimatePresence initial={false}>
        {(open || showAllOpen) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="w-full max-w-2xl overflow-hidden"
          >
            <div className={cn("grid gap-3 pt-1", (showAllOpen ? 3 : others.length) > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
              {(showAllOpen ? (["windows", "macArm", "macIntel"] as Choice[]) : others).map((c) => {
                const I = ICON[c];
                return (
                  <a
                    key={c}
                    href={DOWNLOADS[c]}
                    className="flex items-center gap-3 rounded-2xl bg-white p-4 text-foreground shadow-lg transition hover:-translate-y-0.5"
                  >
                    <I className="size-6 shrink-0 text-primary" />
                    <span className="flex flex-col text-start">
                      <span className="text-sm font-black leading-tight">{label[c]}</span>
                      <span className="text-xs text-muted-foreground">{sub[c]}</span>
                    </span>
                  </a>
                );
              })}
            </div>
            <p className="pt-3 text-center text-xs font-semibold text-white/60">{tx.macUnsure}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="flex flex-wrap items-center justify-center gap-x-3 text-sm font-semibold text-white/65">
        <span>{tx.free}</span>·
        <a href={RELEASES_URL} className="underline underline-offset-4">
          {tx.all}
        </a>
      </p>
    </div>
  );
}
