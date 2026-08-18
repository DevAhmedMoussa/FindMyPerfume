// Deterministic display colour for a note name, used when no note image exists.
const PALETTE = [
  '#c99a2e', '#c9b02e', '#c25b52', '#9d8a5f',
  '#d9a9a4', '#a8323f', '#c2591f', '#a8203a',
  '#9c7a52', '#6d5a45', '#2f2724', '#a9702f',
  '#cfc8c0', '#cdb289', '#4f5142', '#3f4740',
  '#a9b4b8', '#6f7f5c', '#b08a63', '#a49a8b',
  '#8c7f6a', '#8a5c3a', '#d8b76a', '#8b8aa8',
];

export function noteTint(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}
