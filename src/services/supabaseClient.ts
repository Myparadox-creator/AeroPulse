import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserProfile, HouseholdProfile, DailyRoutine, CommunityReport, ImpactLog } from '../types';

// Default demo household profile
export const DEFAULT_HOUSEHOLD: HouseholdProfile = {
  hasInfants: false,
  hasElderly: true,
  hasAsthmaRespiratory: true,
  hasPets: false,
  dwellingType: 'apartment_mid_ground',
  hasHepaPurifier: true,
  cookingFuel: 'induction_electric',
  commuteMode: 'metro_electric_rail',
  workStyle: 'hybrid'
};

export const DEFAULT_USER: UserProfile = {
  id: 'usr_demo_7701',
  email: 'citizen@aeropulse.org',
  fullName: 'Arjun Verma',
  location: {
    name: 'Delhi-NCR (Anand Vihar)',
    country: 'India',
    latitude: 28.6469,
    longitude: 77.3160
  },
  household: DEFAULT_HOUSEHOLD,
  isDemoUser: true
};

// Initial community reports for realism
export const INITIAL_COMMUNITY_REPORTS: CommunityReport[] = [
  {
    id: 'rep_1',
    locationName: 'East Delhi Industrial Corridor',
    latitude: 28.651,
    longitude: 77.320,
    reportType: 'heavy_idling_traffic',
    description: 'Severe diesel truck congestion at toll border; localized PM2.5 spiking above 650 ug/m3. Avoid cycling or rolling windows down.',
    severityLevel: 'hazardous',
    upvotes: 42,
    verified: true,
    timestamp: '25 mins ago'
  },
  {
    id: 'rep_2',
    locationName: 'Central District Public Library',
    latitude: 28.625,
    longitude: 77.218,
    reportType: 'clean_air_shelter',
    description: 'Civic clean air shelter operational. Dual-stage MERV 16 + HEPA system active. Indoor PM2.5 reading is 18 ug/m3. Open to all residents.',
    severityLevel: 'clean_oasis',
    upvotes: 89,
    verified: true,
    timestamp: '1 hour ago'
  },
  {
    id: 'rep_3',
    locationName: 'North Ring Road Construction Zone',
    latitude: 28.680,
    longitude: 77.230,
    reportType: 'dust_construction',
    description: 'Uncovered flyover concrete demolition without water misting cannon. Visible dust plume drifting southwest.',
    severityLevel: 'severe',
    upvotes: 19,
    verified: false,
    timestamp: '2 hours ago'
  }
];

export const INITIAL_IMPACT_LOGS: ImpactLog[] = [
  {
    id: 'imp_1',
    actionType: 'transit',
    title: 'Switched Solo Car Commute to Metro Electric Rail',
    category: 'transit',
    co2SavedKg: 4.8,
    pm25AvoidedUg: 1450.0,
    timestamp: 'Today at 08:45 AM'
  },
  {
    id: 'imp_2',
    actionType: 'indoor_air',
    title: 'Operated Corsi-Rosenthal Box on Continuous Low Speed',
    category: 'indoor_air',
    co2SavedKg: 0.9,
    pm25AvoidedUg: 3200.0,
    timestamp: 'Today at 10:30 AM'
  },
  {
    id: 'imp_3',
    actionType: 'energy',
    title: 'Used Induction Cooktop instead of Gas Burner with Exhaust',
    category: 'energy',
    co2SavedKg: 1.2,
    pm25AvoidedUg: 780.0,
    timestamp: 'Yesterday at 07:15 PM'
  }
];

// Helper to check Supabase configuration
class SupabaseServiceManager {
  private client: SupabaseClient | null = null;
  private url: string = '';
  private anonKey: string = '';
  private isConfigured: boolean = false;

  constructor() {
    this.loadCredentials();
  }

  public loadCredentials(): void {
    const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    const localUrl = localStorage.getItem('aeropulse_supabase_url') || '';
    const localKey = localStorage.getItem('aeropulse_supabase_key') || '';

    this.url = localUrl || envUrl;
    this.anonKey = localKey || envKey;

    if (this.url && this.anonKey && this.url.startsWith('https://')) {
      try {
        this.client = createClient(this.url, this.anonKey);
        this.isConfigured = true;
      } catch (err) {
        console.error('Failed to initialize Supabase client:', err);
        this.client = null;
        this.isConfigured = false;
      }
    } else {
      this.client = null;
      this.isConfigured = false;
    }
  }

  public setCredentials(url: string, key: string) {
    localStorage.setItem('aeropulse_supabase_url', url);
    localStorage.setItem('aeropulse_supabase_key', key);
    this.loadCredentials();
  }

  public clearCredentials() {
    localStorage.removeItem('aeropulse_supabase_url');
    localStorage.removeItem('aeropulse_supabase_key');
    this.loadCredentials();
  }

  public getClient(): SupabaseClient | null {
    return this.client;
  }

  public hasRealBackend(): boolean {
    return this.isConfigured;
  }

  public getCredentials() {
    return { url: this.url, key: this.anonKey };
  }
}

export const supabaseManager = new SupabaseServiceManager();
