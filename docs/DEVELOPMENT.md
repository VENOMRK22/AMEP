# Development Guide

## Getting Started

Welcome to AMEP development! This guide will help you set up your local environment and understand the development workflow.

## Prerequisites

- **Node.js**: v20+ ([download](https://nodejs.org/))
- **npm**: v10+ (comes with Node.js)
- **Git**: For version control
- **Supabase Account**: Free tier at [database.new](https://database.new)
- **Code Editor**: VS Code recommended with extensions:
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - TypeScript

## Local Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd AMEP
npm install
```

### 2. Environment Configuration

Create `.env.local` in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# App Configuration
NEXT_PUBLIC_SCHOOL_SECRET_KEY=your-teacher-signup-secret

# Optional: Groq AI (for poll generation)
GROQ_API_KEY=your-groq-api-key
```

### 3. Database Setup

Follow the complete guide in [SUPABASE_SETUP.md](../SUPABASE_SETUP.md):

1. Create Supabase project
2. Apply core schemas: `database/schemas/core/profiles.sql`
3. Apply feature schemas from `database/schemas/features/`
4. Apply security policies from `database/schemas/security/`
5. Run migrations from `database/migrations/`
6. Seed initial data from `database/seeds/`

**Quick start SQL order**:
```sql
-- 1. Core
\i database/schemas/core/profiles.sql

-- 2. Curriculum
\i database/schemas/curriculum/unified_curriculum.sql

-- 3. Features (order matters due to foreign keys)
\i database/schemas/features/classes.sql
\i database/schemas/features/attendance.sql
\i database/schemas/features/homework.sql
-- ... apply others as needed

-- 4. Security (apply after all tables exist)
\i database/schemas/security/master_permissions.sql
-- ... apply role-specific policies

-- 5. Seeds (optional for development)
\i database/seeds/mock_students.sql
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
AMEP/
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/       # Login/Signup routes
│   │   ├── (dashboard)/  # Protected dashboard routes
│   │   │   ├── student/
│   │   │   ├── teacher/
│   │   │   ├── admin/
│   │   │   └── parent/
│   │   └── live/         # Live session interface
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   └── [feature]/    # Feature-specific components
│   ├── hooks/            # Custom React hooks
│   │   └── useSupabase.ts
│   └── lib/              # Utilities
│       ├── utils.ts      # Helper functions
│       └── db.ts         # Supabase client
├── database/             # Database files
├── scripts/              # Utility scripts
├── docs/                 # Documentation
└── tests/                # Test files
```

## Development Workflow

### Creating a New Feature

1. **Database First**
   ```sql
   -- Create feature schema in database/schemas/features/my_feature.sql
   CREATE TABLE my_feature (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     created_at TIMESTAMPTZ DEFAULT NOW(),
     -- ... columns
   );
   ```

2. **Apply RLS Policies**
   ```sql
   -- Create in database/schemas/security/my_feature_policies.sql
   ALTER TABLE my_feature ENABLE ROW LEVEL SECURITY;
   
   CREATE POLICY "Students can view their own records"
   ON my_feature FOR SELECT
   USING (student_id = auth.uid());
   ```

3. **Create TypeScript Types**
   ```typescript
   // src/types/my_feature.ts
   export interface MyFeature {
     id: string;
     created_at: string;
     // ... fields matching DB schema
   }
   ```

4. **Build Components**
   ```typescript
   // src/components/my-feature/MyFeatureCard.tsx
   export function MyFeatureCard({ data }: { data: MyFeature }) {
     // Component logic
   }
   ```

5. **Create Page**
   ```typescript
   // src/app/(dashboard)/student/my-feature/page.tsx
   export default async function MyFeaturePage() {
     // Server Component with data fetching
   }
   ```

### Database Migrations

When modifying existing schema:

1. **Create Migration File**
   ```bash
   # Use next sequential number
   touch database/migrations/007_add_feature_xyz.sql
   ```

2. **Write Migration**
   ```sql
   -- Add new column
   ALTER TABLE my_table ADD COLUMN new_field TEXT;
   
   -- Update RLS if needed
   DROP POLICY IF EXISTS "old_policy" ON my_table;
   CREATE POLICY "new_policy" ON my_table ...
   ```

3. **Test Locally**
   - Apply to local Supabase
   - Verify app still works
   - Test RLS policies

4. **Document in Migration Log**
   Update `database/migrations/README.md` (create if doesn't exist)

### Code Style

**Linting**:
```bash
npm run lint           # Check for issues
npm run lint --fix     # Auto-fix issues
```

**Conventions**:
- **Components**: PascalCase (`StudentCard.tsx`)
- **Hooks**: camelCase with `use` prefix (`useStudentData.ts`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Types**: PascalCase interfaces (`Student`, `ClassData`)

**File Organization**:
```
components/
  feature-name/
    FeatureCard.tsx        # Component
    FeatureList.tsx        # Component
    index.ts               # Barrel export
```

### TypeScript Best Practices

1. **Use Supabase Generated Types**
   ```typescript
   import { Database } from '@/types/supabase';
   type Student = Database['public']['Tables']['profiles']['Row'];
   ```

2. **Avoid `any`**
   ```typescript
   // ❌ Bad
   const data: any = await fetchData();
   
   // ✅ Good
   const data: Student[] = await fetchStudents();
   ```

3. **Use Type Guards**
   ```typescript
   function isStudent(user: Profile): user is Student {
     return user.role === 'student';
   }
   ```

## Debugging

### Database Queries

Use Supabase Dashboard SQL Editor to test queries:
```sql
SELECT * FROM profiles WHERE role = 'student';
```

### Debug Scripts

Utility scripts in `scripts/debug/`:
```bash
# Check database connection
npx tsx scripts/debug/check_db_data.ts

# Verify schema
npx tsx scripts/debug/check_schema.ts
```

### Browser DevTools

- **Network Tab**: Check Supabase API calls
- **Console**: Look for client-side errors
- **React DevTools**: Inspect component state

### Common Issues

**RLS Permission Denied**:
- Check policies in `database/schemas/security/`
- Verify user role in profiles table
- Use service_role key for debugging (never in production!)

**Real-time Not Working**:
- Ensure table has `REPLICA IDENTITY FULL`
- Check realtime policies
- Verify subscription filter matches RLS

**Build Errors**:
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules package-lock.json && npm install`

## Testing

### Running Tests

```bash
npm test              # Run all tests
npm run test:ui       # Open Vitest UI
npm run test:coverage # Generate coverage report
```

### Writing Tests

**Unit Test Example**:
```typescript
// tests/unit/utils.test.ts
import { describe, it, expect } from 'vitest';
import { formatDate } from '@/lib/utils';

describe('formatDate', () => {
  it('formats dates correctly', () => {
    const result = formatDate('2024-01-15');
    expect(result).toBe('January 15, 2024');
  });
});
```

**Integration Test Example**:
```typescript
// tests/integration/student.test.ts
import { createClient } from '@supabase/supabase-js';

describe('Student Queries', () => {
  it('fetches student classes', async () => {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from('class_students')
      .select('*');
    
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });
});
```

## Performance

### Optimizing Queries

1. **Select Only Needed Columns**
   ```typescript
   // ❌ Bad
   const { data } = await supabase.from('profiles').select('*');
   
   // ✅ Good
   const { data } = await supabase
     .from('profiles')
     .select('id, name, avatar');
   ```

2. **Use Indexes**
   ```sql
   CREATE INDEX idx_class_students_student 
   ON class_students(student_id);
   ```

3. **Limit Results**
   ```typescript
   const { data } = await supabase
     .from('classes')
     .select('*')
     .limit(20);
   ```

### Client Bundle Size

- Use Server Components for heavy logic
- Dynamic imports for large components
- Optimize images with Next.js Image component

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # Run TypeScript compiler

# Database
npx supabase login       # Login to Supabase CLI
npx supabase db pull     # Pull remote schema
npx supabase db push     # Push local changes

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode
```

## Git Workflow

### Branch Naming
- Feature: `feature/feature-name`
- Bug fix: `fix/bug-description`
- Hotfix: `hotfix/critical-issue`

### Commit Messages
Follow [Conventional Commits](https://www.conventionalcommits.org/):
```
feat: add poll generation feature
fix: resolve attendance submission error
docs: update database setup guide
refactor: simplify student dashboard logic
```

### Pull Request Process
1. Create feature branch from `main`
2. Make changes with clear commits
3. Run tests and linting
4. Push and open PR with description
5. Request review
6. Merge after approval

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Supabase Docs**: https://supabase.com/docs
- **TailwindCSS**: https://tailwindcss.com/docs
- **Radix UI**: https://www.radix-ui.com/
- **TypeScript**: https://www.typescriptlang.org/docs

## Getting Help

- Check [DATABASE.md](./DATABASE.md) for schema questions
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Look at existing code for patterns
- Ask in team chat or open a discussion

---

**Ready to contribute?** See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.
