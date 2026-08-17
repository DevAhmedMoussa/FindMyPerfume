// src/app/utils/cloudinary.ts

/**
 * Injects Cloudinary transformation params into an existing Cloudinary URL
 * to auto-compress, auto-format (WebP/AVIF when supported), and resize.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeImage(url: string | undefined, width: number): string {
    if (!url) return "";
    if (!url.includes("res.cloudinary.com")) return url;

    const marker = "/upload/";
    const idx = url.indexOf(marker);
    if (idx === -1) return url;

    const before = url.slice(0, idx + marker.length);
    const after = url.slice(idx + marker.length);
    return `${before}f_auto,q_auto,w_${width}/${after}`;
}