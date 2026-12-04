declare global {
  interface Window {
    __ENV__?: {
      NEXT_PUBLIC_API_URL?: string;
      NEXT_PUBLIC_APP_ENV?: string;
      NEXT_PUBLIC_APP_NAME?: string;
      NEXT_PUBLIC_APP_VERSION?: string;
    };
  }
}

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const override = localStorage.getItem("ridecloud_api_override");
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, "");
    }
    if (window.__ENV__?.NEXT_PUBLIC_API_URL) {
      return window.__ENV__.NEXT_PUBLIC_API_URL.trim().replace(/\/+$/, "");
    }
    if (process.env.NEXT_PUBLIC_API_URL) {
      return process.env.NEXT_PUBLIC_API_URL.trim().replace(/\/+$/, "");
    }
    const host = window.location.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:5150";
    }
    return "";
  }

  return process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.trim().replace(/\/+$/, "")
    : "http://localhost:5150";
}
