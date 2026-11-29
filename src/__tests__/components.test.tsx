import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LandingPage } from '../components/LandingPage/LandingPage';
import { AqiGauge } from '../components/CommandCenter/AqiGauge';
import { PollutantGrid } from '../components/CommandCenter/PollutantGrid';
import { HourlyForecastChart } from '../components/CommandCenter/HourlyForecastChart';
import { IaqLab } from '../components/IaqLab/IaqLab';
import { ImpactDashboard } from '../components/ImpactDashboard/ImpactDashboard';
import { CommunityWatch } from '../components/CommunityWatch/CommunityWatch';
import { getFallbackAirQuality } from '../services/airQualityService';
import { INITIAL_COMMUNITY_REPORTS, INITIAL_IMPACT_LOGS } from '../services/supabaseClient';
import * as airQualityModule from '../services/airQualityService';
import App from '../App';

describe('AeroPulse UI & Workflow Integration Tests', () => {
  it('LandingPage updates diurnal simulator and annual dividend calculator dynamically', async () => {
    const user = userEvent.setup();
    const onLaunchApp = vi.fn();
    const onOpenAuthPage = vi.fn();

    render(<LandingPage onLaunchApp={onLaunchApp} onOpenAuthPage={onOpenAuthPage} />);

    // Initial 07:00 AM severe inversion trap
    expect(screen.getByText('385')).toBeInTheDocument();
    expect(screen.getByText('Severe Inversion Trap')).toBeInTheDocument();

    // Drag diurnal simulation slider to 15:00 PM
    const sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0], { target: { value: '15' } });
    expect(screen.getByText('142')).toBeInTheDocument();
    expect(screen.getByText('Convective Dispersion')).toBeInTheDocument();

    // Adjust household members & commute distance sliders + cooking fuel
    fireEvent.change(sliders[1], { target: { value: '6' } });
    fireEvent.change(sliders[2], { target: { value: '40' } });
    await user.click(screen.getByRole('button', { name: /Electric Induction Cooktop/i }));
    expect(screen.getByText('45,200')).toBeInTheDocument();
    expect(screen.getByText('1,042')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Launch Command Center/i }));
    expect(onLaunchApp).toHaveBeenCalledTimes(1);
  });

  it('CommandCenter widgets render AQI gauge, open clinical dossier modal, and show forecast tooltip', async () => {
    const user = userEvent.setup();
    const aqData = getFallbackAirQuality(28.6469, 77.316);
    const onRefresh = vi.fn();

    render(
      <>
        <AqiGauge airQuality={aqData} onRefresh={onRefresh} isLoading={false} />
        <HourlyForecastChart forecast={aqData.hourlyForecast} />
        <PollutantGrid pollutants={aqData.pollutants} />
      </>
    );

    expect(screen.getByText(String(aqData.aqi))).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Sync Feed/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);

    // Click PM2.5 pollutant card to open Clinical Rationale Dossier
    await user.click(screen.getByText('Fine Particles'));
    expect(screen.getByText(/Physiological & Clinical Mechanism:/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Close Technical Dossier/i }));
    expect(screen.queryByText(/Physiological & Clinical Mechanism:/i)).not.toBeInTheDocument();
  });

  it('IaqLab recalculates CADR and switches Corsi-Rosenthal blueprint steps', async () => {
    const user = userEvent.setup();
    render(<IaqLab />);

    expect(screen.getByText('180')).toBeInTheDocument();
    const sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0], { target: { value: '450' } });
    fireEvent.change(sliders[1], { target: { value: '10.5' } });
    expect(screen.getByText('394')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Step 3/i }));
    expect(screen.getByText(/Fan Placement & Shroud Addition/i)).toBeInTheDocument();
    expect(screen.getByText(/increasing clean air output \(CADR\) by 40%/i)).toBeInTheDocument();
  });

  it('ImpactDashboard and CommunityWatch log actions, open report modal, and trigger callbacks', async () => {
    const user = userEvent.setup();
    const onLogNewAction = vi.fn();
    const onAddReport = vi.fn();
    const onUpvoteReport = vi.fn();

    render(
      <>
        <ImpactDashboard impactLogs={INITIAL_IMPACT_LOGS} onLogNewAction={onLogNewAction} />
        <CommunityWatch
          reports={INITIAL_COMMUNITY_REPORTS}
          onAddReport={onAddReport}
          onUpvoteReport={onUpvoteReport}
          currentLocationName="Delhi-NCR (Anand Vihar)"
        />
      </>
    );

    // Quick log metro trip
    await user.click(screen.getByRole('button', { name: /Log Metro Trip/i }));
    expect(onLogNewAction).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Took Metro Rail instead of Solo Car',
        co2SavedKg: 4.8,
        pm25AvoidedUg: 1450,
      })
    );

    // Custom action form
    await user.click(screen.getByRole('button', { name: /Custom Action Log/i }));
    await user.type(screen.getByPlaceholderText(/What action did you take/i), 'Wore N95 mask on commute');
    await user.click(screen.getByRole('button', { name: /Commit to Supabase/i }));
    expect(onLogNewAction).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: 'Wore N95 mask on commute' })
    );

    // Upvote first community report
    await user.click(screen.getByRole('button', { name: '42' }));
    expect(onUpvoteReport).toHaveBeenCalledWith('rep_1');

    // Open and submit Report Pollution Hotspot modal
    await user.click(screen.getByRole('button', { name: /Report Pollution Hotspot/i }));
    await user.type(
      screen.getByPlaceholderText(/Describe smoke color, wind direction/i),
      'Dense waste smoke near flyover'
    );
    await user.click(screen.getByRole('button', { name: /Broadcast Citizen Alert to Supabase/i }));
    expect(onAddReport).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'Dense waste smoke near flyover',
        severityLevel: 'severe',
      })
    );
  });

  it('App navigates Landing -> Auth -> Demo Dashboard -> Routine Planner -> Aether AI Copilot', async () => {
    const user = userEvent.setup();
    const fallbackAq = getFallbackAirQuality(28.6469, 77.316);
    vi.spyOn(airQualityModule, 'fetchLiveAirQuality').mockResolvedValue(fallbackAq);

    render(<App />);

    // Enter Auth page from Landing, then launch Guest / Demo mode
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText(/Begin Your Family's/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Skip to Demo/i }));

    await waitFor(() => {
      expect(screen.getByText('Air Quality Index (AQI)')).toBeInTheDocument();
    });

    // Switch to AI Daily Routine tab and generate a schedule
    await user.click(screen.getByRole('button', { name: /AI Daily Routine/i }));
    await user.click(screen.getByRole('button', { name: /Generate Smart Routine/i }));

    await waitFor(() => {
      expect(screen.getByText(/Atmospheric Strategy Summary/i)).toBeInTheDocument();
    });

    // Open Aether AI Copilot drawer and fire a quick prompt
    await user.click(screen.getByRole('button', { name: /Aether AI/i }));
    expect(screen.getByText('Aether AI Copilot')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Is it safe to run my split AC/i }));

    await waitFor(() => {
      expect(screen.getByText(/HVAC and Ventilation Smog Protocol:/i)).toBeInTheDocument();
    });
  });
});
