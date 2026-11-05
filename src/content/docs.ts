/**
 * The user guide shown on the website (/docs) and inside the desktop app (Help → How to use).
 * Written for church servants, not programmers. Each text has an English and an Arabic version.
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

export const DOCS_TITLE: L = { en: "How to use Church Quiz", ar: "طريقة استخدام مسابقات الكنيسة" };

export const DOCS_INTRO: L = {
  en: "Everything you need to run a quiz competition in church — step by step, no technical knowledge needed. You only need internet once, to download the app.",
  ar: "كل ما تحتاجه لإقامة مسابقة في الكنيسة — خطوة بخطوة، بدون أي خبرة تقنية. تحتاج الإنترنت مرة واحدة فقط لتنزيل البرنامج.",
};

export const DOCS: DocSection[] = [
  {
    id: "overview",
    icon: "check",
    title: { en: "What you need", ar: "ماذا تحتاج" },
    steps: [
      {
        text: {
          en: "A laptop (Windows or Mac) — this is the “host”. Connect it to a projector or TV if you have one.",
          ar: "لابتوب (ويندوز أو ماك) — وهو «المضيف». وصّله بجهاز عرض (بروجكتور) أو شاشة إن وُجد.",
        },
      },
      {
        text: {
          en: "Live game: players' phones and a Wi-Fi network — a phone hotspot is enough. No internet is needed.",
          ar: "المسابقة المباشرة: هواتف المتسابقين وشبكة واي فاي — نقطة اتصال من هاتف تكفي. لا حاجة للإنترنت.",
        },
      },
      {
        text: {
          en: "Offline contest: one phone per team (the team leader). No network at all during the contest.",
          ar: "المسابقة بدون شبكة: هاتف واحد لكل فريق (قائد الفريق). لا توجد أي شبكة أثناء المسابقة.",
        },
      },
    ],
    tip: {
      en: "Which mode should I choose? If everyone can join one Wi-Fi or hotspot, use the live game — it's the most fun. If there's no network at all, use the offline contest.",
      ar: "أي نوع أختار؟ إذا كان الجميع يستطيع الاتصال بواي فاي أو نقطة اتصال واحدة فاختر المسابقة المباشرة — فهي الأمتع. وإذا لم توجد أي شبكة فاختر المسابقة بدون شبكة.",
    },
  },
  {
    id: "install",
    icon: "download",
    title: { en: "1. Install the app on the laptop", ar: "١. ثبّت البرنامج على اللابتوب" },
    intro: {
      en: "Download once (needs internet). After that, everything works without internet.",
      ar: "التنزيل مرة واحدة (يحتاج إنترنت). بعد ذلك يعمل كل شيء بدون إنترنت.",
    },
    groups: [
      {
        title: { en: "Windows", ar: "ويندوز" },
        steps: [
          { text: { en: "Click “Download for Windows” on this website.", ar: "اضغط «تنزيل لويندوز» في هذا الموقع." } },
          { text: { en: "Open the downloaded file “Church-Quiz-Setup.exe”.", ar: "افتح الملف الذي تم تنزيله «Church-Quiz-Setup.exe»." } },
          {
            text: {
              en: "If a blue window says “Windows protected your PC”, click “More info”, then “Run anyway”.",
              ar: "إذا ظهرت نافذة زرقاء مكتوب فيها «Windows protected your PC» اضغط «More info» ثم «Run anyway».",
            },
            note: {
              en: "This appears because the app is free and not registered with Microsoft. It is safe.",
              ar: "تظهر هذه الرسالة لأن البرنامج مجاني وغير مسجّل لدى مايكروسوفت. البرنامج آمن.",
            },
          },
          { text: { en: "Click “Install”, then “Finish”.", ar: "اضغط «Install» ثم «Finish»." } },
          {
            text: {
              en: "Open “Church Quiz” from the desktop icon or the Start menu.",
              ar: "افتح «Church Quiz» من الأيقونة على سطح المكتب أو من قائمة ابدأ.",
            },
          },
        ],
      },
      {
        title: { en: "Mac", ar: "ماك" },
        steps: [
          {
            text: {
              en: "Click “Download for Mac”. Choose “Apple chip” for newer Macs (2020 and later) or “Intel” for older ones.",
              ar: "اضغط «تنزيل لماك». اختر «شريحة Apple» لأجهزة الماك الحديثة (من ٢٠٢٠) أو «Intel» للأجهزة الأقدم.",
            },
            note: {
              en: "Not sure? Apple menu  → About This Mac. If it says “Chip: Apple M…”, choose Apple chip.",
              ar: "لست متأكداً؟ قائمة Apple  ← About This Mac. إذا كُتب «Chip: Apple M…» فاختر شريحة Apple.",
            },
          },
          {
            text: {
              en: "Open the downloaded file and drag “Church Quiz” into the Applications folder.",
              ar: "افتح الملف الذي تم تنزيله واسحب «Church Quiz» إلى مجلد التطبيقات (Applications).",
            },
          },
          {
            text: {
              en: "The first time only: in Applications, right-click (or Control-click) “Church Quiz” → Open → Open.",
              ar: "في المرة الأولى فقط: في مجلد التطبيقات اضغط بالزر الأيمن (أو Control مع الضغط) على «Church Quiz» ← Open ← Open.",
            },
            note: {
              en: "If the Mac still refuses: System Settings → Privacy & Security → scroll down → “Open Anyway”.",
              ar: "إذا رفض الماك: إعدادات النظام ← الخصوصية والأمان ← انزل للأسفل ← «Open Anyway».",
            },
          },
          {
            text: {
              en: "When the Mac asks to allow incoming network connections, click “Allow” (phones need this to join).",
              ar: "عندما يسأل الماك عن السماح باتصالات الشبكة الواردة اضغط «Allow» (الهواتف تحتاج هذا للانضمام).",
            },
          },
        ],
      },
    ],
  },
  {
    id: "hotspot",
    icon: "wifi",
    title: { en: "2. Make a Wi-Fi network (hotspot)", ar: "٢. أنشئ شبكة واي فاي (نقطة اتصال)" },
    intro: {
      en: "For the live game, the laptop and all phones must be on the same Wi-Fi. It does not need internet. The easiest way is a phone hotspot.",
      ar: "في المسابقة المباشرة يجب أن يكون اللابتوب وكل الهواتف على نفس شبكة الواي فاي. لا تحتاج إنترنت. أسهل طريقة هي نقطة اتصال من هاتف.",
    },
    groups: [
      {
        title: { en: "Android phone hotspot", ar: "نقطة اتصال من هاتف أندرويد" },
        steps: [
          {
            text: {
              en: "Settings → Connections (or Network & internet) → Hotspot & tethering → turn on “Wi-Fi hotspot”.",
              ar: "الإعدادات ← الاتصالات (أو الشبكة والإنترنت) ← نقطة الاتصال والربط ← شغّل «نقطة اتصال واي فاي».",
            },
          },
          {
            text: {
              en: "You can turn mobile data off — the quiz doesn't need it.",
              ar: "يمكنك إيقاف بيانات الهاتف — المسابقة لا تحتاجها.",
            },
          },
        ],
      },
      {
        title: { en: "iPhone hotspot", ar: "نقطة اتصال من آيفون" },
        steps: [
          {
            text: {
              en: "Settings → Personal Hotspot → turn on “Allow Others to Join”.",
              ar: "الإعدادات ← نقطة الاتصال الشخصية ← شغّل «السماح للآخرين بالانضمام».",
            },
            note: {
              en: "iPhone usually needs mobile data on to show this option. The quiz uses almost no data.",
              ar: "الآيفون غالباً يحتاج تشغيل بيانات الهاتف لإظهار هذا الخيار. المسابقة تكاد لا تستهلك بيانات.",
            },
          },
        ],
      },
      {
        title: { en: "Then connect everyone", ar: "ثم وصّل الجميع" },
        steps: [
          {
            text: {
              en: "Connect the laptop to this Wi-Fi, then open Church Quiz.",
              ar: "وصّل اللابتوب بهذه الشبكة، ثم افتح برنامج مسابقات الكنيسة.",
            },
          },
          {
            text: {
              en: "Players connect their phones to the same Wi-Fi and turn OFF mobile data.",
              ar: "يوصّل المتسابقون هواتفهم بنفس الشبكة ويغلقون بيانات الهاتف.",
            },
          },
          {
            text: {
              en: "If a phone says “No internet connection”, tap “Stay connected” / “Keep”.",
              ar: "إذا ظهر على الهاتف «لا يوجد اتصال بالإنترنت» اضغط «البقاء متصلاً» / «الاحتفاظ».",
            },
          },
        ],
      },
    ],
    tip: {
      en: "More than about 8 players? Phone hotspots often allow only 5–10 devices. A small travel router (around €25, no internet needed) easily handles 20+ phones.",
      ar: "أكثر من ٨ متسابقين تقريباً؟ نقاط الاتصال من الهواتف غالباً تسمح بـ ٥–١٠ أجهزة فقط. راوتر سفر صغير (حوالي ٢٥ يورو، بدون إنترنت) يتحمل أكثر من ٢٠ هاتفاً بسهولة.",
    },
  },
  {
    id: "live",
    icon: "play",
    title: { en: "3. Run a live game", ar: "٣. أقم مسابقة مباشرة" },
    steps: [
      {
        text: {
          en: "In Church Quiz click “Host a live game” and choose a quiz. Press F11 for fullscreen on the projector.",
          ar: "في البرنامج اضغط «ابدأ مسابقة مباشرة» واختر مسابقة. اضغط F11 لملء الشاشة على جهاز العرض.",
        },
      },
      {
        text: {
          en: "Players scan the QR code on the screen with their phone camera (or type the address shown), write their name and tap “Join”.",
          ar: "يمسح المتسابقون رمز QR الظاهر على الشاشة بكاميرا الهاتف (أو يكتبون العنوان الظاهر)، يكتبون أسماءهم ويضغطون «انضم».",
        },
        note: {
          en: "Want team scores? Players also type their team name. Team score = the average of its members.",
          ar: "تريد نقاطاً للفرق؟ يكتب المتسابقون اسم فريقهم أيضاً. نقاط الفريق = متوسط نقاط أعضائه.",
        },
      },
      {
        text: {
          en: "When all names appear, click “Start”.",
          ar: "عندما تظهر كل الأسماء اضغط «ابدأ».",
        },
      },
      {
        text: {
          en: "Each question is shown for a few seconds, then the colored answers open. Players tap the matching color/shape on their phone. Faster correct answers get more points.",
          ar: "يظهر كل سؤال لبضع ثوانٍ ثم تُفتح الإجابات الملونة. يضغط المتسابقون على اللون/الشكل المطابق في هواتفهم. الإجابة الصحيحة الأسرع تحصل على نقاط أكثر.",
        },
      },
      {
        text: {
          en: "Click “Next” (or press Space) to show the answer, the leaderboard and the next question. At the end a podium shows the winners.",
          ar: "اضغط «التالي» (أو زر المسافة) لعرض الإجابة ثم لوحة الصدارة ثم السؤال التالي. في النهاية تظهر منصة التتويج بالفائزين.",
        },
      },
    ],
    tip: {
      en: "If a phone locks or disconnects, the player just opens the page again — their score is kept.",
      ar: "إذا انقفل هاتف أو انقطع اتصاله، يفتح المتسابق الصفحة مرة أخرى — ونقاطه محفوظة.",
    },
  },
  {
    id: "offline",
    icon: "offline",
    title: { en: "4. Run an offline contest (no network)", ar: "٤. أقم مسابقة بدون شبكة" },
    intro: {
      en: "Each team leader plays on their own phone. The phone counts the score, and you check it at the end.",
      ar: "كل قائد فريق يلعب على هاتفه. الهاتف يحسب النقاط، وأنت تتحقق منها في النهاية.",
    },
    groups: [
      {
        title: { en: "Before the event (needs internet once)", ar: "قبل الموعد (يحتاج إنترنت مرة واحدة)" },
        steps: [
          {
            text: {
              en: "In Church Quiz click “Offline contest”, choose a quiz and click “Create contest”.",
              ar: "في البرنامج اضغط «مسابقة بدون شبكة»، اختر مسابقة واضغط «أنشئ مسابقة».",
            },
          },
          {
            text: {
              en: "Click “Copy link” and send it to each team leader (e.g. on WhatsApp).",
              ar: "اضغط «انسخ الرابط» وأرسله لكل قائد فريق (مثلاً على واتساب).",
            },
            note: {
              en: "The questions are locked inside the link — nobody can read them before the contest.",
              ar: "الأسئلة مقفلة داخل الرابط — لا أحد يستطيع قراءتها قبل المسابقة.",
            },
          },
          {
            text: {
              en: "Each leader opens the link once, while they have internet, and adds it to the home screen: Android: menu ⋮ → “Add to Home screen”. iPhone (Safari): Share → “Add to Home Screen”.",
              ar: "يفتح كل قائد الرابط مرة واحدة وهو متصل بالإنترنت ويضيفه للشاشة الرئيسية: أندرويد: القائمة ⋮ ← «إضافة إلى الشاشة الرئيسية». آيفون (سفاري): مشاركة ← «إضافة إلى الشاشة الرئيسية».",
            },
          },
        ],
      },
      {
        title: { en: "At the contest", ar: "في المسابقة" },
        steps: [
          {
            text: {
              en: "Open the contest and go to “2. Start together”. Click “Show start code”.",
              ar: "افتح المسابقة واذهب إلى «٢. ابدأوا معاً». اضغط «اعرض رمز البدء».",
            },
          },
          {
            text: {
              en: "Leaders open the app from their home screen, type their team name and the code, and tap “Unlock”.",
              ar: "يفتح القادة التطبيق من الشاشة الرئيسية، يكتبون اسم الفريق والرمز، ويضغطون «افتح».",
            },
          },
          {
            text: {
              en: "Click “Count down & GO”. When the screen says GO, all leaders tap START together.",
              ar: "اضغط «العد التنازلي وانطلق». عندما تظهر «انطلق» يضغط كل القادة «ابدأ» معاً.",
            },
          },
          {
            text: {
              en: "Questions run by themselves on each phone, with the same timing for everyone.",
              ar: "تعمل الأسئلة تلقائياً على كل هاتف بنفس التوقيت للجميع.",
            },
          },
        ],
      },
      {
        title: { en: "Collect the scores", ar: "اجمع النتائج" },
        steps: [
          {
            text: {
              en: "At the end each phone shows a score and a 6-letter code. Go to “3. Collect scores”.",
              ar: "في النهاية يُظهر كل هاتف النقاط ورمزاً من ٦ حروف. اذهب إلى «٣. اجمع النتائج».",
            },
          },
          {
            text: {
              en: "Type each team's name, score and code and click “Verify” — or click “Scan QR” and hold the phone's QR code up to the laptop camera.",
              ar: "اكتب اسم كل فريق ونقاطه والرمز واضغط «تحقق» — أو اضغط «امسح QR» وضع رمز QR الظاهر في الهاتف أمام كاميرا اللابتوب.",
            },
            note: {
              en: "If someone changes their score, the code won't match.",
              ar: "إذا غيّر أحد نقاطه فلن يتطابق الرمز.",
            },
          },
          { text: { en: "Click “Reveal winners” for the podium.", ar: "اضغط «أعلن الفائزين» لعرض منصة التتويج." } },
        ],
      },
    ],
  },
  {
    id: "editor",
    icon: "edit",
    title: { en: "5. Write your own questions", ar: "٥. اكتب أسئلتك" },
    steps: [
      {
        text: {
          en: "Click “Quiz editor” → “New quiz”. Give it a title.",
          ar: "اضغط «محرر الأسئلة» ← «مسابقة جديدة». اكتب عنواناً لها.",
        },
      },
      {
        text: {
          en: "Write the question and 2–4 answers. Click the colored shape next to the right answer to mark it correct (✓).",
          ar: "اكتب السؤال و٢–٤ إجابات. اضغط على الشكل الملون بجانب الإجابة الصحيحة لتحديدها (✓).",
        },
      },
      {
        text: {
          en: "Choose the time (seconds). Optional: add a picture, or turn on “Double points”.",
          ar: "اختر الوقت (بالثواني). اختياري: أضف صورة، أو شغّل «نقاط مضاعفة».",
        },
      },
      { text: { en: "Click “Save”.", ar: "اضغط «حفظ»." } },
    ],
    tip: {
      en: "Many questions? Write them in Excel with the columns: question, answer A, B, C, D, correct letter (A–D), seconds. Save as CSV and click “Import CSV”.",
      ar: "أسئلة كثيرة؟ اكتبها في إكسل بالأعمدة: السؤال، الإجابة أ، ب، ج، د، حرف الإجابة الصحيحة (A–D أو أ–د)، الثواني. احفظ الملف بصيغة CSV واضغط «استيراد CSV».",
    },
  },
  {
    id: "help",
    icon: "help",
    title: { en: "Problems? Quick fixes", ar: "مشاكل؟ حلول سريعة" },
    steps: [
      {
        text: {
          en: "Phone can't open the game: make sure the phone is on the same Wi-Fi as the laptop and mobile data is OFF.",
          ar: "الهاتف لا يفتح المسابقة: تأكد أن الهاتف على نفس شبكة اللابتوب وأن بيانات الهاتف مغلقة.",
        },
      },
      {
        text: {
          en: "Still not working: check the address on the laptop screen starts like the hotspot's (e.g. 192.168… or 172.20…). If the laptop is also on another network (cable or another Wi-Fi), disconnect that one.",
          ar: "مازال لا يعمل: تأكد أن العنوان الظاهر على شاشة اللابتوب يبدأ مثل عنوان نقطة الاتصال (مثلاً 192.168… أو 172.20…). إذا كان اللابتوب متصلاً بشبكة أخرى (كابل أو واي فاي آخر) افصلها.",
        },
      },
      {
        text: {
          en: "Windows asked about the firewall: click “Allow access”. (The installer normally does this for you.)",
          ar: "ويندوز سأل عن جدار الحماية: اضغط «Allow access». (برنامج التثبيت عادةً يفعل هذا تلقائياً.)",
        },
      },
      {
        text: {
          en: "Offline contest: “Wrong code” — check the letters on the screen; capital or small letters don't matter.",
          ar: "المسابقة بدون شبكة: «رمز خاطئ» — راجع الحروف على الشاشة؛ الحروف الكبيرة والصغيرة لا تفرق.",
        },
      },
      {
        text: {
          en: "Practice once before the event with 2–3 phones — it takes 10 minutes and avoids surprises.",
          ar: "تدرّب مرة واحدة قبل الموعد بـ ٢–٣ هواتف — يستغرق ١٠ دقائق ويجنّبك المفاجآت.",
        },
      },
    ],
  },
];
