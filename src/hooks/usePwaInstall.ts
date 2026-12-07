import { useCallback, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribers = new Set<() => void>();
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isListening = false;

function notifySubscribers() {
  for (const subscriber of subscribers) subscriber();
}

function listenForInstallEvents() {
  if (typeof window === "undefined" || isListening) return;

  isListening = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifySubscribers();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notifySubscribers();
  });
}

export function usePwaInstall() {
  const [isInstallAvailable, setIsInstallAvailable] = useState(false);

  useEffect(() => {
    listenForInstallEvents();
    const updateAvailability = () => setIsInstallAvailable(Boolean(deferredPrompt));
    subscribers.add(updateAvailability);
    updateAvailability();

    return () => {
      subscribers.delete(updateAvailability);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    const prompt = deferredPrompt;
    if (!prompt) return null;

    try {
      await prompt.prompt();
      return (await prompt.userChoice).outcome;
    } finally {
      if (deferredPrompt === prompt) {
        deferredPrompt = null;
        notifySubscribers();
      }
    }
  }, []);

  return { isInstallAvailable, promptInstall };
}
