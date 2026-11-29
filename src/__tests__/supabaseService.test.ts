import { describe, expect, it, vi } from 'vitest';

describe('supabaseService (Local Demo & Security Flows)', () => {
  it('handles signUp, profile updates, signIn, and signOut cleanly in local mode', async () => {
    vi.resetModules();
    const { supabaseService } = await import('../services/supabaseService');

    const signUpRes = await supabaseService.signUp('arjun@example.com', '<b>Arjun Verma</b>', 'Pass123!');
    expect(signUpRes.success).toBe(true);
    expect(signUpRes.user.isDemoUser).toBe(false);
    expect(signUpRes.user.fullName).toBe('&lt;b&gt;Arjun Verma&lt;/b&gt;');

    const updatedLoc = await supabaseService.updateLocation('Lahore (Gulberg)', 31.5204, 74.3587);
    expect(updatedLoc.location.name).toBe('Lahore (Gulberg)');

    const updatedHousehold = await supabaseService.updateHouseholdProfile({
      ...updatedLoc.household,
      hasInfants: true,
    });
    expect(updatedHousehold.household.hasInfants).toBe(true);

    const magicRes = await supabaseService.signInWithMagicLink('arjun@example.com');
    expect(magicRes.success).toBe(true);
    expect(magicRes.message).toContain('arjun@example.com');

    await supabaseService.signOut();
    expect(supabaseService.getUserProfile().isDemoUser).toBe(true);
    expect(localStorage.getItem('aeropulse_profile')).toBeNull();
  });

  it('sanitizes and persists impact action logs', async () => {
    vi.resetModules();
    const { supabaseService } = await import('../services/supabaseService');

    const initialLen = supabaseService.getImpactLogs().length;
    const created = await supabaseService.logImpactAction({
      actionType: 'transit',
      title: '  <script>x()</script>Rode Metro Rail  ',
      category: 'transit',
      co2SavedKg: 4.8,
      pm25AvoidedUg: 1450,
    });

    expect(created.title).toBe('Rode Metro Rail');
    expect(supabaseService.getImpactLogs()).toHaveLength(initialLen + 1);
    expect(JSON.parse(localStorage.getItem('aeropulse_impact_logs') || '[]')[0].title).toBe('Rode Metro Rail');
  });

  it('enforces 1-vote-per-citizen Sybil protection and 3/hr report rate limit', async () => {
    vi.resetModules();
    const { supabaseService } = await import('../services/supabaseService');

    const firstVote = await supabaseService.upvoteCommunityReport('rep_1');
    expect(firstVote).toEqual({ success: true });
    expect(supabaseService.hasVotedOnReport('rep_1')).toBe(true);

    const duplicateVote = await supabaseService.upvoteCommunityReport('rep_1');
    expect(duplicateVote).toEqual({ success: false, alreadyVoted: true });

    // Submit 3 reports (succeeds), 4th blocked by rate limiter
    for (let i = 1; i <= 3; i++) {
      const res = await supabaseService.addCommunityReport({
        locationName: `Zone ${i}`,
        latitude: 28.6,
        longitude: 77.2,
        reportType: 'heavy_idling_traffic',
        description: `Truck idling ${i}`,
        severityLevel: 'severe',
      });
      expect(res.success).toBe(true);
    }

    const blocked = await supabaseService.addCommunityReport({
      locationName: 'Zone 4',
      latitude: 28.6,
      longitude: 77.2,
      reportType: 'garbage_burning',
      description: 'Blocked report',
      severityLevel: 'hazardous',
    });
    expect(blocked.success).toBe(false);
    expect(blocked.error).toContain('Maximum 3 reports allowed per hour');
  });
});
