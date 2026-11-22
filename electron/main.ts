/**
 * Desktop app: starts the quiz server inside the app and shows it in a window.
 * No Node.js install, no terminal — servants just double-click "Church Quiz".
 */
import path from "node:path";
import { app, BrowserWindow, Menu, dialog, shell, type MenuItemConstructorOptions } from "electron";
import { startServer, type RunningServer } from "../src/server/start";

let server: RunningServer | null = null;
let win: BrowserWindow | null = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

app.on("second-instance", () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

function go(p: string) {
  if (win && server) void win.loadURL(server.url + p);
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const ar = app.getLocale().toLowerCase().startsWith("ar");
  const L = (en: string, arabic: string) => (ar ? arabic : en);
  const template: MenuItemConstructorOptions[] = [
    ...(isMac ? [{ role: "appMenu" as const }] : []),
    {
      label: L("Quiz", "المسابقة"),
      submenu: [
        { label: L("Home", "الرئيسية"), accelerator: "CmdOrCtrl+H", click: () => go("/") },
        { label: L("Host a live game", "ابدأ مسابقة مباشرة"), accelerator: "CmdOrCtrl+L", click: () => go("/host") },
        { label: L("Quiz editor", "محرر الأسئلة"), accelerator: "CmdOrCtrl+E", click: () => go("/editor") },
        { type: "separator" },
        {
          label: L("Open data folder", "افتح فولدر البيانات"),
          click: () => void shell.openPath(path.join(app.getPath("userData"), "data")),
        },
        { type: "separator" },
        isMac ? { role: "close" } : { role: "quit", label: L("Quit", "خروج") },
      ],
    },
    {
      label: L("View", "العرض"),
      submenu: [
        { role: "togglefullscreen", label: L("Fullscreen (projector)", "ملء الشاشة (للبروجكتور)"), accelerator: "F11" },
        { role: "resetZoom", label: L("Actual size", "الحجم الأصلي") },
        { role: "zoomIn", label: L("Zoom in", "تكبير") },
        { role: "zoomOut", label: L("Zoom out", "تصغير") },
        { type: "separator" },
        { role: "reload", label: L("Reload", "تحديث") },
      ],
    },
    {
      label: L("Help", "مساعدة"),
      submenu: [
        { label: L("How to use (guide)", "طريقة الاستخدام (الدليل)"), accelerator: "F1", click: () => go("/docs") },
        { label: `${L("Version", "الإصدار")} ${app.getVersion()}`, enabled: false },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function boot() {
  try {
    server = await startServer({
      dir: app.getAppPath(),
      dataDir: path.join(app.getPath("userData"), "data"),
      port: 3000,
      dev: false,
    });
  } catch (e) {
    dialog.showErrorBox("Church Quiz could not start", (e as Error).message);
    app.quit();
    return;
  }

  buildMenu();
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "Church Quiz",
    backgroundColor: "#2a1458",
    icon: path.join(app.getAppPath(), "build", "icon.png"),
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.once("ready-to-show", () => win?.show());
  // Links to other sites (GitHub, the website) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(server!.url)) void shell.openExternal(url);
    return { action: url.startsWith(server!.url) ? "allow" : "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith(server!.url)) {
      e.preventDefault();
      void shell.openExternal(url);
    }
  });
  win.on("closed", () => (win = null));
  await win.loadURL(server.url + "/");
}

app.whenReady().then(boot);

app.on("window-all-closed", () => app.quit());

app.on("before-quit", () => {
  void server?.close();
});
