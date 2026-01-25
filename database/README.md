# Database Directory

This directory contains all SQL schemas, migrations, seeds, and archived fixes for the AMEP database.

## Directory Structure

```
database/
├── schemas/
│   ├── core/          # Foundation tables (profiles, auth)
│   ├── curriculum/    # Grade-level curriculum data
│   ├── features/      # Feature-specific schemas
│   └── security/      # RLS policies and permissions
├── migrations/        # Incremental schema changes (timestamped)
├── seeds/             # Initial and test data
├── fixes/
│   └── archived/      # Historical debugging scripts (reference only)
└── README.md          # This file
```

## Setup Order

When setting up a fresh database, apply files in this order:

### 1. Core Schemas
```sql
\i schemas/core/profiles.sql
\i schemas/core/base_updates.sql
```

### 2. Curriculum
```sql
-- Choose one based on your needs:
\i schemas/curriculum/unified_curriculum.sql  -- All grades
-- OR apply individually:
\i schemas/curriculum/grade_7.sql
\i schemas/curriculum/grade_8.sql
\i schemas/curriculum/grade_9.sql
```

### 3. Feature Schemas

Apply in this order due to foreign key dependencies:

```sql
-- Classroom Management
\i schemas/features/classes.sql
\i schemas/features/attendance.sql
\i schemas/features/teams.sql

-- Learning
\i schemas/features/adaptive_learning.sql
\i schemas/features/homework.sql
\i schemas/features/lesson_resources.sql
\i schemas/features/project_based_learning.sql
\i schemas/features/student_projects.sql

-- Live Sessions
\i schemas/features/live_sessions.sql
\i schemas/features/live_session_setup.sql
\i schemas/features/session_signals.sql
\i schemas/features/session_messages.sql
\i schemas/features/session_participants.sql

-- Communication
\i schemas/features/chat.sql
\i schemas/features/polls.sql

-- User Management
\i schemas/features/parent_portal.sql
\i schemas/features/admin_settings.sql

-- Analytics
\i schemas/features/confusion_tracking.sql
\i schemas/features/goal_tracking.sql
```

### 4. Security Policies

Apply AFTER all tables exist:

```sql
\i schemas/security/master_permissions.sql
\i schemas/security/admin_policies.sql
\i schemas/security/teacher_policies.sql
\i schemas/security/student_permissions.sql
\i schemas/security/parent_access_policies.sql
\i schemas/security/realtime_policies.sql
-- Apply others as needed
```

### 5. Migrations

Apply all migrations in numerical order:

```sql
\i migrations/001_add_avatar_to_profiles.sql
\i migrations/002_add_chat_lock.sql
\i migrations/003_add_team_progress.sql
\i migrations/004_add_status_tracking.sql
\i migrations/005_add_student_details.sql
\i migrations/006_alter_parent_login.sql
```

### 6. Seed Data (Optional)

For development/testing:

```sql
\i seeds/mock_students.sql
\i seeds/universal_projects.sql
\i seeds/default_tasks.sql
\i seeds/populate_classes.sql
\i seeds/parent_access_codes.sql
\i seeds/demo_live_session.sql
```

## Quick Setup Script

Copy and run this in Supabase SQL Editor:

```sql
-- Core
\i database/schemas/core/profiles.sql

-- Curriculum (choose one)
\i database/schemas/curriculum/unified_curriculum.sql

-- Features (all at once)
\i database/schemas/features/classes.sql
\i database/schemas/features/attendance.sql
\i database/schemas/features/homework.sql
\i database/schemas/features/adaptive_learning.sql
\i database/schemas/features/live_sessions.sql
\i database/schemas/features/chat.sql
-- Add others as needed

-- Security (after all tables)
\i database/schemas/security/master_permissions.sql

-- Migrations (in order)
\i database/migrations/001_add_avatar_to_profiles.sql
-- Continue through 006...

-- Seeds (optional)
\i database/seeds/mock_students.sql
```

## Creating Migrations

When modifying existing schema:

1. **Create new migration file**:
   ```bash
   # Use next sequential number
   touch database/migrations/007_description_of_change.sql
   ```

2. **Write migration**:
   ```sql
   -- database/migrations/007_add_feature_column.sql
   
   -- Add column
   ALTER TABLE my_table ADD COLUMN new_column TEXT;
   
   -- Update RLS if needed
   DROP POLICY IF EXISTS "old_policy" ON my_table;
   CREATE POLICY "new_policy" ON my_table FOR SELECT
   USING (/* condition */);
   ```

3. **Test locally** before applying to production

4. **Document** in migration file with comments

## Archived Fixes

The `fixes/archived/` directory contains historical debugging scripts. These are kept for reference but should NOT be run on production databases:

- `cleanup_dummy_subjects.sql` - Removed test data
- `cleanup_duplicates.sql` - Resolved duplicate records
- `fix_all_parent_issues.sql` - Parent login system fixes
- `fix_*_rls.sql` - Various RLS policy corrections
- etc.

**DO NOT RUN** these files unless you understand their purpose and impact.

## Schema Documentation

For detailed information about:
- Table relationships
- Column descriptions
- RLS policies
- Common queries

See [../docs/DATABASE.md](../docs/DATABASE.md)

## Troubleshooting

**"relation already exists"**:
- You're applying a schema that's already been applied
- Check Supabase Table Editor to see what exists
- Skip to migrations or security policies

**"permission denied"**:
- RLS policies may be blocking query
- Check you're using correct role/credentials
- Review policies in `schemas/security/`

**Foreign key constraint fails**:
- Apply schemas in correct order (see Setup Order above)
- Ensure referenced tables exist first

## Best Practices

1. **Never edit production database directly** - Always use migrations
2. **Test in development first** - Verify migrations work before production
3. **Keep migrations small** - One logical change per migration
4. **Document complex queries** - Add comments explaining WHY, not just WHAT
5. **Use transactions** - Wrap related changes together

---

**Need help?** See setup guide: [../SUPABASE_SETUP.md](../SUPABASE_SETUP.md)
