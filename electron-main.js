const fs = require("fs");
const os = require("os");
const path = require("path");
const { app, BrowserWindow, screen } = require("electron");

const appUrl = process.argv.find((arg) => /^https?:\/\//i.test(arg)) || "http://localhost:8081";
const capturePath = process.argv.find((arg) => /\.png$/i.test(arg));
const DEVICE_MESSAGE_PREFIX = "__PHONE_PREVIEW_DEVICE__";
const TOP_HEIGHT = 74;
const BEZEL = 14;
const BORDER = 2;
const FRAME_GUTTER = 24;
const VERTICAL_GUTTER = 8;

const devices = {
  "iphone-16-pro-max": { label: "iPhone 16 Pro Max", width: 440, height: 956, dpr: 3, phoneRadius: 56, screenRadius: 44, islandWidth: 126, islandHeight: 34 },
  "iphone-16-pro": { label: "iPhone 16 Pro", width: 402, height: 874, dpr: 3, phoneRadius: 54, screenRadius: 42, islandWidth: 120, islandHeight: 33 },
  "iphone-16-plus": { label: "iPhone 16 Plus", width: 430, height: 932, dpr: 3, phoneRadius: 54, screenRadius: 42, islandWidth: 116, islandHeight: 32 },
  "iphone-16": { label: "iPhone 16", width: 393, height: 852, dpr: 3, phoneRadius: 52, screenRadius: 40, islandWidth: 116, islandHeight: 32 },
  "iphone-16e": { label: "iPhone 16e", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-15-pro-max": { label: "iPhone 15 Pro Max", width: 430, height: 932, dpr: 3, phoneRadius: 56, screenRadius: 44, islandWidth: 126, islandHeight: 34 },
  "iphone-15-pro": { label: "iPhone 15 Pro", width: 393, height: 852, dpr: 3, phoneRadius: 52, screenRadius: 40, islandWidth: 118, islandHeight: 32 },
  "iphone-15-plus": { label: "iPhone 15 Plus", width: 430, height: 932, dpr: 3, phoneRadius: 54, screenRadius: 42, islandWidth: 116, islandHeight: 32 },
  "iphone-15": { label: "iPhone 15", width: 393, height: 852, dpr: 3, phoneRadius: 50, screenRadius: 38, islandWidth: 116, islandHeight: 32 },
  "iphone-14-pro-max": { label: "iPhone 14 Pro Max", width: 430, height: 932, dpr: 3, phoneRadius: 56, screenRadius: 44, islandWidth: 126, islandHeight: 34 },
  "iphone-14-pro": { label: "iPhone 14 Pro", width: 393, height: 852, dpr: 3, phoneRadius: 52, screenRadius: 40, islandWidth: 118, islandHeight: 32 },
  "iphone-14-plus": { label: "iPhone 14 Plus", width: 428, height: 926, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-14": { label: "iPhone 14", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-13-pro-max": { label: "iPhone 13 Pro Max", width: 428, height: 926, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-13-pro": { label: "iPhone 13 Pro", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-13": { label: "iPhone 13", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-13-mini": { label: "iPhone 13 mini", width: 375, height: 812, dpr: 3, phoneRadius: 42, screenRadius: 32, islandWidth: 82, islandHeight: 26 },
  "iphone-12-pro-max": { label: "iPhone 12 Pro Max", width: 428, height: 926, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-12-pro": { label: "iPhone 12 Pro", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-12": { label: "iPhone 12", width: 390, height: 844, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 92, islandHeight: 28 },
  "iphone-12-mini": { label: "iPhone 12 mini", width: 375, height: 812, dpr: 3, phoneRadius: 42, screenRadius: 32, islandWidth: 82, islandHeight: 26 },
  "iphone-se-3": { label: "iPhone SE 3", width: 375, height: 667, dpr: 2, phoneRadius: 34, screenRadius: 24, islandWidth: 0, islandHeight: 0 },
  "iphone-se": { label: "iPhone SE", width: 320, height: 568, dpr: 2, phoneRadius: 30, screenRadius: 22, islandWidth: 0, islandHeight: 0 },
  "pixel-9-pro-xl": { label: "Pixel 9 Pro XL", width: 448, height: 997, dpr: 3, phoneRadius: 46, screenRadius: 36, islandWidth: 86, islandHeight: 30 },
  "pixel-9-pro": { label: "Pixel 9 Pro", width: 427, height: 952, dpr: 3, phoneRadius: 44, screenRadius: 34, islandWidth: 84, islandHeight: 28 },
  "pixel-9": { label: "Pixel 9", width: 360, height: 808, dpr: 3, phoneRadius: 40, screenRadius: 30, islandWidth: 76, islandHeight: 26 },
  "pixel-8-pro": { label: "Pixel 8 Pro", width: 448, height: 997, dpr: 3, phoneRadius: 44, screenRadius: 34, islandWidth: 84, islandHeight: 28 },
  "pixel-8": { label: "Pixel 8", width: 412, height: 915, dpr: 2.625, phoneRadius: 42, screenRadius: 32, islandWidth: 80, islandHeight: 28 },
  "pixel-8a": { label: "Pixel 8a", width: 412, height: 915, dpr: 2.625, phoneRadius: 40, screenRadius: 30, islandWidth: 78, islandHeight: 26 },
  "pixel-7-pro": { label: "Pixel 7 Pro", width: 412, height: 915, dpr: 3.5, phoneRadius: 42, screenRadius: 32, islandWidth: 80, islandHeight: 28 },
  "pixel-7": { label: "Pixel 7", width: 412, height: 915, dpr: 2.625, phoneRadius: 40, screenRadius: 30, islandWidth: 78, islandHeight: 26 },
  "pixel-7a": { label: "Pixel 7a", width: 412, height: 915, dpr: 2.625, phoneRadius: 38, screenRadius: 28, islandWidth: 76, islandHeight: 26 },
  "galaxy-s24": { label: "Galaxy S24", width: 360, height: 780, dpr: 3, phoneRadius: 38, screenRadius: 30, islandWidth: 72, islandHeight: 26 },
  "galaxy-a55": { label: "Galaxy A55", width: 480, height: 1040, dpr: 2.25, phoneRadius: 38, screenRadius: 30, islandWidth: 76, islandHeight: 26 },
  "galaxy-z-fold-7": { label: "Galaxy Z Fold 7", width: 984, height: 1092, dpr: 2, phoneRadius: 34, screenRadius: 24, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-fold-7-cover": { label: "Galaxy Z Fold 7 Cover", width: 360, height: 840, dpr: 3, phoneRadius: 38, screenRadius: 28, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-fold-6": { label: "Galaxy Z Fold 6", width: 928, height: 1080, dpr: 2, phoneRadius: 34, screenRadius: 24, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-fold-6-cover": { label: "Galaxy Z Fold 6 Cover", width: 484, height: 1188, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-flip-7": { label: "Galaxy Z Flip 7", width: 360, height: 764, dpr: 3, phoneRadius: 38, screenRadius: 28, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-flip-7-cover": { label: "Galaxy Z Flip 7 Cover", width: 474, height: 448, dpr: 2, phoneRadius: 28, screenRadius: 20, islandWidth: 0, islandHeight: 0 },
  "galaxy-z-flip-6": { label: "Galaxy Z Flip 6", width: 360, height: 804, dpr: 3, phoneRadius: 38, screenRadius: 28, islandWidth: 70, islandHeight: 24 },
  "galaxy-z-flip-6-cover": { label: "Galaxy Z Flip 6 Cover", width: 360, height: 298, dpr: 2, phoneRadius: 28, screenRadius: 20, islandWidth: 0, islandHeight: 0 },
  "galaxy-tab-s9": { label: "Galaxy Tab S9", width: 640, height: 1024, dpr: 2.5, phoneRadius: 36, screenRadius: 26, islandWidth: 0, islandHeight: 0 },
  "ipad-mini": { label: "iPad mini", width: 744, height: 1133, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 0, islandHeight: 0 },
  "ipad-air-11": { label: "iPad Air 11", width: 820, height: 1180, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 0, islandHeight: 0 },
  "ipad-air-13": { label: "iPad Air 13", width: 1024, height: 1366, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 0, islandHeight: 0 },
  "ipad-pro-11": { label: "iPad Pro 11", width: 834, height: 1194, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 0, islandHeight: 0 },
  "ipad-pro-13": { label: "iPad Pro 13", width: 1032, height: 1376, dpr: 2, phoneRadius: 38, screenRadius: 28, islandWidth: 0, islandHeight: 0 }
};

function getWindowSizeForDevice(device) {
  const { width: workWidth, height: workHeight } = screen.getPrimaryDisplay().workAreaSize;
  const outerWidth = device.width + (BEZEL * 2) + (BORDER * 2);
  const outerHeight = device.height + (BEZEL * 2) + (BORDER * 2);
  const scale = Math.min(1, (workWidth - (FRAME_GUTTER * 2)) / outerWidth, (workHeight - TOP_HEIGHT - VERTICAL_GUTTER) / outerHeight);
  return {
    scale,
    width: Math.ceil(outerWidth * scale) + (FRAME_GUTTER * 2),
    height: Math.ceil(outerHeight * scale) + TOP_HEIGHT + VERTICAL_GUTTER
  };
}

function buildShellHtml() {
  const serializedDevices = JSON.stringify(devices);
  const serializedUrl = JSON.stringify(appUrl);
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    :root { --top-height:${TOP_HEIGHT}px; --bezel:${BEZEL}px; --border:${BORDER}px; --frame-gutter:${FRAME_GUTTER}px; --device-width:440px; --device-height:956px; --phone-radius:56px; --screen-radius:44px; --island-width:126px; --island-height:34px; }
    * { box-sizing: border-box; }
    html, body { background: transparent; margin: 0; overflow: hidden; }
    body { color: #fff; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    #shell { -webkit-app-region: drag; align-items: start; display: grid; grid-template-rows: var(--top-height) 1fr; height: 100vh; justify-items: center; overflow: hidden; padding: 0 var(--frame-gutter); width: 100vw; }
    #top { -webkit-app-region: no-drag; align-content: center; display: grid; gap: 5px; min-height: var(--top-height); width: min(100%, 430px); }
    #bar { align-items: center; display: flex; gap: 8px; justify-content: center; min-height: 30px; }
    label { color: rgba(247,247,251,.82); font-size: 11px; font-weight: 800; text-transform: uppercase; }
    select, button { appearance: none; background: rgba(16,18,26,.72); border: 1px solid rgba(255,255,255,.2); border-radius: 8px; color: #fff; font: inherit; font-size: 12px; font-weight: 800; min-height: 30px; outline: none; padding: 0 10px; }
    select { padding-right: 28px; }
    #consoleToggle[data-active="true"] { border-color: rgba(143,104,255,.82); }
    #consoleStrip { align-items: center; background: rgba(8,9,14,.5); border: 1px solid rgba(255,255,255,.14); border-radius: 8px; color: rgba(255,255,255,.9); display: flex; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; font-weight: 700; height: 27px; overflow: hidden; padding: 0 8px; width: 100%; }
    #consoleStrip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #stage { align-items: center; display: grid; height: calc(100vh - var(--top-height)); justify-items: center; width: 100%; }
    #phone { background: linear-gradient(145deg,#3b3d45,#06070b 16%,#171923 62%,#030407), #05060a; border: var(--border) solid #3d4049; border-radius: var(--phone-radius); box-shadow: 0 50px 120px rgba(0,0,0,.62), inset 0 0 0 2px rgba(255,255,255,.08), inset 0 0 36px rgba(255,255,255,.04); height: calc(var(--device-height) + (var(--bezel) * 2) + (var(--border) * 2)); padding: var(--bezel); position: relative; width: calc(var(--device-width) + (var(--bezel) * 2) + (var(--border) * 2)); }
    #screenMask { background: #05060a; border-radius: var(--screen-radius); height: var(--device-height); overflow: hidden; position: relative; width: var(--device-width); }
    #appView { -webkit-app-region: no-drag; border: 0; height: 100%; width: 100%; }
    #island { background: #000; border-radius: 999px; height: var(--island-height); left: 50%; pointer-events: none; position: absolute; top: 12px; transform: translateX(-50%); width: var(--island-width); z-index: 5; }
    .side { background: #1f222c; border-radius: 999px; position: absolute; }
    .left { height: 74px; left: -5px; top: 170px; width: 5px; }
    .rightTop { height: 90px; right: -5px; top: 206px; width: 5px; }
    .rightBottom { height: 90px; right: -5px; top: 318px; width: 5px; }
    #logPanel { -webkit-app-region: no-drag; background: rgba(7,8,12,.68); border: 1px solid rgba(255,255,255,.16); border-radius: 8px; color: rgba(255,255,255,.92); display: grid; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; font-weight: 700; gap: 5px; left: 14px; max-height: 42%; overflow: auto; padding: 8px; position: absolute; right: 14px; top: 58px; z-index: 10; }
    #logPanel[hidden] { display: none; }
    .warn { color: #ffd98a; }
    .error { color: #ff9a9a; }
    #connectOverlay { -webkit-app-region: no-drag; align-content: center; background: rgba(4,5,10,.78); display: grid; gap: 12px; inset: 0; justify-items: center; padding: 26px; position: absolute; text-align: center; z-index: 20; }
    #connectOverlay[hidden] { display: none; }
    #connectOverlay h1 { font-size: 22px; line-height: 1.1; margin: 0; }
    #connectOverlay p { color: rgba(255,255,255,.72); font-size: 12px; font-weight: 700; line-height: 1.4; margin: 0; max-width: 310px; }
    #connectForm { display: grid; gap: 9px; width: min(100%, 320px); }
    #urlInput { background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.22); border-radius: 8px; color: #fff; font: inherit; font-size: 13px; font-weight: 800; min-height: 42px; outline: none; padding: 0 12px; width: 100%; }
    #urlInput:focus { border-color: rgba(143,104,255,.9); }
    #connectActions { display: grid; gap: 8px; grid-template-columns: 1fr 1fr; }
    #connectActions button, .quickUrl { min-height: 38px; }
    #quickUrls { display: grid; gap: 7px; grid-template-columns: 1fr 1fr; width: min(100%, 320px); }
    .quickUrl { font-size: 11px; }
    #connectStatus { color: rgba(255,255,255,.66); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; font-weight: 800; min-height: 14px; max-width: 320px; overflow-wrap: anywhere; }
  </style>
</head>
<body>
  <main id="shell">
    <div id="top"><div id="bar"><label for="deviceSelect">Device</label><select id="deviceSelect"></select><button id="consoleToggle" type="button">Console</button><button id="refreshApp" type="button" title="Refresh app">Refresh</button><button id="clearLogs" type="button">Clear</button></div><div id="consoleStrip"><span>Console ready</span></div></div>
    <section id="stage"><div id="phone"><div class="side left"></div><div class="side rightTop"></div><div class="side rightBottom"></div><div id="screenMask"><webview id="appView" allowpopups></webview><div id="island"></div><div id="logPanel" hidden></div><div id="connectOverlay"><h1>Connect your app</h1><p>Start your dev server, then load its local or remote URL into the phone.</p><form id="connectForm"><input id="urlInput" autocomplete="off" spellcheck="false" placeholder="http://localhost:8081" /><div id="connectActions"><button id="loadUrl" type="submit">Load app</button><button id="reloadUrl" type="button">Reload</button></div></form><div id="quickUrls"><button class="quickUrl" data-url="http://localhost:8081">Expo 8081</button><button class="quickUrl" data-url="http://localhost:8082">Expo 8082</button><button class="quickUrl" data-url="http://localhost:5173">Vite 5173</button><button class="quickUrl" data-url="http://localhost:3000">Next 3000</button><button class="quickUrl" data-url="http://localhost:19006">Expo 19006</button><button class="quickUrl" data-url="http://127.0.0.1:8081">127.0.0.1</button></div><div id="connectStatus">Waiting for an app URL.</div></div></div></div></section>
  </main>
  <script>
    const devices = ${serializedDevices};
    const appUrl = ${serializedUrl};
    const select = document.getElementById("deviceSelect");
    const appView = document.getElementById("appView");
    const island = document.getElementById("island");
    const logPanel = document.getElementById("logPanel");
    const connectOverlay = document.getElementById("connectOverlay");
    const connectForm = document.getElementById("connectForm");
    const urlInput = document.getElementById("urlInput");
    const reloadUrl = document.getElementById("reloadUrl");
    const connectStatus = document.getElementById("connectStatus");
    const consoleToggle = document.getElementById("consoleToggle");
    const refreshApp = document.getElementById("refreshApp");
    const clearLogs = document.getElementById("clearLogs");
    const consoleStrip = document.querySelector("#consoleStrip span");
    const logs = [];
    for (const [id, device] of Object.entries(devices)) {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = device.label;
      select.appendChild(option);
    }
    function renderLogs() {
      logPanel.textContent = "";
      for (const entry of logs.slice(-80)) {
        const line = document.createElement("div");
        line.className = entry.type;
        line.textContent = "[" + entry.type + "] " + entry.message;
        logPanel.appendChild(line);
      }
      const latest = logs[logs.length - 1];
      consoleStrip.textContent = latest ? "[" + latest.type + "] " + latest.message : "Console ready";
      logPanel.scrollTop = logPanel.scrollHeight;
    }
    function pushLog(type, message) {
      logs.push({ type: type || "log", message: String(message || "").slice(0, 1000) });
      renderLogs();
    }
    function normalizeUrl(value) {
      const trimmed = String(value || "").trim();
      if (!trimmed) return "";
      return /^https?:\\/\\//i.test(trimmed) ? trimmed : "http://" + trimmed;
    }
    function setStatus(message, type) {
      connectStatus.textContent = message;
      connectStatus.className = type || "";
    }
    function loadApp(value) {
      const nextUrl = normalizeUrl(value);
      if (!nextUrl) {
        connectOverlay.hidden = false;
        setStatus("Enter a URL to load your app.", "warn");
        return;
      }
      urlInput.value = nextUrl;
      localStorage.setItem("phone-preview-url", nextUrl);
      connectOverlay.hidden = true;
      setStatus("Loading " + nextUrl, "log");
      pushLog("log", "Loading " + nextUrl);
      appView.src = nextUrl;
    }
    function applyDevice(id) {
      const device = devices[id] || devices["iphone-16-pro-max"];
      document.documentElement.style.setProperty("--device-width", device.width + "px");
      document.documentElement.style.setProperty("--device-height", device.height + "px");
      document.documentElement.style.setProperty("--phone-radius", device.phoneRadius + "px");
      document.documentElement.style.setProperty("--screen-radius", device.screenRadius + "px");
      document.documentElement.style.setProperty("--island-width", device.islandWidth + "px");
      document.documentElement.style.setProperty("--island-height", device.islandHeight + "px");
      island.hidden = device.islandWidth === 0;
      select.value = devices[id] ? id : "iphone-16-pro-max";
      localStorage.setItem("phone-preview-device", select.value);
      console.log("${DEVICE_MESSAGE_PREFIX}" + JSON.stringify({ id: select.value, ...device }));
      if (typeof appView.getURL === "function" && appView.getURL()) {
        appView.executeJavaScript("try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => " + device.dpr + " }); window.dispatchEvent(new Event('resize')); } catch {}").catch(() => {});
      }
    }
    consoleToggle.addEventListener("click", () => {
      logPanel.hidden = !logPanel.hidden;
      consoleToggle.dataset.active = String(!logPanel.hidden);
    });
    clearLogs.addEventListener("click", () => { logs.length = 0; renderLogs(); });
    refreshApp.addEventListener("click", () => {
      if (typeof appView.reloadIgnoringCache === "function" && appView.getURL && appView.getURL()) {
        pushLog("log", "Refreshing " + appView.getURL());
        appView.reloadIgnoringCache();
      } else {
        loadApp(urlInput.value);
      }
    });
    connectForm.addEventListener("submit", (event) => {
      event.preventDefault();
      loadApp(urlInput.value);
    });
    reloadUrl.addEventListener("click", () => {
      if (typeof appView.reload === "function" && appView.getURL && appView.getURL()) appView.reload();
      else loadApp(urlInput.value);
    });
    document.querySelectorAll(".quickUrl").forEach((button) => {
      button.addEventListener("click", () => {
        urlInput.value = button.dataset.url;
        loadApp(button.dataset.url);
      });
    });
    select.addEventListener("change", () => applyDevice(select.value));
    appView.addEventListener("console-message", (event) => {
      const type = event.level >= 3 ? "error" : event.level >= 2 ? "warn" : "log";
      pushLog(type, event.message);
      console.log("[app:" + type + "] " + event.message);
    });
    appView.addEventListener("did-fail-load", (event) => {
      if (event.errorCode !== -3) {
        const message = (event.errorDescription || "Load failed") + " (" + event.errorCode + ")";
        connectOverlay.hidden = false;
        setStatus(message, "error");
        pushLog("error", message);
      }
    });
    appView.addEventListener("did-start-loading", () => pushLog("log", "Loading " + (appView.getURL() || urlInput.value)));
    appView.addEventListener("did-finish-load", () => {
      connectOverlay.hidden = true;
      pushLog("log", "Loaded " + appView.getURL());
      applyDevice(select.value);
    });
    appView.addEventListener("dom-ready", () => pushLog("log", "DOM ready " + appView.getURL()));
    applyDevice(localStorage.getItem("phone-preview-device") || "iphone-16-pro-max");
    urlInput.value = localStorage.getItem("phone-preview-url") || appUrl;
    if (appUrl && appUrl !== "http://localhost:8081") loadApp(appUrl);
  </script>
</body>
</html>`;
}

function createWindow() {
  const initialDevice = devices["iphone-16-pro-max"];
  const size = getWindowSizeForDevice(initialDevice);
  const window = new BrowserWindow({
    width: size.width,
    height: size.height,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    resizable: false,
    show: false,
    title: "Phone Preview",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: false, webviewTag: true }
  });

  window.webContents.on("console-message", (_event, level, message) => {
    if (typeof message === "string" && message.startsWith(DEVICE_MESSAGE_PREFIX)) {
      try {
        const device = JSON.parse(message.slice(DEVICE_MESSAGE_PREFIX.length));
        const nextSize = getWindowSizeForDevice(device);
        setTimeout(() => window.setSize(nextSize.width, nextSize.height, true), 0);
      } catch (error) {
        console.log(`[preview:error] ${error.message}`);
      }
      return;
    }
    if (typeof message === "string" && message.startsWith("[app:")) console.log(message);
  });

  window.once("ready-to-show", () => {
    window.show();
    window.focus();
  });

  const shellPath = path.join(os.tmpdir(), "phone-preview-shell.html");
  fs.writeFileSync(shellPath, buildShellHtml());
  window.loadFile(shellPath);

  if (capturePath) {
    setTimeout(async () => {
      const image = await window.capturePage();
      fs.writeFileSync(capturePath, image.toPNG());
      console.log(capturePath);
      app.quit();
    }, 7000);
  }
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
