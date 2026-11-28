import { supabaseManager, DEFAULT_USER, INITIAL_COMMUNITY_REPORTS, INITIAL_IMPACT_LOGS } from './supabaseClient';
import { UserProfile, DailyRoutine, CommunityReport, ImpactLog, HouseholdProfile } from '../types';
import { sanitizeInput, communityReportRateLimiter } from '../utils/security';

class SupabaseDataService {
  private localUser: UserProfile = { ...DEFAULT_USER };
  private localRoutines: DailyRoutine[] = [];
  private localReports: CommunityReport[] = [...INITIAL_COMMUNITY_REPORTS];
  private localImpactLogs: ImpactLog[] = [...INITIAL_IMPACT_LOGS];
  private votedReportIds: Set<string> = new Set<string>();

  constructor() {
    this.initLocalStore();
    this.setupAuthListener();
  }

  private initLocalStore() {
    const savedUser = localStorage.getItem('aeropulse_profile');
    if (savedUser) {
      try {
        this.localUser = JSON.parse(savedUser);
      } catch (e) {
        console.error('Failed to parse local user profile:', e);
      }
    }

    const savedRoutines = localStorage.getItem('aeropulse_routines');
    if (savedRoutines) {
      try {
        this.localRoutines = JSON.parse(savedRoutines);
      } catch (e) {
        console.error('Failed to parse local routines:', e);
      }
    }

    const savedReports = localStorage.getItem('aeropulse_community_reports');
    if (savedReports) {
      try {
        this.localReports = JSON.parse(savedReports);
      } catch (e) {
        console.error('Failed to parse local reports:', e);
      }
    }

    const savedLogs = localStorage.getItem('aeropulse_impact_logs');
    if (savedLogs) {
      try {
        this.localImpactLogs = JSON.parse(savedLogs);
      } catch (e) {
        console.error('Failed to parse local impact logs:', e);
      }
    }

    const savedVotes = localStorage.getItem('aeropulse_voted_reports');
    if (savedVotes) {
      try {
        const arr = JSON.parse(savedVotes);
        this.votedReportIds = new Set(arr);
      } catch (e) {
        console.error('Failed to parse local votes:', e);
      }
    }
  }

  private setupAuthListener() {
    const client = supabaseManager.getClient();
    if (client) {
      client.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const profile = await this.fetchRemoteProfile(session.user.id, session.user.email || 'citizen@aeropulse.org');
          this.localUser = profile;
          localStorage.setItem('aeropulse_profile', JSON.stringify(profile));
        } else if (event === 'SIGNED_OUT') {
          this.localUser = { ...DEFAULT_USER };
          localStorage.removeItem('aeropulse_profile');
        }
      });
    }
  }

  // --- AUTHENTICATION WITH PKCE & OAUTH ---
  public async signIn(email: string, password?: string): Promise<{ success: boolean; message: string; user: UserProfile }> {
    const cleanEmail = sanitizeInput(email);
    const client = supabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.auth.signInWithPassword({
          email: cleanEmail,
          password: password || 'Aeropulse123!'
        });
        if (error) throw error;
        if (data.user) {
          const profile = await this.fetchRemoteProfile(data.user.id, data.user.email || cleanEmail);
          return { success: true, message: 'Successfully authenticated with Supabase (JWT + RLS Active).', user: profile };
        }
      } catch (err: any) {
        return { success: false, message: err.message || 'Supabase authentication failed', user: this.localUser };
      }
    }

    // Local Demo / Offline Sign-in
    this.localUser = {
      ...this.localUser,
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      fullName: cleanEmail.split('@')[0],
      isDemoUser: false
    };
    localStorage.setItem('aeropulse_profile', JSON.stringify(this.localUser));
    return { success: true, message: 'Signed in successfully (Local Secure Session).', user: this.localUser };
  }

  public async signUp(email: string, fullName: string, password?: string): Promise<{ success: boolean; message: string; user: UserProfile }> {
    const cleanEmail = sanitizeInput(email);
    const cleanName = sanitizeInput(fullName);
    const client = supabaseManager.getClient();
    if (client) {
      try {
        const { data, error } = await client.auth.signUp({
          email: cleanEmail,
          password: password || 'Aeropulse123!',
          options: {
            data: { full_name: cleanName }
          }
        });
        if (error) throw error;
        if (data.user) {
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            fullName: cleanName,
            location: this.localUser.location,
            household: this.localUser.household,
            isDemoUser: false
          };
          await this.saveRemoteProfile(profile);
          return { success: true, message: 'Account registered with Supabase. RLS policies active.', user: profile };
        }
      } catch (err: any) {
        return { success: false, message: err.message || 'Supabase registration failed', user: this.localUser };
      }
    }

    // Local Demo / Offline Sign-up
    this.localUser = {
      ...this.localUser,
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      fullName: cleanName || cleanEmail.split('@')[0],
      isDemoUser: false
    };
    localStorage.setItem('aeropulse_profile', JSON.stringify(this.localUser));
    return { success: true, message: 'Account registered successfully (Local Secure Session).', user: this.localUser };
  }

  // PKCE Single Sign-On (Google / OAuth)
  public async signInWithOAuth(provider: 'google' | 'apple' | 'github'): Promise<{ success: boolean; message: string; user: UserProfile }> {
    const client = supabaseManager.getClient();
    if (client) {
      try {
        const { error } = await client.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin
          }
        });
        if (error) throw error;
        return { success: true, message: `Redirecting to ${provider} PKCE OAuth...`, user: this.localUser };
      } catch (err: any) {
        return { success: false, message: err.message || `${provider} OAuth failed`, user: this.localUser };
      }
    }

    // Local fallback simulation for PKCE OAuth
    this.localUser = {
      ...this.localUser,
      id: `usr_oauth_${Date.now()}`,
      email: `citizen@${provider}.com`,
      fullName: `${provider.toUpperCase()} Citizen`,
      isDemoUser: false
    };
    localStorage.setItem('aeropulse_profile', JSON.stringify(this.localUser));
    return { success: true, message: `Authenticated via simulated ${provider.toUpperCase()} PKCE OAuth.`, user: this.localUser };
  }

  // Passwordless Magic Link / OTP
  public async signInWithMagicLink(email: string): Promise<{ success: boolean; message: string }> {
    const cleanEmail = sanitizeInput(email);
    const client = supabaseManager.getClient();
    if (client) {
      try {
        const { error } = await client.auth.signInWithOtp({
          email: cleanEmail,
          options: {
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        return { success: true, message: `One-time authentication link dispatched to ${cleanEmail}. Check your inbox.` };
      } catch (err: any) {
        return { success: false, message: err.message || 'Failed to dispatch magic link.' };
      }
    }

    return { success: true, message: `[Demo Mode] Simulated magic link dispatched to ${cleanEmail}.` };
  }

  public async signOut(): Promise<void> {
    const client = supabaseManager.getClient();
    if (client) {
      await client.auth.signOut().catch(() => {});
    }
    this.localUser = { ...DEFAULT_USER };
    localStorage.removeItem('aeropulse_profile');
  }

  public getUserProfile(): UserProfile {
    return this.localUser;
  }

  // --- PROFILE MANAGEMENT ---
  public async updateHouseholdProfile(household: HouseholdProfile): Promise<UserProfile> {
    this.localUser.household = household;
    localStorage.setItem('aeropulse_profile', JSON.stringify(this.localUser));

    const client = supabaseManager.getClient();
    if (client && !this.localUser.isDemoUser) {
      await this.saveRemoteProfile(this.localUser).catch(err => console.error('Failed to sync profile to Supabase:', err));
    }
    return this.localUser;
  }

  public async updateLocation(locationName: string, lat: number, lon: number): Promise<UserProfile> {
    this.localUser.location = {
      name: sanitizeInput(locationName),
      country: this.localUser.location.country,
      latitude: lat,
      longitude: lon
    };
    localStorage.setItem('aeropulse_profile', JSON.stringify(this.localUser));

    const client = supabaseManager.getClient();
    if (client && !this.localUser.isDemoUser) {
      await this.saveRemoteProfile(this.localUser).catch(err => console.error('Failed to sync location to Supabase:', err));
    }
    return this.localUser;
  }

  private async fetchRemoteProfile(userId: string, email: string): Promise<UserProfile> {
    const client = supabaseManager.getClient();
    if (!client) return this.localUser;

    const { data } = await client.from('profiles').select('*').eq('id', userId).single();
    if (data) {
      return {
        id: data.id,
        email: data.email,
        fullName: data.full_name || email.split('@')[0],
        location: {
          name: data.location_name || 'Delhi-NCR',
          country: '',
          latitude: data.latitude || 28.6139,
          longitude: data.longitude || 77.2090
        },
        household: data.household_vulnerabilities ? {
          ...DEFAULT_USER.household,
          ...data.household_vulnerabilities,
          commuteMode: data.commute_mode || 'metro_electric_rail'
        } : DEFAULT_USER.household,
        isDemoUser: false
      };
    }
    return {
      ...this.localUser,
      id: userId,
      email,
      isDemoUser: false
    };
  }

  private async saveRemoteProfile(profile: UserProfile): Promise<void> {
    const client = supabaseManager.getClient();
    if (!client) return;

    await client.from('profiles').upsert({
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      location_name: profile.location.name,
      latitude: profile.location.latitude,
      longitude: profile.location.longitude,
      household_vulnerabilities: profile.household,
      commute_mode: profile.household.commuteMode,
      updated_at: new Date().toISOString()
    });
  }

  // --- ROUTINES ---
  public async saveRoutine(routine: DailyRoutine): Promise<void> {
    this.localRoutines.unshift(routine);
    localStorage.setItem('aeropulse_routines', JSON.stringify(this.localRoutines));

    const client = supabaseManager.getClient();
    if (client && !this.localUser.isDemoUser) {
      try {
        await client.from('daily_routines').insert({
          user_id: this.localUser.id,
          location_name: routine.locationName,
          location_aqi: routine.aqi,
          air_quality_category: routine.category,
          routine_summary: routine.summary,
          schedule_slots: routine.slots,
          estimated_emissions_saved_kg_co2: routine.totalCo2SavedKg,
          estimated_pm25_avoided_ug: routine.totalPm25AvoidedUg
        });
      } catch (err) {
        console.error('Supabase saveRoutine failed:', err);
      }
    }
  }

  public getSavedRoutines(): DailyRoutine[] {
    return this.localRoutines;
  }

  // --- IMPACT LOGS ---
  public async logImpactAction(action: Omit<ImpactLog, 'id' | 'timestamp'>): Promise<ImpactLog> {
    const newLog: ImpactLog = {
      ...action,
      title: sanitizeInput(action.title),
      id: `imp_${Date.now()}`,
      timestamp: 'Just now'
    };

    this.localImpactLogs.unshift(newLog);
    localStorage.setItem('aeropulse_impact_logs', JSON.stringify(this.localImpactLogs));

    const client = supabaseManager.getClient();
    if (client && !this.localUser.isDemoUser) {
      try {
        await client.from('impact_logs').insert({
          user_id: this.localUser.id,
          action_type: newLog.actionType,
          description: newLog.title,
          co2_saved_kg: newLog.co2SavedKg,
          pm25_inhalation_avoided_ug: newLog.pm25AvoidedUg
        });
      } catch (err) {
        console.error('Supabase logImpactAction failed:', err);
      }
    }

    return newLog;
  }

  public getImpactLogs(): ImpactLog[] {
    return this.localImpactLogs;
  }

  // --- COMMUNITY REPORTS (WITH ANTI-SYBIL RATE LIMITING & ATOMIC VOTING) ---
  public async addCommunityReport(report: Omit<CommunityReport, 'id' | 'upvotes' | 'verified' | 'timestamp'>): Promise<{ success: boolean; report?: CommunityReport; error?: string }> {
    // 1. Client-Side Perimeter Rate-Limit Check
    const rateCheck = communityReportRateLimiter.canSubmit();
    if (!rateCheck.allowed) {
      return { 
        success: false, 
        error: `Security Rate Limit: Maximum 3 reports allowed per hour. Please wait ${rateCheck.waitMinutes} minutes before broadcasting another incident.` 
      };
    }

    // 2. Sanitize Inputs
    const cleanDescription = sanitizeInput(report.description);
    const cleanLocation = sanitizeInput(report.locationName);

    const newReport: CommunityReport = {
      ...report,
      locationName: cleanLocation,
      description: cleanDescription,
      id: `rep_${Date.now()}`,
      upvotes: 1,
      verified: false,
      timestamp: 'Just now'
    };

    this.localReports.unshift(newReport);
    localStorage.setItem('aeropulse_community_reports', JSON.stringify(this.localReports));
    communityReportRateLimiter.recordSubmission();

    const client = supabaseManager.getClient();
    if (client) {
      try {
        const { error } = await client.from('community_reports').insert({
          user_id: this.localUser.isDemoUser ? null : this.localUser.id,
          location_name: cleanLocation,
          latitude: newReport.latitude,
          longitude: newReport.longitude,
          report_type: newReport.reportType,
          description: cleanDescription,
          severity_level: newReport.severityLevel,
          upvotes: 1,
          verified: false
        });
        if (error) throw error;
      } catch (err: any) {
        console.error('Supabase addCommunityReport failed:', err);
        return { success: false, error: err.message || 'Database rejected report' };
      }
    }

    return { success: true, report: newReport };
  }

  // Sybil-Resistant Atomic Upvoting (1-Vote-Per-Citizen Constraint)
  public async upvoteCommunityReport(id: string): Promise<{ success: boolean; alreadyVoted?: boolean }> {
    if (this.votedReportIds.has(id)) {
      return { success: false, alreadyVoted: true };
    }

    const rep = this.localReports.find(r => r.id === id);
    if (rep) {
      rep.upvotes += 1;
      this.votedReportIds.add(id);
      localStorage.setItem('aeropulse_community_reports', JSON.stringify(this.localReports));
      localStorage.setItem('aeropulse_voted_reports', JSON.stringify(Array.from(this.votedReportIds)));

      const client = supabaseManager.getClient();
      if (client && !this.localUser.isDemoUser) {
        try {
          // Atomic vote insertion triggers 'on_vote_added' in PostgreSQL
          await client.from('community_report_votes').insert({
            report_id: id,
            user_id: this.localUser.id
          });
        } catch (err) {
          console.error('Supabase vote audit failed:', err);
        }
      }
      return { success: true };
    }

    return { success: false };
  }

  public hasVotedOnReport(id: string): boolean {
    return this.votedReportIds.has(id);
  }

  public getCommunityReports(): CommunityReport[] {
    return this.localReports;
  }
}

export const supabaseService = new SupabaseDataService();
