"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  FileSpreadsheet,
  Image as ImageIcon,
  Languages,
  Laptop,
  ListChecks,
  Mail,
  MonitorPlay,
  Projector,
  QrCode,
  Smartphone,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LangToggle, Logo } from "@/components/game/stage";
import { TileShape } from "@/components/game/tiles";
import { ContactForm } from "@/components/site/contact-form";
import { Downloads } from "@/components/site/downloads";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { REPO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TILE_BG = ["bg-tile-0", "bg-tile-1", "bg-tile-2", "bg-tile-3"];

const TEXT = {
  ar: {
    nav: { features: "المميزات", steps: "إزاي تستخدمه", download: "التنزيل", guide: "الدليل", contact: "تواصل معانا" },
    title: "مسابقات الكنيسة",
    tagline: "مسابقات تفاعلية زي كاهوت لخدمتك — المتسابقين بيجاوبوا من موبايلاتهم، ومن غير ما تحتاج إنترنت.",
    guide: "اقرأ الدليل",
    featuresTitle: "كل اللي محتاجه لمسابقة ناجحة",
    features: [
      { icon: WifiOff, t: "من غير إنترنت", d: "كفاية شبكة واي فاي أو هوت سبوت من أي موبايل. مش محتاج باقة ولا إنترنت في القاعة." },
      { icon: Smartphone, t: "من غير تطبيقات", d: "المتسابقين بيعملوا سكان لكود QR وبيدخلوا على طول من المتصفح." },
      { icon: Trophy, t: "حماس لحد آخر سؤال", d: "عدّاد وقت، ألوان، أصوات، ولوحة صدارة بتتحدّث بعد كل سؤال، وفي الآخر منصة تتويج." },
      { icon: Users, t: "أفراد أو فرق", d: "كل واحد يلعب لنفسه، أو يكتب اسم فريقه وتطلع نتيجة الفرق كمان." },
      { icon: ImageIcon, t: "أسئلة بالصور", d: "ضيف صورة لأيقونة أو مكان أو شخصية، وخلي المسابقة أحلى." },
      { icon: FileSpreadsheet, t: "أسئلتك من إكسل", d: "اكتب الأسئلة في شيت إكسل وارفعها مرة واحدة، أو اكتبها جوه البرنامج." },
    ],
    stepsTitle: "إزاي تستخدمه؟ ٦ خطوات بس",
    stepsSub: "مش محتاج أي خبرة في الكمبيوتر. لو بتعرف تستخدم واتساب، هتعرف تستخدم البرنامج.",
    steps: [
      { icon: Laptop, t: "نزّل البرنامج على اللابتوب", d: "مرة واحدة بس محتاجة إنترنت. بعد كده البرنامج بيشتغل من غيره خالص." },
      { icon: Wifi, t: "افتح هوت سبوت من موبايلك", d: "من إعدادات الموبايل شغّل «نقطة الاتصال». ممكن تقفل الداتا، مش هنحتاجها." },
      { icon: Projector, t: "وصّل اللابتوب بالشبكة والبروجكتور", d: "خلي اللابتوب على نفس الهوت سبوت، ووصّله بالبروجكتور أو الشاشة." },
      { icon: MonitorPlay, t: "افتح «مسابقات الكنيسة» واختار مسابقة", d: "اضغط «ابدأ مسابقة مباشرة» واختار المسابقة. هيظهر كود QR كبير على الشاشة." },
      { icon: QrCode, t: "المتسابقين يدخلوا من موبايلاتهم", d: "يتصلوا بنفس الهوت سبوت، يعملوا سكان للكود، يكتبوا أساميهم ويضغطوا «انضم»." },
      { icon: Trophy, t: "اضغط «ابدأ» واستمتعوا!", d: "كل سؤال بيظهر على الشاشة، والمتسابقين يختاروا اللون الصح من موبايلاتهم. الأسرع بياخد نقط أكتر." },
    ],
    stepsMore: "الشرح بالتفصيل مع حل المشاكل",
    needTitle: "هتحتاج إيه في يوم المسابقة؟",
    needs: [
      { icon: Laptop, t: "لابتوب", d: "ويندوز أو ماك، عليه البرنامج." },
      { icon: Projector, t: "بروجكتور أو شاشة", d: "اختياري، بس بيفرق جدًا في الحماس." },
      { icon: Wifi, t: "موبايل يعمل هوت سبوت", d: "أو راوتر صغير لو العدد أكتر من ١٠." },
      { icon: Smartphone, t: "موبايلات المتسابقين", d: "أي موبايل فيه كاميرا ومتصفح." },
    ],
    dlTitle: "نزّل البرنامج",
    dlSub: "على اللابتوب اللي هيتوصل بالبروجكتور.",
    installTips: [
      "ويندوز: لو ظهرت رسالة زرقا «Windows protected your PC» اضغط More info وبعدين Run anyway. الرسالة دي بتظهر لأن البرنامج مجاني ومش مسجّل عند مايكروسوفت، وهو آمن.",
      "ماك: أول مرة بس، اعمل كليك يمين على البرنامج واختار Open.",
    ],
    faqTitle: "أسئلة بتتكرر",
    faq: [
      { q: "البرنامج ده بفلوس؟", a: "لأ، مجاني تمامًا ومفتوح المصدر، ومن غير إعلانات." },
      { q: "محتاج إنترنت؟", a: "بس وقت التنزيل. في يوم المسابقة يكفي هوت سبوت من أي موبايل حتى لو الداتا مقفولة." },
      { q: "يستحمل كام متسابق؟", a: "من ٢ لحد ٢٠ وأكتر. هوت سبوت الموبايل غالبًا بيستحمل من ٥ لـ ١٠ أجهزة، ولو العدد أكبر استخدم راوتر صغير." },
      { q: "المتسابقين محتاجين ينزلوا تطبيق؟", a: "لأ. بيعملوا سكان لكود QR بالكاميرا ويدخلوا من المتصفح على طول، أندرويد أو آيفون." },
      { q: "ينفع أكتب الأسئلة بالعربي؟", a: "طبعًا، البرنامج كله بالعربي والإنجليزي، وتقدر تكتب الأسئلة بأي لغة." },
      { q: "لو موبايل حد فصل في النص؟", a: "يفتح الصفحة تاني ويكمّل، ونقطه محفوظة زي ما هي." },
    ],
    contactTitle: "تواصل معانا",
    contactSub: "عندك سؤال أو اقتراح أو قابلتك مشكلة؟ ابعتلنا وهنرد عليك في أقرب وقت.",
    footer: "معمول بحب لخدّام الكنيسة · مجاني ومفتوح المصدر",
  },
  en: {
    nav: { features: "Features", steps: "How to use", download: "Download", guide: "Guide", contact: "Contact" },
    title: "Church Quiz",
    tagline: "Kahoot-style live quizzes for your church — players answer from their phones, no internet needed.",
    guide: "Read the guide",
    featuresTitle: "Everything you need for a great quiz",
    features: [
      { icon: WifiOff, t: "No internet needed", d: "Any Wi-Fi or a phone hotspot is enough — no data plan, no internet in the hall." },
      { icon: Smartphone, t: "No apps to install", d: "Players scan a QR code and join straight from their browser." },
      { icon: Trophy, t: "Excitement to the last question", d: "Timer, colours, sounds and a live leaderboard after every question, then a podium." },
      { icon: Users, t: "Individuals or teams", d: "Play solo, or type a team name to get team scores too." },
      { icon: ImageIcon, t: "Picture questions", d: "Add a picture of an icon, a place or a person to any question." },
      { icon: FileSpreadsheet, t: "Questions from Excel", d: "Write questions in a spreadsheet and import them at once, or type them in the app." },
    ],
    stepsTitle: "How to use it — just 6 steps",
    stepsSub: "No computer skills needed. If you can use WhatsApp, you can run a quiz.",
    steps: [
      { icon: Laptop, t: "Install the app on the laptop", d: "Internet is needed only once, to download. After that it works fully offline." },
      { icon: Wifi, t: "Turn on a hotspot on your phone", d: "In your phone's settings switch on “Hotspot”. Mobile data can stay off." },
      { icon: Projector, t: "Connect the laptop to it and to the projector", d: "Put the laptop on the same hotspot, and plug it into the projector or TV." },
      { icon: MonitorPlay, t: "Open Church Quiz and choose a quiz", d: "Click “Host a live game” and pick a quiz. A big QR code appears on screen." },
      { icon: QrCode, t: "Players join from their phones", d: "They join the same hotspot, scan the code, type their name and tap “Join”." },
      { icon: Trophy, t: "Press “Start” and enjoy!", d: "Each question shows on the screen; players tap the right colour. Faster answers score more." },
    ],
    stepsMore: "Detailed guide with troubleshooting",
    needTitle: "What you need on the day",
    needs: [
      { icon: Laptop, t: "A laptop", d: "Windows or Mac, with the app installed." },
      { icon: Projector, t: "Projector or TV", d: "Optional, but it makes all the difference." },
      { icon: Wifi, t: "A phone hotspot", d: "Or a small travel router for more than 10 players." },
      { icon: Smartphone, t: "Players' phones", d: "Any phone with a camera and a browser." },
    ],
    dlTitle: "Download the app",
    dlSub: "For the laptop connected to the projector.",
    installTips: [
      "Windows: if a blue “Windows protected your PC” box appears, click More info, then Run anyway. It shows because the app is free and not registered with Microsoft — it's safe.",
      "Mac: the first time only, right-click the app and choose Open.",
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Does it cost anything?", a: "No. It's completely free, open source and ad-free." },
      { q: "Do I need internet?", a: "Only to download it. On the day, a phone hotspot is enough — even with mobile data off." },
      { q: "How many players?", a: "From 2 to 20+. Phone hotspots usually allow 5–10 devices; for more, use a small router." },
      { q: "Do players need to install an app?", a: "No. They scan a QR code and join in the browser — Android or iPhone." },
      { q: "Can questions be in Arabic?", a: "Of course. The whole app is in Arabic and English, and questions can be in any language." },
      { q: "What if a phone disconnects?", a: "The player just opens the page again and continues — their score is kept." },
    ],
    contactTitle: "Contact us",
    contactSub: "A question, an idea, or a problem? Send us a message and we'll get back to you soon.",
    footer: "Made with love for church servants · Free & open source",
  },
};

function SectionTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-8 flex flex-col items-center gap-2 text-center">
      <h2 className="text-3xl font-black sm:text-4xl">{children}</h2>
      {sub && <p className="max-w-2xl font-semibold text-white/75">{sub}</p>}
    </div>
  );
}

export function Landing() {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  return (
    <div className="stage relative min-h-dvh overflow-hidden">
      <div className="stage-pattern pointer-events-none absolute inset-0" />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[oklch(0.22_0.1_288/0.75)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-1 text-sm font-bold md:flex">
            {(
              [
                ["#features", tx.nav.features],
                ["#steps", tx.nav.steps],
                ["#download", tx.nav.download],
                ["#contact", tx.nav.contact],
              ] as const
            ).map(([href, label]) => (
              <a key={href} href={href} className="rounded-full px-3 py-1.5 text-white/80 transition hover:bg-white/10 hover:text-white">
                {label}
              </a>
            ))}
            <Link href="/docs" className="rounded-full px-3 py-1.5 text-white/80 transition hover:bg-white/10 hover:text-white">
              {tx.nav.guide}
            </Link>
          </nav>
          <LangToggle />
        </div>
      </header>

      <main className="relative z-10 px-4">
        {/* Hero */}
        <section className="mx-auto flex max-w-4xl flex-col items-center gap-6 pt-12 pb-20 text-center sm:pt-16">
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
          <p className="max-w-2xl text-lg font-semibold leading-relaxed text-white/85 sm:text-2xl">{tx.tagline}</p>
          <Downloads className="w-full pt-2" />
          <Button asChild variant="glass" size="lg">
            <Link href="/docs">
              <BookOpen /> {tx.guide}
            </Link>
          </Button>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 pb-20">
          <SectionTitle>{tx.featuresTitle}</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tx.features.map((f, i) => (
              <motion.div
                key={f.t}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="flex flex-col gap-3 rounded-3xl bg-white p-6 text-foreground shadow-xl"
              >
                <span className={cn("grid size-12 place-items-center rounded-2xl text-white", TILE_BG[i % 4])}>
                  <f.icon className="size-6" />
                </span>
                <h3 className="text-xl font-black">{f.t}</h3>
                <p className="text-sm font-medium leading-relaxed text-muted-foreground">{f.d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Usage steps */}
        <section id="steps" className="mx-auto max-w-5xl scroll-mt-20 pb-20">
          <SectionTitle sub={tx.stepsSub}>{tx.stepsTitle}</SectionTitle>
          <ol className="grid gap-4 md:grid-cols-2">
            {tx.steps.map((s, i) => (
              <li key={s.t} className="glass flex gap-4 rounded-3xl p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-2xl font-black text-accent-foreground">
                  {(lang === "ar" ? "١٢٣٤٥٦" : "123456")[i]}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="flex items-center gap-2 text-lg font-black">
                    <s.icon className="size-5 shrink-0 text-accent" /> {s.t}
                  </h3>
                  <p className="text-sm font-medium leading-relaxed text-white/80">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex justify-center">
            <Button asChild variant="white" size="lg">
              <Link href="/docs">
                <ListChecks /> {tx.stepsMore}
              </Link>
            </Button>
          </div>
        </section>

        {/* What you need */}
        <section className="mx-auto max-w-5xl pb-20">
          <SectionTitle>{tx.needTitle}</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tx.needs.map((n, i) => (
              <div key={n.t} className="flex flex-col items-center gap-2 rounded-3xl bg-white/10 p-5 text-center ring-1 ring-white/15">
                <span className={cn("grid size-12 place-items-center rounded-2xl text-white", TILE_BG[(i + 1) % 4])}>
                  <n.icon className="size-6" />
                </span>
                <h3 className="font-black">{n.t}</h3>
                <p className="text-sm text-white/75">{n.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Download */}
        <section id="download" className="mx-auto max-w-4xl scroll-mt-20 pb-20">
          <SectionTitle sub={tx.dlSub}>{tx.dlTitle}</SectionTitle>
          <Downloads />
          <ul className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 text-sm font-medium text-white/75">
            {tx.installTips.map((tip) => (
              <li key={tip} className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                {tip}
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl pb-20">
          <SectionTitle>{tx.faqTitle}</SectionTitle>
          <div className="flex flex-col gap-3">
            {tx.faq.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-white p-5 text-foreground shadow-lg">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-black">
                  {f.q}
                  <ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="pt-3 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="mx-auto max-w-3xl scroll-mt-20 pb-20">
          <SectionTitle sub={tx.contactSub}>
            <span className="inline-flex items-center gap-3">
              <Mail className="size-8" /> {tx.contactTitle}
            </span>
          </SectionTitle>
          <ContactForm />
        </section>
      </main>

      <footer className="relative z-10 flex flex-col items-center gap-2 border-t border-white/10 px-4 py-8 text-sm font-semibold text-white/60">
        <span className="flex items-center gap-2">
          <Languages className="size-4" /> {tx.footer}
        </span>
        <a href={REPO_URL} className="underline underline-offset-4">
          GitHub
        </a>
      </footer>
    </div>
  );
}
