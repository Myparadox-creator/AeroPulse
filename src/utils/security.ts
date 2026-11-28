/**
 * AeroPulse AI Security & Input Sanitization Utilities
 * Implements client-side perimeter defense, XSS neutralization,
 * and rate-limiting trackers.
 */

// Basic fast XSS neutralization without heavy external libraries
export function sanitizeInput(input: string): string {
  if (!input) return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/[<>]/g, (char) => (char === '<' ? '&lt;' : '&gt;'))
    .trim();
}

// Client-side sliding window rate limiter
class ClientRateLimiter {
  private timestamps: number[] = [];
  private maxAttempts: number = 3;
  private windowMs: number = 60 * 60 * 1000; // 1 hour

  public canSubmit(): { allowed: boolean; waitMinutes?: number } {
    const now = Date.now();
    // Prune entries older than 1 hour
    this.timestamps = this.timestamps.filter(t => now - t < this.windowMs);

    if (this.timestamps.length >= this.maxAttempts) {
      const oldest = this.timestamps[0];
      const waitRemainingMs = this.windowMs - (now - oldest);
      const waitMinutes = Math.ceil(waitRemainingMs / (60 * 1000));
      return { allowed: false, waitMinutes };
    }

    return { allowed: true };
  }

  public recordSubmission(): void {
    this.timestamps.push(Date.now());
  }
}

export const communityReportRateLimiter = new ClientRateLimiter();
