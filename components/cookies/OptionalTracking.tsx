"use client";

import { useEffect } from "react";
import { isPrivatePath, stripLocalePrefix } from "./preferences";

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[][]; push?: unknown; loaded?: boolean; version?: string };
    _fbq?: Window["fbq"];
    dataLayer?: Record<string, unknown>[];
  }
}

let metaInitialized = false;
let tagManagerInitialized = false;
let previousPage = "";

export function optionalTrackingLoaded() {
  return metaInitialized || tagManagerInitialized;
}

export default function OptionalTracking({ allowed, pathname }: { allowed: boolean; pathname: string }) {
  useEffect(() => {
    // Reloading a document on withdrawal discards previously executed third-party scripts.
    // No tag is loaded on personal-data forms, even with optional consent.
    const page = stripLocalePrefix(pathname);
    const eventPage = page === "/visiontechday" || page.startsWith("/visiontechday/");
    if ((!allowed || isPrivatePath(pathname)) && optionalTrackingLoaded()) {
      location.reload();
      return;
    }
    if (tagManagerInitialized && !eventPage) {
      location.reload();
      return;
    }
    if (!allowed || isPrivatePath(pathname)) return;

    if (!metaInitialized) {
      metaInitialized = true;
      if (!window.fbq) {
        const pixel: NonNullable<Window["fbq"]> = (...args: unknown[]) => {
          if (pixel.callMethod) pixel.callMethod(...args);
          else pixel.queue?.push(args);
        };
        pixel.queue = [];
        pixel.push = pixel;
        pixel.loaded = true;
        pixel.version = "2.0";
        window.fbq = pixel;
        window._fbq = pixel;
        const script = document.createElement("script");
        script.async = true;
        script.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(script);
      }
      window.fbq("init", "1190110214192939");
    }
    if (previousPage !== pathname) {
      window.fbq?.("track", "PageView");
      previousPage = pathname;
    }

    // GTM can contain multiple tag types; only activate with explicit consent
    // for the combined measurement and advertising category, and only on VTD.
    if (eventPage && !tagManagerInitialized) {
      tagManagerInitialized = true;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5GS6CF5X";
      document.head.appendChild(script);
    }
  }, [allowed, pathname]);

  return null;
}
