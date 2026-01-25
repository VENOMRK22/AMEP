CREATE TABLE IF NOT EXISTS student_risk_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    
    -- Risk Factors (0-100 each)
    engagement_score NUMERIC(5,2) DEFAULT 50,
    confusion_score NUMERIC(5,2) DEFAULT 0,
    homework_completion_rate NUMERIC(5,2) DEFAULT 100,
    attendance_rate NUMERIC(5,2) DEFAULT 100,
    mastery_trend NUMERIC(5,2) DEFAULT 0, -- Positive or negative
    
    -- Composite Risk (0-100, higher = more at risk)
    -- Formula: Engagement(30%) + Confusion(20%) + Homework(25%) + Attendance(15%) + Trend(10%)
    composite_risk_score NUMERIC(5,2) GENERATED ALWAYS AS (
        (100 - engagement_score) * 0.3 +
        confusion_score * 0.2 +
        (100 - homework_completion_rate) * 0.25 +
        (100 - attendance_rate) * 0.15 +
        CASE WHEN mastery_trend < 0 THEN ABS(mastery_trend) * 0.1 ELSE 0 END
    ) STORED,
    
    risk_level TEXT GENERATED ALWAYS AS (
        CASE
            WHEN composite_risk_score < 30 THEN 'LOW'
            WHEN composite_risk_score < 60 THEN 'MEDIUM'
            ELSE 'HIGH'
        END
    ) STORED,
    
    last_calculated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, class_id)
);

CREATE INDEX idx_risk_scores ON student_risk_scores(class_id, composite_risk_score DESC);
CREATE INDEX idx_risk_student ON student_risk_scores(student_id);
