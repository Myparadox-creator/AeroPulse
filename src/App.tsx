import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { NavigationTabs, ActiveTab } from './components/NavigationTabs';
import { AqiGauge } from './components/CommandCenter/AqiGauge';
import { InversionAlert } from './components/CommandCenter/InversionAlert';
import { PollutantGrid } from './components/CommandCenter/PollutantGrid';
import { HourlyForecastChart } from './components/CommandCenter/HourlyForecastChart';
import { RoutinePlanner } from './components/RoutinePlanner/RoutinePlanner';
import { IaqLab } from './components/IaqLab/IaqLab';
import { ImpactDashboard } from './components/ImpactDashboard/ImpactDashboard';
import { CommunityWatch } from './components/CommunityWatch/CommunityWatch';
import { AetherAiDrawer } from './components/AetherAiDrawer/AetherAiDrawer';
import { AuthModal } from './components/Modals/AuthModal';
import { SettingsModal } from './components/Modals/SettingsModal';
import { LandingPage } from './components/LandingPage/LandingPage';
import { AuthPage } from './components/AuthPage/AuthPage';

import { 
  AirQualityData, 
  LocationInfo, 
  UserProfile, 
  HouseholdProfile, 
  RoutineSlot, 
  ImpactLog, 
  CommunityReport 
} from './types';
import { fetchLiveAirQuality, POPULAR_CITIES } from './services/airQualityService';
import { supabaseService } from './services/supabaseService';
import { 
  CheckCircle2, 
  AlertCircle, 
  Wind, 
  Database, 
  Sparkles, 
  ShieldAlert, 
  Info,
  ExternalLink 
} from 'lucide-react';

export const App: React.FC = () => {
  // Navigation View: 'landing', 'auth', or 'app'
  const [viewMode, setViewMode] = useState<'landing' | 'auth' | 'app'>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'signin' | 'signup'>('signin');

  const handleOpenAuthPage = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthInitialMode(mode);
    setViewMode('auth');
  };

  // Application State
  const [activeTab, setActiveTab] = useState<ActiveTab>('command_center');
  const [currentLocation, setCurrentLocation] = useState<LocationInfo>(POPULAR_CITIES[0]);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [isLoadingAq, setIsLoadingAq] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => supabaseService.getUserProfile());
  const [impactLogs, setImpactLogs] = useState<ImpactLog[]>(() => supabaseService.getImpactLogs());
  const [communityReports, setCommunityReports] = useState<CommunityReport[]>(() => supabaseService.getCommunityReports());

  // Drawer & Modal States
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch AQI whenever location changes
  const loadAirQuality = async (lat: number, lon: number) => {
    setIsLoadingAq(true);
    try {
      const data = await fetchLiveAirQuality(lat, lon);
      setAirQuality(data);
    } catch (err) {
      console.error('Failed to load air quality:', err);
    } finally {
      setIsLoadingAq(false);
    }
  };

  useEffect(() => {
    loadAirQuality(currentLocation.latitude, currentLocation.longitude);
  }, [currentLocation]);

  const handleSelectLocation = async (loc: LocationInfo) => {
    setCurrentLocation(loc);
    const updated = await supabaseService.updateLocation(loc.name, loc.latitude, loc.longitude);
    setUserProfile(updated);
    showToast(`Telemetry locked to ${loc.name}`);
  };

  const handleUpdateHousehold = async (household: HouseholdProfile) => {
    const updated = await supabaseService.updateHouseholdProfile(household);
    setUserProfile(updated);
    showToast('Household vulnerability parameters updated in Supabase');
  };

  const handleActionAdopted = async (slot: RoutineSlot) => {
    const newLog = await supabaseService.logImpactAction({
      actionType: 'routine_choice',
      title: slot.lowEmissionAlternative,
      category: 'transit',
      co2SavedKg: slot.co2SavedKg,
      pm25AvoidedUg: slot.pm25AvoidedUg
    });
    setImpactLogs(prev => [newLog, ...prev]);
    showToast(`Adopted! Saved ${slot.co2SavedKg} kg CO2 & spared ${slot.pm25AvoidedUg} ug PM2.5 lung exposure`);
  };

  const handleLogNewAction = async (action: Omit<ImpactLog, 'id' | 'timestamp'>) => {
    const newLog = await supabaseService.logImpactAction(action);
    setImpactLogs(prev => [newLog, ...prev]);
    showToast(`Action recorded in Supabase impact logs: +${action.co2SavedKg} kg CO2 saved`);
  };

  const handleAddCommunityReport = async (report: Omit<CommunityReport, 'id' | 'upvotes' | 'verified' | 'timestamp'>) => {
    const result = await supabaseService.addCommunityReport(report);
    if (result.success && result.report) {
      setCommunityReports(prev => [result.report!, ...prev]);
      showToast('Citizen report broadcasted to community watch registry');
    } else {
      showToast(result.error || 'Failed to submit report');
    }
  };

  const handleUpvoteReport = async (id: string) => {
    const res = await supabaseService.upvoteCommunityReport(id);
    if (res.alreadyVoted) {
      showToast('Audit Constraint: You have already verified this report.');
    } else if (res.success) {
      setCommunityReports(supabaseService.getCommunityReports());
      showToast('Credibility upvote recorded (Sybil audit verified)');
    }
  };

  const handleSignOut = async () => {
    await supabaseService.signOut();
    setUserProfile(supabaseService.getUserProfile());
    setIsAuthOpen(false);
    setViewMode('landing');
    showToast('Signed out successfully. Session terminated.');
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {viewMode === 'landing' ? (
        <LandingPage
          onLaunchApp={() => setViewMode('app')}
          onOpenAuthPage={handleOpenAuthPage}
        />
      ) : viewMode === 'auth' ? (
        <AuthPage
          initialMode={authInitialMode}
          onBackToLanding={() => setViewMode('landing')}
          onAuthSuccess={(user) => {
            setUserProfile(user);
            setViewMode('app');
            showToast(`Authenticated as ${user.fullName}. Command center unlocked.`);
          }}
          onLaunchDemo={() => {
            setViewMode('app');
            showToast('Entered in Guest / Demo mode.');
          }}
        />
      ) : (
        <>
          {/* Persistent App Header */}
          <Header
            currentLocation={currentLocation}
            onSelectLocation={handleSelectLocation}
            airQuality={airQuality}
            userProfile={userProfile}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
            isCopilotOpen={isCopilotOpen}
            onNavigateLanding={() => setViewMode('landing')}
            onQuickSignOut={handleSignOut}
          />

          {/* Navigation Sub-header */}
          <NavigationTabs
            activeTab={activeTab}
            onChangeTab={setActiveTab}
          />

          {/* Main Container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Module 1: Command Center */}
        {activeTab === 'command_center' && (
          <div className="space-y-6 animate-fade-in">
            {airQuality && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <AqiGauge
                    airQuality={airQuality}
                    onRefresh={() => loadAirQuality(currentLocation.latitude, currentLocation.longitude)}
                    isLoading={isLoadingAq}
                  />
                  <InversionAlert
                    inversion={airQuality.inversion}
                  />
                </div>

                <HourlyForecastChart
                  forecast={airQuality.hourlyForecast}
                />

                <PollutantGrid
                  pollutants={airQuality.pollutants}
                />
              </>
            )}
          </div>
        )}

        {/* Module 2: AI Daily Low-Emission Routine Planner */}
        {activeTab === 'ai_routines' && airQuality && (
          <div className="animate-fade-in">
            <RoutinePlanner
              airQuality={airQuality}
              householdProfile={userProfile.household}
              locationName={currentLocation.name}
              onUpdateProfile={handleUpdateHousehold}
              onActionAdopted={handleActionAdopted}
            />
          </div>
        )}

        {/* Module 3: Indoor Air Quality (IAQ) Lab */}
        {activeTab === 'iaq_lab' && (
          <div className="animate-fade-in">
            <IaqLab />
          </div>
        )}

        {/* Module 4: Impact & Choices Engine */}
        {activeTab === 'impact_engine' && (
          <div className="animate-fade-in">
            <ImpactDashboard
              impactLogs={impactLogs}
              onLogNewAction={handleLogNewAction}
            />
          </div>
        )}

        {/* Module 5: Community Smog Watch */}
        {activeTab === 'community_watch' && (
          <div className="animate-fade-in">
            <CommunityWatch
              reports={communityReports}
              onAddReport={handleAddCommunityReport}
              onUpvoteReport={handleUpvoteReport}
              currentLocationName={currentLocation.name}
            />
          </div>
        )}

      </main>

      {/* Persistent Aether AI Drawer */}
      <AetherAiDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        airQuality={airQuality}
        householdProfile={userProfile.household}
        locationName={currentLocation.name}
      />

      {/* Supabase Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={userProfile}
        onUserChanged={(u) => {
          setUserProfile(u);
          showToast(`Welcome back, ${u.fullName}`);
        }}
        onSignOut={handleSignOut}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onCredentialsUpdated={() => {
          showToast('Credentials updated. System re-initialized.');
        }}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl glass-panel border-cyan-500/40 text-cyan-200 text-xs shadow-2xl flex items-center gap-3 animate-slide-up">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-obsidian-950 py-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-200">AeroPulse AI</span>
            <span>— Urban Smog & Clean Air Resilience Platform</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
            <span>SUPABASE POSTGRES RLS ACTIVE</span>
            <span>OPEN-METEO HIGH-PRECISION API</span>
            <span>GEMINI 1.5 FLASH COGNITIVE ENGINE</span>
          </div>
        </div>
      </footer>
        </>
      )}

    </div>
  );
};

export default App;
