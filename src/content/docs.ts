/**
 * The user guide shown on the website (/docs) and inside the desktop app (Help → How to use).
 * Written for church servants, not programmers: Egyptian Arabic first, English second.
 */

export interface L {
  en: string;
  ar: string;
}

export interface DocStep {
  text: L;
  /** Optional small note under the step. */
  note?: L;
}

export interface DocSection {
  id: string;
  icon: "download" | "wifi" | "play" | "offline" | "phone" | "edit" | "help" | "check";
  title: L;
  intro?: L;
  /** Optional sub-groups (e.g. Windows / Mac) each with numbered steps. */
  groups?: { title: L; steps: DocStep[] }[];
  steps?: DocStep[];
  tip?: L;
  warning?: L;
}

export const DOCS_TITLE: L = { en: "How to use Church Quiz", ar: "إزاي تستخدم مسابقات الكنيسة" };

export const DOCS_INTRO: L = {
  en: "A step-by-step guide to running a quiz in church — no technical knowledge needed. You only need internet once, to download the app.",
  ar: "شرح خطوة بخطوة علشان تعمل مسابقة في الكنيسة من غير أي خبرة في الكمبيوتر. هتحتاج إنترنت مرة واحدة بس وقت التنزيل.",
};

export const DOCS: DocSection[] = [
  {
    id: "overview",
    icon: "check",
    title: { en: "What you need", ar: "هتحتاج إيه؟" },
    steps: [
      {
        text: {
          en: "A laptop (Windows or Mac) — this is the “host”. Connect it to a projector or TV if you have one.",
          ar: "لابتوب ويندوز أو ماك، ده اللي هيدير المسابقة. ولو فيه بروجكتور أو شاشة وصّله بيها.",
        },
      },
      {
        text: {
          en: "A Wi-Fi network — a hotspot from any phone is enough. It doesn't need internet.",
          ar: "شبكة واي فاي، وكفاية هوت سبوت من أي موبايل. مش لازم يكون فيه إنترنت.",
        },
      },
      {
        text: {
          en: "Players' phones — any phone with a camera and a browser. Nothing to install.",
          ar: "موبايلات المتسابقين، أي موبايل فيه كاميرا ومتصفح. مش محتاجين ينزّلوا أي حاجة.",
        },
      },
    ],
    tip: {
      en: "Practise once before the event with 2–3 phones. It takes ten minutes and saves you surprises on the day.",
      ar: "جرّب مرة قبل الميعاد بموبايلين أو تلاتة. هتاخد منك عشر دقايق وتريّحك يوم المسابقة.",
    },
  },
  {
    id: "install",
    icon: "download",
    title: { en: "1. Install the app on the laptop", ar: "١. نزّل البرنامج على اللابتوب" },
    intro: {
      en: "Download once (needs internet). After that, everything works without internet.",
      ar: "التنزيل مرة واحدة بس ومحتاج إنترنت. بعد كده كل حاجة بتشتغل من غيره.",
    },
    groups: [
      {
        title: { en: "Windows", ar: "ويندوز" },
        steps: [
          {
            text: {
              en: "On the website, click “Download for Windows”.",
              ar: "من الموقع اضغط «نزّل لويندوز».",
            },
          },
          {
            text: {
              en: "Open the downloaded file “Church-Quiz-Setup.exe”.",
              ar: "افتح الملف اللي نزل، اسمه «Church-Quiz-Setup.exe».",
            },
          },
          {
            text: {
              en: "If a blue window says “Windows protected your PC”, click “More info”, then “Run anyway”.",
              ar: "لو ظهرت شاشة زرقا مكتوب فيها «Windows protected your PC» اضغط «More info» وبعدين «Run anyway».",
            },
            note: {
              en: "It appears because the app is free and not registered with Microsoft. The app is safe.",
              ar: "الرسالة دي بتظهر لأن البرنامج مجاني ومش مسجّل عند مايكروسوفت، والبرنامج آمن.",
            },
          },
          { text: { en: "Click “Install”, then “Finish”.", ar: "اضغط «Install» وبعدين «Finish»." } },
          {
            text: {
              en: "Open “Church Quiz” from the desktop icon or the Start menu.",
              ar: "افتح «Church Quiz» من الأيقونة اللي على سطح المكتب أو من قايمة Start.",
            },
          },
        ],
      },
      {
        title: { en: "Mac", ar: "ماك" },
        steps: [
          {
            text: {
              en: "On the website, click the Mac download. The site picks Apple chip or Intel for you.",
              ar: "من الموقع اضغط زرار تنزيل الماك. الموقع بيختار لك النوع المناسب (Apple أو Intel).",
            },
            note: {
              en: "Not sure? Apple menu  → About This Mac: “Chip: Apple…” means Apple chip, otherwise Intel.",
              ar: "مش متأكد؟ من قايمة  ← About This Mac: لو مكتوب «Chip: Apple» يبقى Apple، غير كده يبقى Intel.",
            },
          },
          {
            text: {
              en: "Open the downloaded file and drag “Church Quiz” into the Applications folder.",
              ar: "افتح الملف اللي نزل واسحب «Church Quiz» لفولدر Applications.",
            },
          },
          {
            text: {
              en: "The first time only: right-click “Church Quiz” in Applications → Open → Open.",
              ar: "أول مرة بس: اعمل كليك يمين على «Church Quiz» في Applications واختار Open وبعدين Open تاني.",
            },
            note: {
              en: "If the Mac still refuses: System Settings → Privacy & Security → scroll down → “Open Anyway”.",
              ar: "لو الماك لسه رافض: System Settings ← Privacy & Security ← انزل لتحت واضغط «Open Anyway».",
            },
          },
          {
            text: {
              en: "When the Mac asks about incoming network connections, click “Allow” — phones need it to join.",
              ar: "لما الماك يسألك عن اتصالات الشبكة اضغط «Allow»، الموبايلات محتاجاها علشان تدخل.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "hotspot",
    icon: "wifi",
    title: { en: "2. Create a Wi-Fi network (hotspot)", ar: "٢. اعمل شبكة واي فاي (هوت سبوت)" },
    intro: {
      en: "The laptop and all phones must be on the same Wi-Fi. It does not need internet. The easiest way is a phone hotspot.",
      ar: "اللابتوب وكل الموبايلات لازم يكونوا على نفس الشبكة، ومش محتاجة إنترنت. أسهل طريقة إنك تفتح هوت سبوت من موبايلك.",
    },
    groups: [
      {
        title: { en: "Android", ar: "أندرويد" },
        steps: [
          {
            text: {
              en: "Settings → Connections (or Network & internet) → Hotspot & tethering → turn on “Wi-Fi hotspot”.",
              ar: "الإعدادات ← الاتصالات (أو الشبكة والإنترنت) ← نقطة الاتصال والربط ← شغّل «نقطة اتصال واي فاي».",
            },
          },
          {
            text: {
              en: "Mobile data can stay off — the quiz doesn't need it.",
              ar: "ممكن تقفل الداتا عادي، المسابقة مش محتاجاها.",
            },
          },
        ],
      },
      {
        title: { en: "iPhone", ar: "آيفون" },
        steps: [
          {
            text: {
              en: "Settings → Personal Hotspot → turn on “Allow Others to Join”.",
              ar: "الإعدادات ← نقطة الاتصال الشخصية ← شغّل «السماح للآخرين بالانضمام».",
            },
            note: {
              en: "iPhone usually needs mobile data on to show this option. The quiz uses almost no data.",
              ar: "الآيفون غالبًا محتاج الداتا تبقى مفتوحة علشان الاختيار ده يظهر، والمسابقة تقريبًا مش بتسحب داتا.",
            },
          },
        ],
      },
      {
        title: { en: "Then connect everyone", ar: "وبعدين وصّل الكل" },
        steps: [
          {
            text: {
              en: "Connect the laptop to this Wi-Fi, then open Church Quiz.",
              ar: "وصّل اللابتوب بالشبكة دي، وبعدين افتح البرنامج.",
            },
          },
          {
            text: {
              en: "Players connect their phones to the same Wi-Fi and turn OFF mobile data.",
              ar: "المتسابقين يوصّلوا موبايلاتهم بنفس الشبكة ويقفلوا الداتا.",
            },
          },
          {
            text: {
              en: "If a phone says “No internet connection”, tap “Stay connected” / “Keep”.",
              ar: "لو الموبايل قال «لا يوجد اتصال بالإنترنت» اضغط «البقاء متصلاً» أو «الاحتفاظ».",
            },
          },
        ],
      },
    ],
    tip: {
      en: "More than about 8 players? Phone hotspots often allow only 5–10 devices. A small travel router (no internet needed) easily handles 20+ phones.",
      ar: "العدد أكتر من ٨ تقريبًا؟ هوت سبوت الموبايل غالبًا بيستحمل من ٥ لـ ١٠ أجهزة بس. راوتر صغير (من غير إنترنت) بيستحمل ٢٠ موبايل وأكتر بسهولة.",
    },
  },
  {
    id: "live",
    icon: "play",
    title: { en: "3. Run the quiz", ar: "٣. ابدأ المسابقة" },
    steps: [
      {
        text: {
          en: "In Church Quiz click “Host a live game” and choose a quiz. Press F11 for fullscreen on the projector.",
          ar: "في البرنامج اضغط «ابدأ مسابقة مباشرة» واختار المسابقة. دوس F11 علشان تملا الشاشة على البروجكتور.",
        },
      },
      {
        text: {
          en: "Players scan the QR code on screen with their phone camera (or type the address shown), write their name and tap “Join”.",
          ar: "المتسابقين يعملوا سكان لكود QR اللي على الشاشة بكاميرا الموبايل (أو يكتبوا العنوان اللي ظاهر)، يكتبوا أساميهم ويضغطوا «انضم».",
        },
        note: {
          en: "Want team scores? Players also type their team name; the team score is its members' average.",
          ar: "عايز نتيجة للفرق؟ خلي كل متسابق يكتب اسم فريقه، ونتيجة الفريق بتبقى متوسط نقط أعضاؤه.",
        },
      },
      {
        text: {
          en: "When all the names appear, click “Start”.",
          ar: "لما كل الأسامي تظهر على الشاشة اضغط «ابدأ».",
        },
      },
      {
        text: {
          en: "Each question shows for a few seconds, then the coloured answers open. Players tap the matching colour/shape. Faster correct answers get more points.",
          ar: "كل سؤال بيظهر كام ثانية وبعدين الإجابات الملونة بتتفتح. المتسابق يدوس على نفس اللون أو الشكل في موبايله، واللي يجاوب صح أسرع ياخد نقط أكتر.",
        },
      },
      {
        text: {
          en: "Click “Next” (or press Space) for the answer, the leaderboard and the next question. A podium shows the winners at the end.",
          ar: "اضغط «التالي» (أو المسطرة) علشان تعرض الإجابة، وبعدها لوحة الصدارة، وبعدها السؤال اللي بعده. وفي الآخر هتظهر منصة التتويج بالفايزين.",
        },
      },
      {
        text: {
          en: "Short on time? Click “Finish & show winners” at the top at any question to skip the rest and go straight to the final leaderboard. Answers already given still count.",
          ar: "الوقت ضيق؟ في أي سؤال اضغط «إنهاء وإعلان الفايزين» اللي فوق، وهتروح على النتيجة النهائية على طول من غير باقي الأسئلة. الإجابات اللي اتقالت بتتحسب عادي.",
        },
      },
    ],
    tip: {
      en: "If a phone locks or disconnects, the player just opens the page again — their score is kept.",
      ar: "لو موبايل حد اتقفل أو فصل، يفتح الصفحة تاني ويكمّل، ونقطه محفوظة.",
    },
  },
  {
    id: "scoring",
    icon: "check",
    title: { en: "How scores are calculated", ar: "النقط بتتحسب إزاي؟" },
    steps: [
      {
        text: {
          en: "A correct answer earns up to 1000 points (2000 for a “Double points” question).",
          ar: "الإجابة الصح بتاخد لحد ١٠٠٠ نقطة (و٢٠٠٠ لو السؤال عليه «نقاط مضاعفة»).",
        },
      },
      {
        text: {
          en: "The faster you answer, the more you get: answering instantly gives the full points, answering at the last second gives half. In between, it goes down evenly.",
          ar: "كل ما تجاوب أسرع تاخد نقط أكتر: لو جاوبت على طول تاخد النقط كاملة، ولو جاوبت في آخر ثانية تاخد النص، وما بينهم بتقل بالتدريج.",
        },
        note: {
          en: "Example: a 20-second question answered correctly after 5 seconds = 1000 × (1 − ½ × 5/20) = 875 points.",
          ar: "مثال: سؤال وقته ٢٠ ثانية وجاوبت صح بعد ٥ ثواني = ١٠٠٠ × (١ − ½ × ٥/٢٠) = ٨٧٥ نقطة.",
        },
      },
      {
        text: {
          en: "A wrong answer or no answer gets 0 — no points are ever taken away.",
          ar: "الإجابة الغلط أو اللي مجاوبش ياخد صفر، ومفيش نقط بتتخصم أبدًا.",
        },
      },
      {
        text: {
          en: "Time is measured by the laptop from the moment the answers appear, so a slow phone doesn't lose points.",
          ar: "الوقت بيتحسب على اللابتوب من لحظة ما الإجابات تظهر، فالموبايل البطيء مش بيخسّر صاحبه.",
        },
      },
      {
        text: {
          en: "Team score = the average of its members' scores, so a big team doesn't win just by being bigger.",
          ar: "نقط الفريق = متوسط نقط أعضاؤه، علشان الفريق الكبير ميكسبش لمجرد إنه عدده أكتر.",
        },
      },
      {
        text: {
          en: "Equal scores share the same place on the leaderboard.",
          ar: "اللي نقطهم متساوية بياخدوا نفس المركز في لوحة الصدارة.",
        },
      },
    ],
  },
  {
    id: "editor",
    icon: "edit",
    title: { en: "4. Write your own questions", ar: "٤. اكتب أسئلتك بنفسك" },
    steps: [
      {
        text: {
          en: "Click “Quiz editor” → “New quiz” and give it a title.",
          ar: "اضغط «محرر الأسئلة» وبعدين «مسابقة جديدة» واكتب لها عنوان.",
        },
      },
      {
        text: {
          en: "Write the question and 2–4 answers. Click the coloured shape next to the right answer to mark it (✓).",
          ar: "اكتب السؤال ومن ٢ لـ ٤ إجابات، واضغط على الشكل الملون اللي جنب الإجابة الصح علشان تعلّم عليها (✓).",
        },
      },
      {
        text: {
          en: "Choose the time in seconds. Optional: add a picture or turn on “Double points”.",
          ar: "اختار الوقت بالثواني. ولو حابب ضيف صورة أو شغّل «نقاط مضاعفة».",
        },
      },
      { text: { en: "Click “Save”.", ar: "اضغط «حفظ»." } },
    ],
    tip: {
      en: "Lots of questions? Write them in Excel with the columns: question, answer A, B, C, D, correct letter (A–D), seconds. Save as CSV and click “Import CSV”.",
      ar: "عندك أسئلة كتير؟ اكتبها في إكسل بالأعمدة دي: السؤال، الإجابة أ، ب، ج، د، حرف الإجابة الصح (A–D أو أ–د)، عدد الثواني. احفظ الملف CSV واضغط «استيراد CSV».",
    },
  },
  {
    id: "help",
    icon: "help",
    title: { en: "Something not working? Quick fixes", ar: "فيه حاجة مش شغالة؟ الحلول السريعة" },
    steps: [
      {
        text: {
          en: "A phone can't open the quiz: make sure it's on the same Wi-Fi as the laptop and mobile data is OFF.",
          ar: "الموبايل مش بيفتح المسابقة: اتأكد إنه على نفس شبكة اللابتوب وإن الداتا مقفولة.",
        },
      },
      {
        text: {
          en: "Still not working: the address on the laptop screen should start like the hotspot's (e.g. 192.168… or 172.20…). If the laptop is also on another network (cable or another Wi-Fi), disconnect it.",
          ar: "لسه مش شغال؟ العنوان اللي على شاشة اللابتوب لازم يبدأ زي عنوان الهوت سبوت (زي 192.168… أو 172.20…). ولو اللابتوب متوصل بشبكة تانية (كابل أو واي فاي تاني) افصلها.",
        },
      },
      {
        text: {
          en: "Inside the app, click “Players can't connect?” on the join screen for a quick checklist.",
          ar: "جوه البرنامج، في شاشة الانضمام، اضغط «المتسابقين مش عارفين يدخلوا؟» هتلاقي خطوات سريعة.",
        },
      },
      {
        text: {
          en: "Windows asked about the firewall: click “Allow access”. (The installer normally does this for you.)",
          ar: "ويندوز سألك عن الـ Firewall: اضغط «Allow access». (المفروض برنامج التثبيت بيعمل ده لوحده.)",
        },
      },
      {
        text: {
          en: "Still stuck? Send us a message from the contact form on the home page.",
          ar: "لسه المشكلة موجودة؟ ابعتلنا من نموذج «تواصل معانا» في الصفحة الرئيسية.",
        },
      },
    ],
  },
];
