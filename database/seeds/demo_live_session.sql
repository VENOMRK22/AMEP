-- Simulate Student Activity for Active Live Sessions
-- This script generates signals for "Understanding" and "Attention" graphs.

DO $$
DECLARE
    session_record RECORD;
    student_record RECORD;
    random_val FLOAT;
    random_sentiment TEXT;
    random_focus BOOLEAN;
BEGIN
    -- 1. Find ACTIVE sessions
    FOR session_record IN 
        SELECT id, class_id FROM live_sessions WHERE status = 'active'
    LOOP
        RAISE NOTICE 'Simulating activity for Session: %', session_record.id;

        -- 2. Loop through ALL students in that class
        FOR student_record IN 
            SELECT user_id FROM class_members 
            WHERE class_id = session_record.class_id AND role = 'student'
        LOOP
            -- Randomize Sentiment (mostly yellow/green for realism)
            random_val := random();
            IF random_val < 0.2 THEN random_sentiment := 'red';     -- 20% Confused
            ELSIF random_val < 0.6 THEN random_sentiment := 'yellow'; -- 40% Neutral
            ELSE random_sentiment := 'green';                        -- 40% Understood
            END IF;

            -- Randomize Focus (mostly true)
            random_focus := (random() > 0.2); -- 80% Focused

            -- 3. Upsert Signal
            INSERT INTO live_session_signals (
                session_id,
                user_id,
                sentiment,
                sentiment_updated_at,
                is_focused,
                last_heartbeat_at
            )
            VALUES (
                session_record.id,
                student_record.user_id,
                random_sentiment,
                NOW(), -- Fresh timestamp
                random_focus,
                NOW()  -- Fresh heartbeat
            )
            ON CONFLICT (session_id, user_id) 
            DO UPDATE SET
                sentiment = EXCLUDED.sentiment,
                sentiment_updated_at = EXCLUDED.sentiment_updated_at,
                is_focused = EXCLUDED.is_focused,
                last_heartbeat_at = EXCLUDED.last_heartbeat_at;
                
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Simulation complete - check your dashboard metrics!';
END $$;
