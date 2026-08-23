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
    // q_auto:best (rather than the default "good" preset) and dpr_auto (so
    // retina screens get a correctly upscaled, still-sharp image instead of
    // a soft one stretched by the browser) — noticeably crisper cards/photos
    // for a small file-size cost.
    return `${before}f_auto,q_auto:best,dpr_auto,w_${width}/${after}`;
}