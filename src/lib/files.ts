// File rules shared by the admin editor (client) and the Blob upload route
// (server). Keep this module free of server-only imports.

export const FILE_MAX_BYTES = 50 * 1024 * 1024;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const PDF_TYPE = "application/pdf";
export const PPTX_TYPE = "application/vnd.openxmlformats-officedocument.presentationml.presentation";

/** Everything the Blob route will issue an upload token for. */
export const UPLOAD_TYPES = [...IMAGE_TYPES, PDF_TYPE, PPTX_TYPE];

export type FileKind = "image" | "pdf" | "slides" | "other";

/** Guess what a stored URL points at from its extension (Blob URLs keep the original one). */
export function fileKind(url: string): FileKind {
  const path = url.split(/[?#]/)[0].toLowerCase();
  if (path.startsWith("/media/") || /\.(jpe?g|png|webp|gif|avif)$/.test(path)) return "image";
  if (path.endsWith(".pdf")) return "pdf";
  if (/\.(pptx?|key)$/.test(path)) return "slides";
  return "other";
}

export function formatBytes(n: number) {
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(0)} MB` : `${Math.ceil(n / 1024)} KB`;
}
