import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a byte count into a human readable string. */
export function formatBytes(bytes: number, decimals = 1) {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

/** Clamp a number between min and max. */
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Format an ISO date into a short readable string. */
export function formatDate(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Extract a Cloudinary public id from a full URL when possible. */
export function publicIdFromUrl(url: string) {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (!u.hostname.includes("cloudinary") && !u.hostname.includes("res.cloudinary")) return "";
    const parts = u.pathname.split("/");
    const uploadIndex = parts.findIndex((p) => p === "upload");
    if (uploadIndex === -1) return "";
    const tail = parts.slice(uploadIndex + 1).join("/");
    // strip leading transformation segment like "v123" or "w_600,h_400"
    const cleaned = tail.replace(/^v\d+\//, "").replace(/^[a-z0-9_,]+\/(?!.*\/)/, "");
    return cleaned.replace(/\.[^/.]+$/, "");
  } catch {
    return "";
  }
}

/** Slow, dependency-free color hash for avatar fallbacks. */
export function hashHue(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}
