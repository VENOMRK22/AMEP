CREATE TABLE IF NOT EXISTS intervention_suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE, -- Optional, good for context
    
    intervention_type TEXT CHECK (intervention_type IN (
        'REMEDIAL_PRACTICE',
        'PEER_TUTORING',
        'TEACHER_CONFERENCE',
        'RESOURCE_RECOMMENDATION',
        'STUDY_GROUP'
    )),
    
    description TEXT NOT NULL,
    reason TEXT, -- Why this was suggested (e.g. "Low Engagement", "Confusion on Topic X")
    recommended_lessons INT[] DEFAULT ARRAY[]::INT[], -- IDs of lessons to practice
    
    priority TEXT CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')) DEFAULT 'MEDIUM',
    status TEXT CHECK (status IN ('SUGGESTED', 'ACCEPTED', 'COMPLETED', 'DISMISSED')) DEFAULT 'SUGGESTED',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX idx_interventions_student ON intervention_suggestions(student_id);
CREATE INDEX idx_interventions_status ON intervention_suggestions(status);
