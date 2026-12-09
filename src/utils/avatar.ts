// Default profile picture: Graduation hat (Mortarboard cap with gold tassel on indigo gradient)
export const DEFAULT_GRADUATION_AVATAR = '/graduation-cap-avatar.svg';

export const GRADUATION_AVATAR_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#7c3aed" />
    </linearGradient>
    <linearGradient id="capGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#f1f5f9" />
    </linearGradient>
    <linearGradient id="tasselGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#f59e0b" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgGrad)" stroke="#6366f1" stroke-width="2" />
  <circle cx="60" cy="60" r="52" fill="none" stroke="#a5b4fc" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4" />
  <path d="M36 63 C36 78, 84 78, 84 63 L84 71 C84 83, 36 83, 36 71 Z" fill="#e2e8f0" />
  <polygon points="60,32 102,50 60,67 18,50" fill="url(#capGrad)" stroke="#cbd5e1" stroke-width="0.5" />
  <polygon points="18,50 60,67 102,50 60,54" fill="#cbd5e1" opacity="0.75" />
  <circle cx="60" cy="49" r="3" fill="#d97706" />
  <path d="M60 49 Q74 51, 82 60 Q87 67, 88 80" fill="none" stroke="url(#tasselGrad)" stroke-width="3" stroke-linecap="round" />
  <rect x="85.5" y="78" width="5.5" height="3" rx="1.5" fill="#d97706" />
  <path d="M85.5 81 L83 94 C86 96, 91 96, 93.5 94 L91 81 Z" fill="url(#tasselGrad)" />
</svg>
`)}`;

/**
 * Returns safe avatar URL, falling back to default graduation hat
 */
export function getSafeAvatar(avatarUrl?: string): string {
  if (!avatarUrl || avatarUrl.trim() === '') {
    return DEFAULT_GRADUATION_AVATAR;
  }
  return avatarUrl;
}
