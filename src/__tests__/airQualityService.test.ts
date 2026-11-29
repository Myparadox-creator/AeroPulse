import { describe, expect, it, vi } from 'vitest';
import {
  calculateUsAqiFromPm25,
  fetchLiveAirQuality,
  getAqiCategory,
  getFallbackAirQuality,
  POPULAR_CITIES,
  searchLocations,
} from '../services/airQualityService';

describe('airQualityService', () => {
  describe('calculateUsAqiFromPm25', () => {
    it('computes accurate US EPA breakpoints across all severity bands', () => {
      expect(calculateUsAqiFromPm25(0)).toBe(0);
      expect(calculateUsAqiFromPm25(12.0)).toBe(50);
      expect(calculateUsAqiFromPm25(35.4)).toBe(100);
      expect(calculateUsAqiFromPm25(55.4)).toBe(150);
      expect(calculateUsAqiFromPm25(150.4)).toBe(200);
      expect(calculateUsAqiFromPm25(250.4)).toBe(300);
      expect(calculateUsAqiFromPm25(350.4)).toBe(400);
      expect(calculateUsAqiFromPm25(500.4)).toBe(500);
    });

    it('caps extreme PM2.5 readings at 800 AQI', () => {
      expect(calculateUsAqiFromPm25(1200)).toBe(800);
    });
  });

  describe('getAqiCategory', () => {
    it('maps AQI scores to US EPA categories and theme colors', () => {
      expect(getAqiCategory(35).category).toBe('Good');
      expect(getAqiCategory(80).category).toBe('Moderate');
      expect(getAqiCategory(135).category).toBe('Unhealthy for Sensitive');
      expect(getAqiCategory(175).category).toBe('Unhealthy');
      expect(getAqiCategory(266).category).toBe('Very Unhealthy');
      expect(getAqiCategory(410).category).toBe('Hazardous');
    });
  });

  describe('getFallbackAirQuality', () => {
    it('returns severe South Asia winter smog baseline for Delhi coordinates', () => {
      const delhi = POPULAR_CITIES[0];
      const data = getFallbackAirQuality(delhi.latitude, delhi.longitude);

      expect(data.pollutants.pm25.value).toBe(284);
      expect(data.inversion.isInversionActive).toBe(true);
      expect(data.inversion.severity).toBe('severe');
      expect(data.hourlyForecast).toHaveLength(24);
      expect(data.hourlyForecast.filter((h) => h.isSafeVentilationWindow).map((h) => h.hour)).toEqual([14, 15]);
    });

    it('returns moderate baseline outside South Asia coordinates', () => {
      const london = POPULAR_CITIES[4];
      const data = getFallbackAirQuality(london.latitude, london.longitude);

      expect(data.pollutants.pm25.value).toBe(48);
      expect(data.inversion.isInversionActive).toBe(false);
      expect(data.inversion.severity).toBe('moderate');
    });
  });

  describe('fetchLiveAirQuality', () => {
    it('parses parallel Open-Meteo APIs, detects severe inversion, and picks golden window', async () => {
      const times = Array.from({ length: 24 }, (_, h) => `2026-11-29T${String(h).padStart(2, '0')}:00`);
      const hourlyPm25 = times.map((_, h) => (h === 14 ? 90 : 210));
      const boundaryHeights = times.map(() => 220);

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            current: {
              pm2_5: 218,
              pm10: 219,
              nitrogen_dioxide: 122,
              ozone: 30,
              sulphur_dioxide: 58,
              carbon_monoxide: 2700,
            },
            hourly: { time: times, pm2_5: hourlyPm25 },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            current: {
              temperature_2m: 11.4,
              relative_humidity_2m: 82,
              wind_speed_10m: 1.5,
            },
            hourly: {
              temperature_2m: times.map(() => 14),
              relative_humidity_2m: times.map(() => 74),
              boundary_layer_height: boundaryHeights,
            },
          }),
        });

      vi.stubGlobal('fetch', fetchMock);

      const result = await fetchLiveAirQuality(31.5204, 74.3587);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(result.aqi).toBe(calculateUsAqiFromPm25(218));
      expect(result.category).toBe('Very Unhealthy');
      expect(result.inversion.isInversionActive).toBe(true);
      expect(result.inversion.severity).toBe('severe');
      expect(result.inversion.boundaryLayerHeightMeters).toBe(220);
      expect(result.pollutants.pm25.ratioToWho).toBe(14.5);
      expect(result.pollutants.co.value).toBe(2.7);

      const goldenHours = result.hourlyForecast
        .filter((h) => h.isSafeVentilationWindow)
        .map((h) => h.hour);
      expect(goldenHours).toEqual([14, 15]);
    });

    it('falls back gracefully when the Open-Meteo API fails', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));

      const result = await fetchLiveAirQuality(28.6469, 77.316);
      expect(result.pollutants.pm25.value).toBe(284);
      expect(result.hourlyForecast).toHaveLength(24);
    });
  });

  describe('searchLocations', () => {
    it('returns empty array for short queries without hitting network', async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      expect(await searchLocations('a')).toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('maps Open-Meteo geocoding results into LocationInfo items', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            results: [
              { name: 'Lahore', admin1: 'Punjab', country: 'Pakistan', latitude: 31.55, longitude: 74.34 },
            ],
          }),
        })
      );

      const results = await searchLocations('Lahore');
      expect(results).toEqual([
        { name: 'Lahore, Punjab', country: 'Pakistan', latitude: 31.55, longitude: 74.34 },
      ]);
    });
  });
});
