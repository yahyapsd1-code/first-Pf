import "server-only";
import { v2 as cloudinary } from "cloudinary";

/** True when Cloudinary credentials are fully configured. */
export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

function client() {
  if (!isCloudinaryConfigured()) return null;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
    secure: true,
  });
  return cloudinary;
}

export interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
}

/** Produce a signed upload payload for direct-to-Cloudinary browser uploads. */
export function buildUploadSignature(folder = "thumbnail-studio"): UploadSignature | null {
  const c = client();
  if (!c) return null;
  const timestamp = Math.round(Date.now() / 1000);
  const signature = c.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!,
  );
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    timestamp,
    signature,
    folder,
  };
}

/** Delete an asset from Cloudinary by public id. No-op when unconfigured. */
export async function deleteAsset(publicId: string | null | undefined): Promise<boolean> {
  if (!publicId) return false;
  const c = client();
  if (!c) return false;
  try {
    await c.uploader.destroy(publicId, { invalidate: true });
    return true;
  } catch {
    return false;
  }
}
