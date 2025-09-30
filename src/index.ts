import { WebGLRenderer } from "three/src/renderers/WebGLRenderer";
import { createScene } from "./scene";
import {
  browserHasImmersiveArCompatibility,
  displayIntroductionMessage,
  displayUnsupportedBrowserMessage,
} from "./utils/domUtils";

import "./styles.css";



//test
let renderer: WebGLRenderer;

/**
 * Logger: schreibt console.log/error/warn zusätzlich ins HTML <div id="log">
 */
function setupLogger() {
  const logDiv = document.getElementById("log");

  function writeLog(type: string, ...args: any[]) {
    if (logDiv) {
      const msg = args
        .map((a) => (typeof a === "object" ? JSON.stringify(a) : a))
        .join(" ");
      const line = document.createElement("div");
      line.style.color =
        type === "error" ? "red" : type === "warn" ? "yellow" : "lime";
      line.textContent = `[${type.toUpperCase()}] ${msg}`;
      logDiv.appendChild(line);
      logDiv.scrollTop = logDiv.scrollHeight;
    }
  }

  console.log = (...args) => writeLog("log", ...args);
  console.warn = (...args) => writeLog("warn", ...args);
  console.error = (...args) => writeLog("error", ...args);
}

/**
 * Initialisiert die Three.js Szene und Renderer
 */
function initializeXRApp() {
  const { devicePixelRatio, innerHeight, innerWidth } = window;

  renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(devicePixelRatio);
  renderer.xr.enabled = true;

  document.body.appendChild(renderer.domElement);

  displayIntroductionMessage();
  createScene(renderer); // Bestehende Szene nutzen
}

/**
 * Startet die AR-Session
 */
async function startAR() {
  if (!navigator.xr) {
    console.error("❌ WebXR wird von diesem Browser nicht unterstützt");
    alert("Dein Browser unterstützt kein WebXR mit AR 😢");
    return;
  }

  try {
    // ✅ Minimalste Session, garantiert kompatibel
    const session = await navigator.xr.requestSession("immersive-ar");

    console.log("✅ AR-Session gestartet:", session);
    renderer.xr.setSession(session);

    // Optional: Reference Space erstellen, nur falls unterstützt
    if (session.requestReferenceSpace) {
      try {
        const refSpace = await session.requestReferenceSpace("local-floor");
        console.log("✅ Reference Space erstellt");
      } catch {
        console.warn("⚠️ Reference Space local-floor nicht unterstützt");
      }
    }
  } catch (err: any) {
    console.error("⚠️ Fehler beim Starten der AR-Session:", err.name, err.message);
    alert(`Fehler: ${err.name}\n${err.message}`);
  }
}

/**
 * Einstiegspunkt
 */
async function start() {
  setupLogger();
  console.log("🚀 App startet...");

  const isImmersiveArSupported = await browserHasImmersiveArCompatibility();

  if (isImmersiveArSupported) {
    console.log("✅ immersive-ar wird unterstützt");
    initializeXRApp();

    // Button verbinden
    const arButton = document.getElementById("start-ar");
    if (arButton) {
      arButton.addEventListener("click", startAR);
      console.log("▶️ Button verbunden (id='start-ar')");
    } else {
      console.warn("⚠️ Kein Button mit id='start-ar' gefunden!");
    }
  } else {
    console.error("❌ immersive-ar wird nicht unterstützt");
    displayUnsupportedBrowserMessage();
  }
}

start();