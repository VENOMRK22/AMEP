# Database Documentation

## Overview

AMEP's database is built on PostgreSQL via Supabase, with a comprehensive schema designed to support adaptive learning, real-time collaboration, and multi-role access control.

## Database Organization

The database schemas are organized into logical directories for maintainability:

### Core Schemas (`database/schemas/core/`)
Foundation tables that support the entire platform:
- **profiles.sql** - User authentication and profile management (students, teachers, admins, parents)
- **base_updates.sql** - Base schema updates and modifications

### Curriculum (`database/schemas/curriculum/`)
Grade-level curriculum data:
- **grade_7.sql** - 7th grade mathematics curriculum
- **grade_8.sql** - 8th grade mathematics curriculum  
- **grade_9.sql** - 9th grade mathematics curriculum
- **unified_curriculum.sql** - Consolidated curriculum across all grades

### Feature Schemas (`database/schemas/features/`)

**Learning & Education**:
- `adaptive_learning.sql` - AI-driven adaptive learning engine
- `homework.sql` - Homework assignments and submissions
- `lesson_resources.sql` - Teaching resources and materials
- `project_based_learning.sql` - PBL project definitions
- `student_projects.sql` - Student project tracking and submissions

**Classroom Management**:
- `classes.sql` - Class organization and enrollment
- `attendance.sql` - Attendance tracking
- `teams.sql` - Team formation and suggestions

**Live Sessions & Communication**:
- `live_sessions.sql` - Live classroom sessions
- `live_session_setup.sql` - Session configuration
- `session_signals.sql` - Real-time signals (hand raises, reactions)
- `session_messages.sql` - Live chat messages
- `session_participants.sql` - Session participation tracking
- `chat.sql` - Messaging system
- `polls.sql` - AI-generated polls for engagement

**User Management**:
- `parent_portal.sql` - Parent access and monitoring
- `admin_settings.sql` - Platform-wide admin settings

**Analytics**:
- `confusion_tracking.sql` - Student confusion score monitoring
- `goal_tracking.sql` - Learning goals and achievement history

### Security (`database/schemas/security/`)
Row-Level Security (RLS) policies controlling data access:
- `admin_policies.sql` - Admin role permissions
- `teacher_policies.sql` - Teacher access controls
- `student_permissions.sql` - Student data access
- `parent_access_policies.sql` - Parent portal security
- `milestone_policies.sql` - Project milestone access
- `master_permissions.sql` - System-wide permission rules
- `realtime_policies.sql` - Real-time subscription security
- `confusion_score_policies.sql` - Confusion tracking permissions
- `session_cleanup_policies.sql` - Session data cleanup rules

## Migrations (`database/migrations/`)

Schema evolution is managed through numbered migrations:

| Migration | Description |
|-----------|-------------|
| `001_add_avatar_to_profiles.sql` | Added avatar support to user profiles |
| `002_add_chat_lock.sql` | Chat locking functionality for teachers |
| `003_add_team_progress.sql` | Team progress tracking |
| `004_add_status_tracking.sql` | Status change tracking |
| `005_add_student_details.sql` | Extended student information |
| `006_alter_parent_login.sql` | Parent login system updates |

### Creating New Migrations

When creating a migration:
1. Use sequential numbering: `XXX_descriptive_name.sql`
2. Include both UP and DOWN migrations where possible
3. Test thoroughly in development before applying to production

## Seeds (`database/seeds/`)

Initial data and test data scripts:
- `mock_students.sql` - Test student accounts
- `universal_projects.sql` - Default PBL projects
- `default_tasks.sql` - Initial task templates
- `populate_classes.sql` - Sample class data
- `parent_access_codes.sql` - Parent access code generation
- `demo_live_session.sql` - Demo live session data

## Key Relationships

```
users (Supabase Auth)
  ↓
profiles (role: student | teacher | admin | parent)
  ↓
├─→ students ──→ classes ──→ attendance
│              ╰──→ teams ──→ student_projects
│              ╰──→ homework_submissions
│              ╰──→ confusion_scores
│              ╰──→ adaptive_learning_state
│
├─→ teachers ──→ classes (assigned)
│              ╰──→ live_sessions
│
├─→ parents ───→ student_links (via access codes)
│
╰─→ admins ────→ admin_settings
                ╰──→ curriculum (management)
```

## Row Level Security (RLS)

All tables use RLS to ensure users can only access data they're authorized to see:

- **Students**: Can view their own data, their class data, and public resources
- **Teachers**: Can view/edit data for their assigned classes
- **Parents**: Can view their linked students' data (read-only)
- **Admins**: Full system access

## Real-time Subscriptions

The following tables support real-time subscriptions for live updates:
- `live_sessions` - Session status changes
- `live_session_signals` - Hand raises, reactions
- `live_session_messages` - Chat messages
- `session_participants` - Participant join/leave
- `attendance` - Real-time attendance updates
- `confusion_scores` - Live mood/focus monitoring

## Common Queries

### Get Student's Current Classes
```sql
SELECT c.* FROM classes c
JOIN class_students cs ON cs.class_id = c.id
WHERE cs.student_id = 'user-id';
```

### Get Class Attendance for Today
```sql
SELECT * FROM attendance
WHERE class_id = 'class-id'
  AND DATE(created_at) = CURRENT_DATE;
```

### Get Active Live Sessions
```sql
SELECT * FROM live_sessions
WHERE status = 'active'
  AND end_time > NOW();
```

## Maintenance

### Archived Fixes (`database/fixes/archived/`)

Historical debugging scripts that resolved past issues:
- Data cleanup scripts
- Permission fixes
- Schema corrections
- RLS policy patches

These are kept for reference but should not be run in production.

## Setup Instructions

See [SUPABASE_SETUP.md](../SUPABASE_SETUP.md) for complete database setup instructions.

## Best Practices

1. **Always use RLS policies** - Never disable RLS in production
2. **Test migrations** - Verify in development before production deployment
3. **Use transactions** - Wrap related changes in transactions
4. **Index strategically** - Add indexes for frequently queried columns
5. **Monitor performance** - Use Supabase dashboard to track query performance

## Troubleshooting

### Common Issues

**Permission Denied Errors**:
- Check RLS policies in `database/schemas/security/`
- Verify user role in profiles table
- Ensure service role key is not being used from client

**Missing Data**:
- Confirm seeds were run: `database/seeds/`
- Check cascade delete rules
- Verify foreign key constraints

**Real-time Not Working**:
- Review `realtime_policies.sql`
- Check if table has REPLICA IDENTITY set
- Verify subscription filter matches RLS policies

---

For architecture details, see [ARCHITECTURE.md](./ARCHITECTURE.md).  
For development workflow, see [DEVELOPMENT.md](./DEVELOPMENT.md).
