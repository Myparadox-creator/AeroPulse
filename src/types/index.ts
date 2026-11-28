export interface PollutantDetail {
  value: number;
  unit: string;
  whoLimit: number;
  ratioToWho: number;
  riskDescription: string;
  status: 'safe' | 'moderate' | 'unhealthy' | 'hazardous';
}

export interface PollutantMap {
  pm25: PollutantDetail;
  pm10: PollutantDetail;
  no2: PollutantDetail;
  o3: PollutantDetail;
  so2: PollutantDetail;
  co: PollutantDetail;
}

export interface HourlyForecastItem {
  time: string;
  hour: number;
  pm25: number;
  aqi: number;
  temperature: number;
  humidity: number;
  isSafeVentilationWindow: boolean;
}

export interface ThermalInversionStatus {
  isInversionActive: boolean;
  severity: 'none' | 'moderate' | 'severe';
  explanation: string;
  boundaryLayerHeightMeters: number;
  groundTemperatureC: number;
  inversionStrength: string;
}

export interface AirQualityData {
  aqi: number;
  category: 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  colorHex: string;
  dominantPollutant: string;
  healthAdvisory: string;
  inversion: ThermalInversionStatus;
  pollutants: PollutantMap;
  hourlyForecast: HourlyForecastItem[];
  retrievedAt: string;
}

export interface LocationInfo {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface HouseholdProfile {
  hasInfants: boolean;
  hasElderly: boolean;
  hasAsthmaRespiratory: boolean;
  hasPets: boolean;
  dwellingType: 'apartment_high' | 'apartment_mid_ground' | 'standalone_house';
  hasHepaPurifier: boolean;
  cookingFuel: 'induction_electric' | 'piped_gas' | 'lpg_cylinder' | 'biomass';
  commuteMode: 'metro_electric_rail' | 'bus_transit' | 'carpool_ev' | 'solo_ice_car' | 'walking_cycling';
  workStyle: 'remote_home' | 'hybrid' | 'outdoor_field' | 'daily_commute';
}

export interface RoutineSlot {
  id: string;
  timeRange: string;
  activity: string;
  exposureRisk: 'low' | 'moderate' | 'high' | 'extreme';
  lowEmissionAlternative: string;
  indoorProtectionAction: string;
  directImpactMetric: string;
  co2SavedKg: number;
  pm25AvoidedUg: number;
  adopted: boolean;
}

export interface DailyRoutine {
  id: string;
  date: string;
  locationName: string;
  aqi: number;
  category: string;
  summary: string;
  slots: RoutineSlot[];
  totalCo2SavedKg: number;
  totalPm25AvoidedUg: number;
  createdAt: string;
}

export interface IaqCalculation {
  roomName: string;
  roomAreaSqft: number;
  ceilingHeightFt: number;
  roomVolumeCuFt: number;
  targetAch: number;
  cadrCfmRequired: number;
  cadrM3hRequired: number;
  corsiRosenthalConfig: {
    filtersRequired: number;
    filterRating: string;
    fanSpecs: string;
    noiseLevelDb: number;
    estimatedCostUsd: number;
  };
  flashVentilationWindow: string;
}

export interface CommunityReport {
  id: string;
  locationName: string;
  latitude: number;
  longitude: number;
  reportType: 'stubble_burning' | 'garbage_burning' | 'heavy_idling_traffic' | 'clean_air_shelter' | 'dust_construction';
  description: string;
  severityLevel: 'moderate' | 'severe' | 'hazardous' | 'clean_oasis';
  upvotes: number;
  verified: boolean;
  timestamp: string;
}

export interface ImpactLog {
  id: string;
  actionType: string;
  title: string;
  category: 'transit' | 'indoor_air' | 'energy' | 'advocacy';
  co2SavedKg: number;
  pm25AvoidedUg: number;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  location: LocationInfo;
  household: HouseholdProfile;
  isDemoUser: boolean;
}
