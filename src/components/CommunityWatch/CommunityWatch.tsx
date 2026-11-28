import React, { useState } from 'react';
import { 
  Users, 
  Megaphone, 
  Shield, 
  ThumbsUp, 
  MapPin, 
  AlertTriangle, 
  Flame, 
  Truck, 
  Building2, 
  CheckCircle2, 
  Plus, 
  X,
  Sparkles
} from 'lucide-react';
import { CommunityReport } from '../../types';
import { supabaseService } from '../../services/supabaseService';

interface CommunityWatchProps {
  reports: CommunityReport[];
  onAddReport: (report: Omit<CommunityReport, 'id' | 'upvotes' | 'verified' | 'timestamp'>) => void;
  onUpvoteReport: (id: string) => void;
  currentLocationName: string;
}

export const CommunityWatch: React.FC<CommunityWatchProps> = ({
  reports,
  onAddReport,
  onUpvoteReport,
  currentLocationName
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportType, setReportType] = useState<CommunityReport['reportType']>('heavy_idling_traffic');
  const [severityLevel, setSeverityLevel] = useState<CommunityReport['severityLevel']>('severe');
  const [locationName, setLocationName] = useState(currentLocationName);
  const [description, setDescription] = useState('');

  const cleanOases = [
    {
      name: 'Delhi Central Public Library (Auditorium Wing)',
      address: 'Near Old Delhi Railway Station, Delhi',
      cadrRating: 'Dual HEPA + Carbon Filtration active (PM2.5: 14 µg/m³)',
      capacity: 'Seating for 350 residents',
      hours: '08:00 AM - 09:00 PM Daily',
      status: 'Open to Public'
    },
    {
      name: 'Kashmere Gate Metro Transit Concourse (Level 2)',
      address: 'Interchange Junction, Delhi',
      cadrRating: 'Electrostatic precipitation industrial scrubbers active',
      capacity: 'Continuous walk-in shelter',
      hours: '05:30 AM - 11:30 PM',
      status: 'Active'
    },
    {
      name: 'Civic Environmental Learning Center',
      address: 'Sector 14 Educational District',
      cadrRating: 'Positive-pressure filtered botanical indoor atrium',
      capacity: 'Dedicated space for children & elderly',
      hours: '09:00 AM - 07:00 PM',
      status: 'High Air Quality'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    onAddReport({
      locationName: locationName.trim() || currentLocationName,
      latitude: 28.6139 + (Math.random() - 0.5) * 0.08,
      longitude: 77.2090 + (Math.random() - 0.5) * 0.08,
      reportType,
      description: description.trim(),
      severityLevel
    });

    setDescription('');
    setIsModalOpen(false);
  };

  const getTypeIcon = (type: CommunityReport['reportType']) => {
    switch (type) {
      case 'stubble_burning':
      case 'garbage_burning':
        return <Flame className="w-4 h-4 text-rose-400" />;
      case 'heavy_idling_traffic':
        return <Truck className="w-4 h-4 text-amber-400" />;
      case 'dust_construction':
        return <Building2 className="w-4 h-4 text-purple-400" />;
      case 'clean_air_shelter':
        return <Shield className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border-white/10 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider bg-purple-950 text-purple-300 border border-purple-800">
                COMMUNITY SMOG SENTINEL
              </span>
              <span className="text-xs text-slate-400 font-mono">
                PEER-VERIFIED ALERTS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Community Air Watch & Clean Oases
            </h2>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Crowdsourced environmental telemetry: report local garbage incineration, illegal diesel idling, and discover public clean-air sanctuaries verified with sub-25 µg/m³ indoor air.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-glow-rose transition-all cursor-pointer shrink-0"
          >
            <Megaphone className="w-4 h-4" />
            <span>Report Pollution Hotspot</span>
          </button>
        </div>
      </div>

      {/* Grid: Live Community Alerts & Clean Air Shelters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Live Citizen Reports */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Live Neighborhood Reports ({reports.length})
            </h3>
            <span className="text-xs font-mono text-slate-400">
              SUPABASE REALTIME SYNC
            </span>
          </div>

          <div className="space-y-3">
            {reports.map((report) => {
              const isOasis = report.severityLevel === 'clean_oasis';
              return (
                <div
                  key={report.id}
                  className={`glass-panel rounded-2xl p-5 border transition-all ${
                    isOasis
                      ? 'border-emerald-500/30 bg-emerald-950/20'
                      : report.severityLevel === 'hazardous'
                      ? 'border-rose-500/40 bg-rose-950/20'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-obsidian-900 border border-white/10 shrink-0">
                        {getTypeIcon(report.reportType)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">
                            {report.locationName}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${
                            isOasis
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : 'bg-rose-950 text-rose-300 border-rose-800'
                          }`}>
                            {report.severityLevel.replace('_', ' ')}
                          </span>
                          {report.verified && (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                              <CheckCircle2 className="w-3 h-3" /> Verified by Sensors
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                          {report.description}
                        </p>
                        <div className="text-[10px] text-slate-500 font-mono mt-2">
                          REPORTED: {report.timestamp}
                        </div>
                      </div>
                    </div>

                    {/* Upvote Button with Sybil Audit Constraint */}
                    {(() => {
                      const hasVoted = supabaseService.hasVotedOnReport(report.id);
                      return (
                        <button
                          onClick={() => onUpvoteReport(report.id)}
                          disabled={hasVoted}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all shrink-0 ${
                            hasVoted
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 opacity-80 cursor-default'
                              : 'glass-panel hover:bg-white/10 border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 cursor-pointer'
                          }`}
                          title={hasVoted ? 'Audited 1-Vote Constraint: You have already verified this report' : 'Upvote Alert Credibility'}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${hasVoted ? 'text-emerald-400' : 'text-cyan-400'}`} />
                          <span>{report.upvotes}</span>
                          {hasVoted && <span className="text-[9px] font-sans font-semibold text-emerald-400 ml-0.5">Voted</span>}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Verified Clean Air Shelters (Oases) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Clean Air Oases
            </h3>
            <span className="text-xs font-mono text-emerald-400">
              FREE ACCESS
            </span>
          </div>

          <div className="space-y-3">
            {cleanOases.map((oasis, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-4 border border-emerald-500/20 space-y-2 group hover:border-emerald-500/40 transition-all"
              >
                <div className="flex items-start justify-between">
                  <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {oasis.name}
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                    {oasis.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                  <span className="truncate">{oasis.address}</span>
                </div>
                <div className="p-2 rounded-lg bg-obsidian-900 border border-white/5 text-[11px] text-emerald-300">
                  {oasis.cadrRating}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                  <span>{oasis.capacity}</span>
                  <span>{oasis.hours}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 text-xs text-slate-300">
            <strong className="text-cyan-300 block mb-1">Are you an institution?</strong>
            Register your filtered library, clinic, or auditorium as a Community Clean Air Oasis during severe inversions.
          </div>
        </div>

      </div>

      {/* Modal: Report Local Pollution Hotspot */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/80 backdrop-blur-md animate-fade-in">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full border-rose-500/30 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Report Local Smog Source
                </h3>
                <p className="text-xs text-slate-400">
                  Alerts nearby families and logs incident into Supabase community watch
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Incident Category
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as CommunityReport['reportType'])}
                  className="w-full bg-obsidian-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="heavy_idling_traffic">Heavy Diesel Truck Idling / Traffic Jam</option>
                  <option value="garbage_burning">Open Trash / Waste Incineration</option>
                  <option value="stubble_burning">Biomass / Agricultural Stubble Fire</option>
                  <option value="dust_construction">Unsuppressed Construction Dust Plume</option>
                  <option value="clean_air_shelter">Clean Air Oasis (Filtered Facility)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Location / Cross-Streets
                </label>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="e.g. Ring Road Underpass, Gate 3"
                  required
                  className="w-full bg-obsidian-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Severity Assessment
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['moderate', 'severe', 'hazardous'] as const).map((sev) => (
                    <button
                      type="button"
                      key={sev}
                      onClick={() => setSeverityLevel(sev)}
                      className={`py-2 rounded-xl text-xs font-mono uppercase font-bold border transition-all cursor-pointer ${
                        severityLevel === sev
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500'
                          : 'bg-obsidian-900 text-slate-500 border-white/10'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Detailed Observations
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe smoke color, wind direction, visible respiratory irritation..."
                  required
                  className="w-full bg-obsidian-900 border border-white/10 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs tracking-wide shadow-glow-rose transition-all cursor-pointer"
              >
                Broadcast Citizen Alert to Supabase
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
