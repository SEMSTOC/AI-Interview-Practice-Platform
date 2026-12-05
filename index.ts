/**
 * Utility functions used across the application.
 */
import { clsx, type ClassValue } from 'clsx';

// ── Class name merging ─────────────────────────────────────────────────────────
/**
 * Merge Tailwind / conditional class names safely.
 * @example cn('px-4', isActive && 'bg-blue-500', className)
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(...inputs);
}

// ── Date formatting ────────────────────────────────────────────────────────────
/**
 * Format an ISO date string to a human-readable form.
 * @example formatDate('2025-07-04T10:30:00Z') → "Jul 4, 2025"
 */
export function formatDate(iso: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

/**
 * Format an ISO date string to a relative time string.
 * @example formatRelativeTime('2025-07-03T...') → "2 days ago"
 */
export function formatRelativeTime(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  const diff = Date.now() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

// ── Duration formatting ────────────────────────────────────────────────────────
/**
 * Format a duration in seconds to a human-readable string.
 * @example formatDuration(3661) → "1h 1m"
 * @example formatDuration(90) → "1m 30s"
 */
export function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '0s';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m > 0 ? `${m}m` : ''}`.trim();
  if (m > 0) return `${m}m ${s > 0 ? `${s}s` : ''}`.trim();
  return `${s}s`;
}

/**
 * Format minutes to a compact string.
 * @example formatMinutes(90) → "1h 30m"
 */
export function formatMinutes(totalMinutes: number): string {
  return formatDuration(totalMinutes * 60);
}

// ── String utilities ───────────────────────────────────────────────────────────
/**
 * Truncate a string to a maximum length and append ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + '…';
}

/**
 * Capitalise the first letter of a string.
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert snake_case or kebab-case to Title Case.
 * @example toTitleCase('system-design') → "System Design"
 */
export function toTitleCase(str: string): string {
  return str
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ── Score helpers ──────────────────────────────────────────────────────────────
/**
 * Return a Tailwind text colour class based on a 0–100 score.
 */
export function getScoreColor(score: number): string {
  if (score >= 85) return 'text-green-600 dark:text-green-400';
  if (score >= 70) return 'text-blue-600 dark:text-blue-400';
  if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-500 dark:text-red-400';
}

/**
 * Return a Tailwind background gradient class for a score badge.
 */
export function getScoreGradient(score: number): string {
  if (score >= 85) return 'from-green-500 to-emerald-600';
  if (score >= 70) return 'from-blue-500 to-cyan-600';
  if (score >= 50) return 'from-yellow-500 to-orange-500';
  return 'from-red-500 to-rose-600';
}

/**
 * Return a semantic label for a score range.
 */
export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Great';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  if (score >= 50) return 'Needs Work';
  return 'Poor';
}

// ── Number helpers ─────────────────────────────────────────────────────────────
/**
 * Format a number with optional suffix (e.g., 1500 → "1.5k").
 */
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ── Async helpers ──────────────────────────────────────────────────────────────
/**
 * Sleep for a given number of milliseconds.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
