import { afterEach, describe, expect, it, vi } from 'vitest';
import { sanitizeInput } from '../utils/security';

describe('security utilities', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('sanitizeInput', () => {
    it('returns empty string for empty input', () => {
      expect(sanitizeInput('')).toBe('');
    });

    it('strips script tags, javascript URIs, and inline event handlers', () => {
      const payload =
        '  <script>alert("xss")</script><img src="javascript:alert(1)" onerror=alert(2)>Hello <b>World</b>  ';
      const cleaned = sanitizeInput(payload);

      expect(cleaned).not.toContain('<script>');
      expect(cleaned).not.toMatch(/javascript:/i);
      expect(cleaned).not.toMatch(/onerror=/i);
      expect(cleaned).toContain('&lt;img');
      expect(cleaned).toContain('Hello &lt;b&gt;World&lt;/b&gt;');
    });

    it('preserves benign text while trimming surrounding whitespace', () => {
      expect(sanitizeInput('  Delhi-NCR (Anand Vihar)  ')).toBe('Delhi-NCR (Anand Vihar)');
    });
  });

  describe('communityReportRateLimiter', () => {
    it('allows up to 3 reports per hour, blocks the 4th, and resets after 60 minutes', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-11-29T10:00:00Z'));
      vi.resetModules();

      const { communityReportRateLimiter } = await import('../utils/security');

      for (let i = 0; i < 3; i++) {
        expect(communityReportRateLimiter.canSubmit()).toEqual({ allowed: true });
        communityReportRateLimiter.recordSubmission();
      }

      const blocked = communityReportRateLimiter.canSubmit();
      expect(blocked.allowed).toBe(false);
      expect(blocked.waitMinutes).toBe(60);

      // Advance 30 minutes: still blocked with ~30 minutes remaining
      vi.advanceTimersByTime(30 * 60 * 1000);
      const midBlocked = communityReportRateLimiter.canSubmit();
      expect(midBlocked.allowed).toBe(false);
      expect(midBlocked.waitMinutes).toBe(30);

      // Advance past the 60-minute sliding window
      vi.advanceTimersByTime(30 * 60 * 1000 + 1000);
      expect(communityReportRateLimiter.canSubmit()).toEqual({ allowed: true });
    });
  });
});
