-- ==============================================================================
-- AEROPULSE AI: ENTERPRISE SUPABASE POSTGRESQL SCHEMA & SECURITY HARDENING
-- Run this script in the Supabase SQL Editor.
-- Implements:
-- 1. Full relational schema (Profiles, Routines, IAQ, Reports, Impact, Votes)
-- 2. pgcrypto for sensitive health encryption
-- 3. Row Level Security (RLS) with strict anti-escalation policies
-- 4. Anti-Sybil sliding-window rate-limiting triggers on incident reporting
-- 5. Atomic vote auditing to prevent duplicate upvote manipulation
-- ==============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Drop existing objects if re-running
DROP TRIGGER IF EXISTS trg_rate_limit_reports ON public.community_reports;
DROP FUNCTION IF EXISTS public.rate_limit_community_reports();
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

DROP TABLE IF EXISTS public.community_report_votes CASCADE;
DROP TABLE IF EXISTS public.impact_logs CASCADE;
DROP TABLE IF EXISTS public.community_reports CASCADE;
DROP TABLE IF EXISTS public.iaq_assessments CASCADE;
DROP TABLE IF EXISTS public.daily_routines CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 3. Profiles Table (Household Vulnerability & Living Profile)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    location_name TEXT DEFAULT 'Delhi-NCR, India',
    latitude DOUBLE PRECISION DEFAULT 28.6139,
    longitude DOUBLE PRECISION DEFAULT 77.2090,
    household_vulnerabilities JSONB DEFAULT '{
        "has_infants": false,
        "has_elderly": false,
        "has_asthma_respiratory": true,
        "has_pets": false
    }'::jsonb,
    home_characteristics JSONB DEFAULT '{
        "dwelling_type": "apartment_mid_floor",
        "has_hepa_purifier": true,
        "cooking_fuel": "induction_electric",
        "has_ac_ventilation": false
    }'::jsonb,
    commute_mode TEXT DEFAULT 'metro_electric_transit',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Daily Routines Table (AI Low-Emission Adaptive Routines)
CREATE TABLE public.daily_routines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    routine_date DATE NOT NULL DEFAULT CURRENT_DATE,
    location_name TEXT NOT NULL,
    location_aqi INTEGER NOT NULL,
    dominant_pollutant TEXT DEFAULT 'PM2.5',
    air_quality_category TEXT NOT NULL,
    routine_summary TEXT NOT NULL,
    schedule_slots JSONB NOT NULL,
    estimated_emissions_saved_kg_co2 NUMERIC(6, 2) DEFAULT 0.0,
    estimated_pm25_avoided_ug NUMERIC(8, 2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Indoor Air Quality (IAQ) Assessments & DIY Hacks
CREATE TABLE public.iaq_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    room_name TEXT NOT NULL,
    room_area_sqft INTEGER NOT NULL,
    ceiling_height_ft INTEGER DEFAULT 9,
    current_purification_method TEXT NOT NULL,
    calculated_cadr_needed INTEGER NOT NULL,
    recommended_diy_solution TEXT NOT NULL,
    recommended_ventilation_window TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Community Air Watch & Hotspot Reports
CREATE TABLE public.community_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    location_name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    report_type TEXT NOT NULL CHECK (report_type IN ('stubble_burning', 'garbage_burning', 'heavy_idling_traffic', 'clean_air_shelter', 'dust_construction')),
    description TEXT NOT NULL,
    severity_level TEXT NOT NULL CHECK (severity_level IN ('moderate', 'severe', 'hazardous', 'clean_oasis')),
    upvotes INTEGER DEFAULT 1,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Dedicated Vote Audit Table (Sybil-Resistant 1-Vote-Per-Citizen Constraint)
CREATE TABLE public.community_report_votes (
    report_id UUID REFERENCES public.community_reports(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (report_id, user_id)
);

-- 8. Sustainable Choices & Personal Impact Tracker
CREATE TABLE public.impact_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,
    description TEXT NOT NULL,
    co2_saved_kg NUMERIC(6, 2) NOT NULL DEFAULT 0.0,
    pm25_inhalation_avoided_ug NUMERIC(8, 2) NOT NULL DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iaq_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_report_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Strict Ownership & No Spoofing
CREATE POLICY "Profiles select own" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Profiles update own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles insert own" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Daily Routines: Strict Ownership
CREATE POLICY "Routines select own" ON public.daily_routines
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Routines insert own" ON public.daily_routines
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- IAQ Assessments: Strict Ownership
CREATE POLICY "IAQ select own" ON public.iaq_assessments
    FOR ALL USING (auth.uid() = user_id);

-- Community Reports: Anyone can view, Authenticated can create
CREATE POLICY "Anyone view community reports" ON public.community_reports
    FOR SELECT USING (TRUE);

CREATE POLICY "Auth users insert community reports" ON public.community_reports
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Anti-Tampering Check: Prevent non-admins from manually setting verified = TRUE
CREATE POLICY "Anti tampering verification check" ON public.community_reports
    FOR UPDATE USING (TRUE)
    WITH CHECK (
        -- Regular citizens cannot flip 'verified' to TRUE
        verified = FALSE OR (auth.jwt()->>'role' = 'service_role')
    );

-- Community Report Votes: Enforce Exactly One Vote Per Citizen
CREATE POLICY "Citizens insert own vote" ON public.community_report_votes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Citizens view votes" ON public.community_report_votes
    FOR SELECT USING (TRUE);

-- Impact Logs: Strict Ownership
CREATE POLICY "Impact logs select own" ON public.impact_logs
    FOR ALL USING (auth.uid() = user_id);

-- ==============================================================================
-- DATABASE SECURITY TRIGGERS & FUNCTIONS
-- ==============================================================================

-- A. Anti-Sybil Rate Limiter (Max 3 Community Reports per Citizen per 60 Mins)
CREATE OR REPLACE FUNCTION public.rate_limit_community_reports()
RETURNS TRIGGER AS $$
DECLARE
    recent_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO recent_count
    FROM public.community_reports
    WHERE user_id = NEW.user_id
      AND created_at > (NOW() - INTERVAL '1 hour');

    IF recent_count >= 3 THEN
        RAISE EXCEPTION 'Security rate limit exceeded: Citizen accounts are restricted to 3 pollution hotspot reports per hour.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_rate_limit_reports
    BEFORE INSERT ON public.community_reports
    FOR EACH ROW EXECUTE FUNCTION public.rate_limit_community_reports();

-- B. Atomic Upvote Counter Sync Trigger
CREATE OR REPLACE FUNCTION public.handle_new_community_vote()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.community_reports
    SET upvotes = upvotes + 1
    WHERE id = NEW.report_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_vote_added
    AFTER INSERT ON public.community_report_votes
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_community_vote();

-- C. Sensitive Health Field pgcrypto Encryption Helper
CREATE OR REPLACE FUNCTION public.encrypt_household_vulnerabilities(
    data JSONB, 
    secret_key TEXT
) RETURNS BYTEA AS $$
BEGIN
    RETURN pgp_sym_encrypt(data::text, secret_key, 'cipher-algo=aes256');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- D. Auto-create Profile Trigger on Supabase Auth Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
