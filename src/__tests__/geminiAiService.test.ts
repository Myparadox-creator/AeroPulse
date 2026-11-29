import { describe, expect, it, vi } from 'vitest';
import { getFallbackAirQuality } from '../services/airQualityService';
import { DEFAULT_HOUSEHOLD } from '../services/supabaseClient';

describe('geminiAiService', () => {
  describe('calculateIaqSpecs', () => {
    it('computes 5-ACH CADR requirements and Corsi-Rosenthal config accurately', async () => {
      vi.resetModules();
      const { geminiService } = await import('../services/geminiAiService');

      const stdRoom = geminiService.calculateIaqSpecs(240, 9);
      expect(stdRoom.roomVolumeCuFt).toBe(2160);
      expect(stdRoom.targetAch).toBe(5);
      expect(stdRoom.cadrCfmRequired).toBe(180);
      expect(stdRoom.cadrM3hRequired).toBe(Math.round(180 * 1.699));
      expect(stdRoom.roomName).toBe('Primary Living Room');
      expect(stdRoom.corsiRosenthalConfig.filtersRequired).toBe(4);
      expect(stdRoom.corsiRosenthalConfig.estimatedCostUsd).toBe(42);

      const largeRoom = geminiService.calculateIaqSpecs(450, 10.5);
      expect(largeRoom.cadrCfmRequired).toBe(394);
      expect(largeRoom.roomName).toBe('Open Floor Plan');
      expect(largeRoom.corsiRosenthalConfig.filtersRequired).toBe(4);

      const hall = geminiService.calculateIaqSpecs(600, 10);
      expect(hall.corsiRosenthalConfig.filtersRequired).toBe(5);
      expect(hall.corsiRosenthalConfig.estimatedCostUsd).toBe(55);
    });

    it('clamps extreme room dimensions into valid engineering bounds', async () => {
      vi.resetModules();
      const { geminiService } = await import('../services/geminiAiService');

      const tiny = geminiService.calculateIaqSpecs(10, 4);
      expect(tiny.roomAreaSqft).toBe(50);
      expect(tiny.ceilingHeightFt).toBe(7);
      expect(tiny.roomName).toBe('Bedroom / Nursery');

      const huge = geminiService.calculateIaqSpecs(5000, 25);
      expect(huge.roomAreaSqft).toBe(2000);
      expect(huge.ceilingHeightFt).toBe(16);
    });
  });

  describe('generateSmartRoutine', () => {
    it('generates a 4-slot environmental heuristic routine when no API key is configured', async () => {
      vi.resetModules();
      const { geminiService } = await import('../services/geminiAiService');
      const aqi = getFallbackAirQuality(28.6469, 77.316);

      const routine = await geminiService.generateSmartRoutine(
        aqi,
        { ...DEFAULT_HOUSEHOLD, commuteMode: 'solo_ice_car', cookingFuel: 'piped_gas' },
        'Delhi-NCR (Anand Vihar)'
      );

      expect(routine.locationName).toBe('Delhi-NCR (Anand Vihar)');
      expect(routine.slots).toHaveLength(4);
      expect(routine.slots[0].lowEmissionAlternative).toContain('Metro Rail / Carpool');
      expect(routine.slots[1].lowEmissionAlternative).toContain('induction electric burner');
      expect(routine.totalCo2SavedKg).toBe(8.2);
      expect(routine.totalPm25AvoidedUg).toBe(6050);
    });

    it('uses live Gemini API response when key is configured and falls back on error', async () => {
      vi.resetModules();
      const { geminiService } = await import('../services/geminiAiService');
      geminiService.setApiKey('AIzaSyTestKeyLongEnough12345');

      const aqi = getFallbackAirQuality(31.5204, 74.3587);
      const mockPayload = {
        summary: 'Custom Gemini protocol for severe haze.',
        slots: [
          {
            timeRange: '07:00 - 09:00 AM',
            activity: 'Morning Commute',
            exposureRisk: 'extreme',
            lowEmissionAlternative: 'Take electric metro',
            indoorProtectionAction: 'Run MERV 13 box fan',
            directImpactMetric: 'Saves 4.0 kg CO2',
            co2SavedKg: 4.0,
            pm25AvoidedUg: 1500,
          },
        ],
      };

      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: JSON.stringify(mockPayload) }] } }],
          }),
        })
      );

      const liveRoutine = await geminiService.generateSmartRoutine(aqi, DEFAULT_HOUSEHOLD, 'Lahore (Gulberg)');
      expect(liveRoutine.summary).toBe('Custom Gemini protocol for severe haze.');
      expect(liveRoutine.slots).toHaveLength(1);
      expect(liveRoutine.totalCo2SavedKg).toBe(4);

      // Failure falls back seamlessly to heuristic 4-slot plan
      vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false, status: 503 }));
      const fallbackRoutine = await geminiService.generateSmartRoutine(aqi, DEFAULT_HOUSEHOLD, 'Lahore (Gulberg)');
      expect(fallbackRoutine.slots).toHaveLength(4);
    });
  });

  describe('askSmogCopilot', () => {
    it('returns domain-specific tactical protocols in offline heuristic mode', async () => {
      vi.resetModules();
      const { geminiService } = await import('../services/geminiAiService');
      const aqi = getFallbackAirQuality(28.6469, 77.316);

      const emergency = await geminiService.askSmogCopilot(
        'Emergency protocol for child with asthma at 400 AQI',
        aqi,
        DEFAULT_HOUSEHOLD
      );
      expect(emergency).toContain('Emergency High-Smog Health Directive');
      expect(emergency).toContain('Clean Room');

      const diy = await geminiService.askSmogCopilot(
        'How do I build a DIY Corsi-Rosenthal purifier?',
        aqi,
        DEFAULT_HOUSEHOLD
      );
      expect(diy).toContain('Corsi-Rosenthal Box Construction Blueprint');
      expect(diy).toContain('14-inch circular cardboard ring');

      const hvac = await geminiService.askSmogCopilot(
        'Is it safe to run my split AC right now?',
        aqi,
        DEFAULT_HOUSEHOLD
      );
      expect(hvac).toContain('HVAC and Ventilation Smog Protocol');
      expect(hvac).toContain('1:30 PM and 3:00 PM');
    });
  });
});
