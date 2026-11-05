"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Download, Laptop, QrCode, ShieldCheck, Smartphone, Trophy, Wifi, WifiOff } from "lucide-react";
import { Stage } from "@/components/game/stage";
import { TileShape } from "@/components/game/tiles";
import { Downloads } from "@/components/site/downloads";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { REPO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TILE_BG = ["bg-tile-0", "bg-tile-1", "bg-tile-2", "bg-tile-3"];

const TEXT = {
  en: {
    title: "Church Quiz",
    tagline: "Fun, Kahoot-style quiz competitions for your church — no internet needed.",
    download: "Download free",
    guide: "Read the guide",
    howTitle: "How it works",
    how: [
      { icon: Laptop, t: "Install on a laptop", d: "Download once for Windows or Mac. Then it works without internet." },
      { icon: QrCode, t: "Players scan & join", d: "On the same Wi-Fi or a phone hotspot. No app to install on phones." },
      { icon: Trophy, t: "Play & celebrate", d: "Colourful questions, timer, live leaderboard and a podium for the winners." },
    ],
    modesTitle: "Two ways to play",
    live: { t: "Live game", d: "Everyone plays on their own phone over a local Wi-Fi or hotspot. The laptop keeps score and shows the leaderboard on the projector.", tag: "Wi-Fi without internet" },
    offline: { t: "Offline contest", d: "No network at all? Each team leader downloads the contest to their phone beforehand. Everyone starts together, the phone keeps score, and the host verifies it.", tag: "No network" },
    features: ["Arabic & English", "Pictures in questions", "Import questions from Excel", "Team scores", "Works with 10–20+ players", "Free"],
    dlTitle: "Download",
    dlSub: "For the laptop connected to the projector.",
    footer: "Made for church servants. Open source on GitHub.",
  },
  ar: {
    title: "مسابقات الكنيسة",
    tagline: "مسابقات ممتعة على طريقة كاهوت لكنيستك — بدون إنترنت.",
    download: "تنزيل مجاني",
    guide: "اقرأ الدليل",
    howTitle: "كيف تعمل",
    how: [
      { icon: Laptop, t: "ثبّت على لابتوب", d: "نزّله مرة واحدة لويندوز أو ماك. بعدها يعمل بدون إنترنت." },
      { icon: QrCode, t: "المتسابقون يمسحون وينضمون", d: "على نفس الواي فاي أو نقطة اتصال من هاتف. لا حاجة لتثبيت تطبيق على الهواتف." },
      { icon: Trophy, t: "العب واحتفل", d: "أسئلة ملونة، مؤقت، لوحة صدارة مباشرة ومنصة تتويج للفائزين." },
    ],
    modesTitle: "طريقتان للعب",
    live: { t: "مسابقة مباشرة", d: "كل متسابق يلعب على هاتفه عبر واي فاي محلي أو نقطة اتصال. اللابتوب يحسب النقاط ويعرض لوحة الصدارة على الشاشة.", tag: "واي فاي بدون إنترنت" },
    offline: { t: "مسابقة بدون شبكة", d: "لا توجد شبكة إطلاقاً؟ كل قائد فريق ينزّل المسابقة على هاتفه مسبقاً. يبدأ الجميع معاً، والهاتف يحسب النقاط، والمضيف يتحقق منها.", tag: "بدون شبكة" },
    features: ["عربي وإنجليزي", "صور في الأسئلة", "استيراد الأسئلة من إكسل", "نقاط للفرق", "من ١٠ إلى ٢٠+ متسابقاً", "مجاني"],
    dlTitle: "التنزيل",
    dlSub: "للابتوب المتصل بجهاز العرض.",
    footer: "صُنع لخدام الكنيسة. مفتوح المصدر على GitHub.",
  },
};

export function Landing() {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  return (
    <Stage className="px-4 pb-10">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 pt-8 pb-14 text-center sm:pt-14">
        <div className="flex gap-2" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ y: -30, opacity: 0, rotate: -20 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 300, damping: 15 }}
              className={cn("grid size-14 place-items-center rounded-2xl text-white shadow-lg sm:size-16", TILE_BG[i])}
            >
              <TileShape index={i} className="size-7 sm:size-8" />
            </motion.div>
          ))}
        </div>
        <h1 className="text-5xl font-black tracking-tight text-shadow sm:text-7xl">{tx.title}</h1>
        <p className="max-w-2xl text-lg font-semibold text-white/85 sm:text-2xl">{tx.tagline}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="xl" variant="accent">
            <a href="#download">
              <Download /> {tx.download}
            </a>
          </Button>
          <Button asChild size="xl" variant="white">
            <Link href="/docs">
              <BookOpen /> {tx.guide}
            </Link>
          </Button>
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {tx.features.map((f) => (
            <span key={f} className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/15">
              {f}
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-5xl pb-14">
        <h2 className="mb-6 text-center text-3xl font-black">{tx.howTitle}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {tx.how.map((h, i) => (
            <motion.div
              key={h.t}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="flex flex-col gap-3 rounded-3xl bg-white p-6 text-foreground shadow-xl"
            >
              <div className="flex items-center gap-3">
                <span className={cn("grid size-12 place-items-center rounded-2xl text-white", TILE_BG[(i + 1) % 4])}>
                  <h.icon className="size-6" />
                </span>
                <span className="text-4xl font-black text-muted-foreground/30">{i + 1}</span>
              </div>
              <h3 className="text-xl font-black">{h.t}</h3>
              <p className="text-sm font-medium text-muted-foreground">{h.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modes */}
      <section className="mx-auto w-full max-w-5xl pb-14">
        <h2 className="mb-6 text-center text-3xl font-black">{tx.modesTitle}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { m: tx.live, icon: Wifi, color: "bg-tile-1" },
            { m: tx.offline, icon: WifiOff, color: "bg-tile-0" },
          ].map(({ m, icon: Icon, color }) => (
            <div key={m.t} className="glass flex flex-col gap-3 rounded-3xl p-6">
              <div className="flex items-center justify-between gap-3">
                <span className={cn("grid size-12 place-items-center rounded-2xl text-white", color)}>
                  <Icon className="size-6" />
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{m.tag}</span>
              </div>
              <h3 className="text-2xl font-black">{m.t}</h3>
              <p className="font-medium text-white/80">{m.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Download */}
      <section id="download" className="mx-auto w-full max-w-4xl scroll-mt-6 pb-10">
        <h2 className="text-center text-3xl font-black">{tx.dlTitle}</h2>
        <p className="mb-6 text-center font-semibold text-white/70">{tx.dlSub}</p>
        <Downloads />
        <div className="mt-6 flex justify-center">
          <Button asChild variant="glass" size="lg">
            <Link href="/docs">
              <BookOpen /> {tx.guide}
            </Link>
          </Button>
        </div>
      </section>

      <footer className="mt-6 flex flex-col items-center gap-2 text-sm font-semibold text-white/60">
        <span className="flex items-center gap-2">
          <ShieldCheck className="size-4" /> <Smartphone className="size-4" /> {tx.footer}
        </span>
        <a href={REPO_URL} className="underline underline-offset-4">
          GitHub
        </a>
      </footer>
    </Stage>
  );
}
