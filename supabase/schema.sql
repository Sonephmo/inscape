-- Inscape Database Schema
-- Based on TRD_Inscape_v2.md specifications

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================
-- 1. Sessions Table
-- ============================
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '24 hours',
    user_nickname VARCHAR(50),
    age_group VARCHAR(20),
    gender VARCHAR(20),
    interests JSONB,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(20),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired'))
);

-- Indexes for sessions
CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- ============================
-- 2. Test Responses Table
-- ============================
CREATE TABLE IF NOT EXISTS test_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    question_id VARCHAR(10) NOT NULL,  -- Changed from INTEGER to VARCHAR to support IDs like 'A1', 'B2', 'C6'
    answer_value INTEGER NOT NULL CHECK (answer_value BETWEEN 1 AND 5),
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    response_time_ms INTEGER,
    UNIQUE(session_id, question_id)
);

-- Indexes for test_responses
CREATE INDEX IF NOT EXISTS idx_responses_session ON test_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_responses_answered ON test_responses(answered_at DESC);

-- ============================
-- 3. Test Results Table
-- ============================
CREATE TABLE IF NOT EXISTS test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
    eras_type VARCHAR(10) NOT NULL,
    type_scores JSONB NOT NULL,
    primary_traits JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    share_url VARCHAR(255) UNIQUE,
    share_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0
);

-- Indexes for test_results
CREATE INDEX IF NOT EXISTS idx_results_type ON test_results(eras_type);
CREATE INDEX IF NOT EXISTS idx_results_created ON test_results(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_results_share_url ON test_results(share_url);

-- ============================
-- 4. Generated Images Table
-- ============================
CREATE TABLE IF NOT EXISTS generated_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    result_id UUID REFERENCES test_results(id) ON DELETE CASCADE,
    eras_type VARCHAR(10) NOT NULL,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    storage_path TEXT,
    prompt_used TEXT,
    generation_time_ms INTEGER,
    ai_service VARCHAR(50) DEFAULT 'fal-ai',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    selected BOOLEAN DEFAULT FALSE,
    style VARCHAR(50) DEFAULT 'artistic'
);

-- Indexes for generated_images
CREATE INDEX IF NOT EXISTS idx_images_session ON generated_images(session_id);
CREATE INDEX IF NOT EXISTS idx_images_result ON generated_images(result_id);
CREATE INDEX IF NOT EXISTS idx_images_selected ON generated_images(selected);
CREATE INDEX IF NOT EXISTS idx_images_created ON generated_images(created_at DESC);

-- ============================
-- 5. Analytics Events Table (Optional)
-- ============================
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB,
    page_path VARCHAR(255),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for analytics_events
CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_timestamp ON analytics_events(timestamp DESC);

-- ============================
-- 6. User Feedback Table (Optional)
-- ============================
CREATE TABLE IF NOT EXISTS user_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for user_feedback
CREATE INDEX IF NOT EXISTS idx_feedback_session ON user_feedback(session_id);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON user_feedback(created_at DESC);

-- ============================
-- 7. Row Level Security (RLS) Policies
-- ============================

-- Enable RLS
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_feedback ENABLE ROW LEVEL SECURITY;

-- Public read access for results (for sharing)
CREATE POLICY "Public read access for results"
    ON test_results FOR SELECT
    USING (true);

-- Public read access for images (for sharing)
CREATE POLICY "Public read access for images"
    ON generated_images FOR SELECT
    USING (true);

-- Service role has full access (for API operations)
CREATE POLICY "Service role full access - sessions"
    ON sessions FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access - responses"
    ON test_responses FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access - results"
    ON test_results FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access - images"
    ON generated_images FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access - analytics"
    ON analytics_events FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access - feedback"
    ON user_feedback FOR ALL
    USING (true)
    WITH CHECK (true);

-- ============================
-- 8. Functions and Triggers
-- ============================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Automatically expire old sessions
CREATE OR REPLACE FUNCTION expire_old_sessions()
RETURNS void AS $$
BEGIN
    UPDATE sessions
    SET status = 'expired'
    WHERE expires_at < NOW() AND status = 'active';
END;
$$ LANGUAGE plpgsql;

-- ============================
-- 9. Storage Buckets (Run in Supabase Dashboard)
-- ============================
-- These need to be created in Supabase Dashboard > Storage
-- Bucket name: 'eras-images'
-- Public: true (for sharing)
-- File size limit: 10MB
-- Allowed MIME types: image/png, image/jpeg, image/webp

-- ============================
-- 10. Initial Data / Seed (Optional)
-- ============================

-- Example: Insert sample ERAS types for reference
-- You can add seed data here if needed

COMMENT ON TABLE sessions IS 'User sessions for test taking';
COMMENT ON TABLE test_responses IS 'Individual question responses';
COMMENT ON TABLE test_results IS 'ERAS test results and type assignments';
COMMENT ON TABLE generated_images IS 'AI-generated images for each result';
COMMENT ON TABLE analytics_events IS 'User behavior and analytics tracking';
COMMENT ON TABLE user_feedback IS 'User feedback and ratings';

