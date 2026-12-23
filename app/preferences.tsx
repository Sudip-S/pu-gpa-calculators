import { useEffect, useState } from "react";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
}

export function usePreferences() {
  const [dark, setDark] = useState(false);
  const [install, setInstall] = useState<InstallPrompt>();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    function loadTheme() {
      let theme;
      try { theme = localStorage.getItem("pu-theme"); } catch {}
      setDark(theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
    }
    loadTheme();
    function onInstall(event: Event) {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    }
    window.addEventListener("beforeinstallprompt", onInstall);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => setOffline(true))
        .catch(() => setOffline(false));
    }
    return () => window.removeEventListener("beforeinstallprompt", onInstall);
  }, []);

  function toggle() {
    setDark(!dark);
    try { localStorage.setItem("pu-theme", dark ? "light" : "dark"); } catch {}
  }

  return { dark, toggle, offline, prompt: install ? async () => {
    await install.prompt();
    setInstall(undefined);
  } : undefined };
}
