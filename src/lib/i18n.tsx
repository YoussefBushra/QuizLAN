"use client";
/**
 * Minimal Arabic/English i18n with RTL. Interface language is per device
 * (saved in localStorage); quiz content is shown as written (dir="auto").
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const en = {
  appName: "Church Quiz",
  tagline: "Live quiz competitions for church — no internet needed",
  language: "العربية",
  // home
  homeHostTitle: "Host a live game",
  homeHostDesc: "Projector screen. Players join with their phones over the local Wi-Fi.",
  homeEditorTitle: "Quiz editor",
  homeEditorDesc: "Write questions, add pictures, import from a spreadsheet.",
  homeGuideTitle: "How to use (guide)",
  homeGuideDesc: "Step-by-step instructions: hotspot, running a quiz, writing questions.",
  homePlayTitle: "Join a game",
  homePlayDesc: "On your phone? Tap here to join the live game.",
  hostOnlyNote: "Host tools work on the host laptop.",
  // play
  joinTitle: "Join the game",
  yourName: "Your name",
  teamOptional: "Team (optional)",
  join: "Join",
  joining: "Joining…",
  youreIn: "You're in!",
  seeYourName: "See your name on the screen?",
  waitingForHost: "Waiting for the host to start…",
  getReady: "Get ready!",
  question: "Question",
  of: "of",
  answerSent: "Answer locked in!",
  waitingOthers: "Waiting for the others…",
  correct: "Correct!",
  wrong: "Not quite",
  noAnswer: "Time's up",
  points: "points",
  pts: "pts",
  place: "You're in place",
  score: "Score",
  finalRank: "Final place",
  wellDone: "Well done!",
  thanksForPlaying: "Thanks for playing",
  reconnecting: "Reconnecting…",
  stayConnected:
    "Tip: if your phone says “No internet”, choose “Stay connected” and turn off mobile data.",
  removed: "You were removed from the game.",
  leave: "Leave",
  // host
  chooseQuiz: "Choose a quiz",
  noQuizzes: "No quizzes yet — create one in the editor.",
  questions: "questions",
  startLobby: "Open lobby",
  joinAt: "Join at",
  orScan: "or scan the code",
  players: "Players",
  waitingPlayers: "Waiting for players to join…",
  start: "Start",
  next: "Next",
  skip: "Skip",
  showResults: "Show results",
  leaderboard: "Leaderboard",
  teams: "Teams",
  answers: "answers",
  podium: "Podium",
  endGame: "Cancel game (no results)",
  finishNow: "Finish & show winners",
  finishNowHint: "End the contest here and go straight to the final leaderboard",
  confirmFinishNow: "End the contest now and show the final results? Remaining questions will be skipped.",
  newGame: "New game",
  fullscreen: "Fullscreen",
  hostLocalOnly: "Open the host screen on the host laptop (http://localhost).",
  noNetworkFound: "No Wi-Fi found. Connect this laptop to the router or hotspot.",
  kick: "Remove",
  otherAddresses: "Laptop on several networks? Use the one matching your hotspot:",
  cantConnect: "Players can't connect?",
  connectIntro: "Check these 4 things — it almost always fixes it.",
  connectStep1: "The phone is connected to the SAME Wi-Fi / hotspot as this laptop.",
  connectStep2: "Mobile data on the phone is turned OFF.",
  connectStep3: "If the phone says “No internet”, tap “Stay connected”.",
  connectStep4:
    "The address above starts like your hotspot's (e.g. 192.168… or 172.20…). If the laptop is also on another network (cable or other Wi-Fi), disconnect it.",
  // editor
  editor: "Editor",
  newQuiz: "New quiz",
  title: "Title",
  description: "Description",
  addQuestion: "Add question",
  questionText: "Question",
  answer: "Answer",
  correctAnswer: "Correct answer",
  seconds: "Seconds",
  save: "Save",
  saved: "Saved",
  delete: "Delete",
  duplicate: "Duplicate",
  image: "Picture",
  removeImage: "Remove picture",
  importCsv: "Import CSV",
  importJson: "Import JSON",
  exportJson: "Export JSON",
  csvHelp: "CSV columns: question, answer A, answer B, answer C, answer D, correct (A–D), seconds",
  doublePoints: "Double points",
  confirmDelete: "Delete this quiz?",
  results: "Results",
  team: "Team",
  discardChanges: "Discard unsaved changes?",
  couldNotOpen: "Could not open this quiz.",
  noQuestionsInFile: "No questions found in that file.",
  optional: "optional",
  sound: "Sound",
  // messages from the host laptop shown on phones
  errNoName: "Please enter your name.",
  errNameTaken: "That name is already taken — try another one.",
  errNoGame: "No game is running yet. Wait for the host, then try again.",
  errGameOver: "This game has already finished.",
  errAnswersClosed: "Time's up for this question.",
  errAlreadyAnswered: "You've already answered this question.",
  errNoHost: "The host laptop didn't answer. Check you're on the same Wi-Fi.",
};

export type Messages = typeof en;
export type MessageKey = keyof Messages;

/** Egyptian Arabic — friendly but professional, as servants actually speak. */
const ar: Messages = {
  appName: "مسابقات الكنيسة",
  tagline: "مسابقات تفاعلية للكنيسة — من غير إنترنت",
  language: "English",
  homeHostTitle: "ابدأ مسابقة مباشرة",
  homeHostDesc: "دي شاشة البروجكتور. المتسابقين بيدخلوا من موبايلاتهم على نفس الواي فاي.",
  homeEditorTitle: "محرر الأسئلة",
  homeEditorDesc: "اكتب أسئلتك، ضيف صور، أو هات الأسئلة من شيت إكسل.",
  homeGuideTitle: "طريقة الاستخدام (الدليل)",
  homeGuideDesc: "شرح خطوة بخطوة: الهوت سبوت، إدارة المسابقة، وكتابة الأسئلة.",
  homePlayTitle: "ادخل المسابقة",
  homePlayDesc: "فاتح من الموبايل؟ دوس هنا علشان تدخل المسابقة.",
  hostOnlyNote: "أدوات إدارة المسابقة بتشتغل من على لابتوب المضيف بس.",
  joinTitle: "ادخل المسابقة",
  yourName: "اسمك",
  teamOptional: "الفريق (اختياري)",
  join: "انضم",
  joining: "بندخّلك…",
  youreIn: "دخلت خلاص!",
  seeYourName: "شايف اسمك على الشاشة؟",
  waitingForHost: "مستنيين المسؤول يبدأ المسابقة…",
  getReady: "استعد!",
  question: "سؤال",
  of: "من",
  answerSent: "إجابتك اتسجلت!",
  waitingOthers: "مستنيين الباقيين…",
  correct: "إجابة صح!",
  wrong: "للأسف غلط",
  noAnswer: "الوقت خلص",
  points: "نقطة",
  pts: "نقطة",
  place: "ترتيبك",
  score: "النقاط",
  finalRank: "ترتيبك النهائي",
  wellDone: "برافو عليك!",
  thanksForPlaying: "شكرًا إنك شاركت",
  reconnecting: "بنحاول نتصل تاني…",
  stayConnected: "لو الموبايل قالك «لا يوجد إنترنت» اختار «البقاء متصلاً» واقفل الداتا.",
  removed: "اتشلت من المسابقة.",
  leave: "خروج",
  chooseQuiz: "اختار المسابقة",
  noQuizzes: "لسه مفيش مسابقات — اعمل واحدة من محرر الأسئلة.",
  questions: "سؤال",
  startLobby: "افتح باب الدخول",
  joinAt: "ادخلوا على",
  orScan: "أو اعملوا سكان للكود",
  players: "المتسابقين",
  waitingPlayers: "مستنيين المتسابقين يدخلوا…",
  start: "ابدأ",
  next: "التالي",
  skip: "تخطّي",
  showResults: "اعرض النتيجة",
  leaderboard: "لوحة الصدارة",
  teams: "الفرق",
  answers: "إجابة",
  podium: "منصة التتويج",
  endGame: "إلغاء المسابقة (من غير نتيجة)",
  finishNow: "إنهاء وإعلان الفايزين",
  finishNowHint: "اقفل المسابقة هنا وروح على النتيجة النهائية على طول",
  confirmFinishNow: "تنهي المسابقة دلوقتي وتعرض النتيجة النهائية؟ الأسئلة اللي فاضلة مش هتتعرض.",
  newGame: "مسابقة جديدة",
  fullscreen: "ملء الشاشة",
  hostLocalOnly: "شاشة الإدارة بتتفتح من على لابتوب المضيف بس (http://localhost).",
  noNetworkFound: "مفيش واي فاي. وصّل اللابتوب بالراوتر أو الهوت سبوت.",
  kick: "شيل",
  otherAddresses: "اللابتوب على أكتر من شبكة؟ استخدم العنوان اللي زي الهوت سبوت:",
  cantConnect: "المتسابقين مش عارفين يدخلوا؟",
  connectIntro: "راجع الـ ٤ حاجات دول — غالبًا المشكلة هتتحل.",
  connectStep1: "الموبايل متوصل بنفس الواي فاي أو الهوت سبوت اللي عليه اللابتوب.",
  connectStep2: "الداتا في الموبايل مقفولة.",
  connectStep3: "لو الموبايل قال «لا يوجد إنترنت» اختار «البقاء متصلاً».",
  connectStep4:
    "العنوان اللي فوق بيبدأ زي عنوان الهوت سبوت (زي 192.168… أو 172.20…). ولو اللابتوب متوصل بشبكة تانية (كابل أو واي فاي تاني) افصلها.",
  editor: "المحرر",
  newQuiz: "مسابقة جديدة",
  title: "العنوان",
  description: "الوصف",
  addQuestion: "ضيف سؤال",
  questionText: "السؤال",
  answer: "إجابة",
  correctAnswer: "الإجابة الصح",
  seconds: "ثانية",
  save: "حفظ",
  saved: "اتحفظ",
  delete: "مسح",
  duplicate: "نسخة تانية",
  image: "صورة",
  removeImage: "شيل الصورة",
  importCsv: "استيراد CSV",
  importJson: "استيراد JSON",
  exportJson: "تصدير JSON",
  csvHelp: "أعمدة الـ CSV: السؤال، الإجابة أ، ب، ج، د، الإجابة الصح (A–D)، عدد الثواني",
  doublePoints: "نقاط مضاعفة",
  confirmDelete: "متأكد إنك عايز تمسح المسابقة دي؟",
  results: "النتايج",
  team: "الفريق",
  discardChanges: "فيه تعديلات لسه متحفظتش. تمشي من غير ما تحفظ؟",
  couldNotOpen: "مقدرناش نفتح المسابقة دي.",
  noQuestionsInFile: "مفيش أسئلة في الملف ده.",
  optional: "اختياري",
  sound: "الصوت",
  errNoName: "اكتب اسمك الأول.",
  errNameTaken: "الاسم ده فيه حد داخل بيه، جرّب اسم تاني.",
  errNoGame: "لسه المسابقة مبدأتش. استنى المسؤول وجرّب تاني.",
  errGameOver: "المسابقة دي خلصت خلاص.",
  errAnswersClosed: "وقت السؤال ده خلص.",
  errAlreadyAnswered: "إنت جاوبت على السؤال ده خلاص.",
  errNoHost: "لابتوب المسؤول مش بيرد. اتأكد إنك على نفس الواي فاي.",
};

export type Lang = "en" | "ar";
const dictionaries: Record<Lang, Messages> = { en, ar };

interface I18nValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: (key: MessageKey) => string;
  setLang: (l: Lang) => void;
  toggle: () => void;
}

const I18nContext = createContext<I18nValue | null>(null);

/** The public website opens in Arabic; elsewhere follow the device language. */
const SITE_DEFAULT: Lang | null = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1" ? "ar" : null;

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(SITE_DEFAULT ?? "en");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("cq-lang");
    } catch {}
    const initial: Lang =
      saved === "ar" || saved === "en"
        ? saved
        : (SITE_DEFAULT ?? (navigator.language?.startsWith("ar") ? "ar" : "en"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from localStorage after hydration
    setLangState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("cq-lang", l);
    } catch {}
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t: (key) => dictionaries[lang][key] ?? en[key],
      setLang,
      toggle: () => setLang(lang === "ar" ? "en" : "ar"),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Server (host laptop) messages are in English; show them in the player's language. */
const SERVER_ERRORS: Record<string, MessageKey> = {
  "Please enter a name": "errNoName",
  "That name is already taken": "errNameTaken",
  "No game is running yet. Wait for the host.": "errNoGame",
  "The game has finished": "errGameOver",
  "Answers are closed": "errAnswersClosed",
  "Already answered": "errAlreadyAnswered",
  "The host laptop didn't answer": "errNoHost",
};

export function translateError(message: string, t: (key: MessageKey) => string): string {
  const key = SERVER_ERRORS[message];
  return key ? t(key) : message;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
