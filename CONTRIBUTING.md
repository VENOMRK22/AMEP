# Contributing to AMEP

Thank you for your interest in contributing to the Adaptive Mathematics Education Platform! This document provides guidelines and standards for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the project and community
- Show empathy towards other contributors

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Set up development environment** following [DEVELOPMENT.md](./docs/DEVELOPMENT.md)
4. **Create a feature branch** from `main`

## Development Guidelines

### Code Style

**TypeScript**:
- Use TypeScript strict mode
- Define explicit types, avoid `any`
- Use interfaces for object shapes
- Prefer `const` over `let`, avoid `var`

**React/Next.js**:
- Use functional components with hooks
- Prefer Server Components when possible
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks

**Styling**:
- Use TailwindCSS utility classes
- Follow existing design patterns
- Maintain consistent spacing (4-unit grid)
- Ensure responsive design (mobile-first)

### File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `StudentCard.tsx` |
| Hooks | camelCase with `use` prefix | `useStudentData.ts` |
| Utilities | camelCase | `formatDate.ts` |
| Types | PascalCase | `Student.ts` |
| Pages | lowercase with hyphens | `student-dashboard/page.tsx` |

### Component Structure

```typescript
// 1. Imports
import { useState } from 'react';
import { Button } from '@/components/ui/button';

// 2. Types
interface StudentCardProps {
  student: Student;
  onSelect?: (id: string) => void;
}

// 3. Component
export function StudentCard({ student, onSelect }: StudentCardProps) {
  // 4. State and hooks
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 5. Event handlers
  const handleClick = () => {
    setIsExpanded(!isExpanded);
    onSelect?.(student.id);
  };
  
  // 6. Render
  return (
    <div className="rounded-lg border p-4">
      {/* Component JSX */}
    </div>
  );
}
```

### Database Guidelines

**Schema Changes**:
1. Create migration file: `database/migrations/XXX_description.sql`
2. Test thoroughly in development
3. Include rollback strategy if possible
4. Document in PR description

**Naming Conventions**:
- Tables: `snake_case` plural (e.g., `student_projects`)
- Columns: `snake_case` (e.g., `created_at`)
- Foreign keys: `table_id` (e.g., `student_id`)
- Indexes: `idx_table_column` (e.g., `idx_profiles_role`)

**RLS Policies**:
- Named descriptively: `"Students can view their own data"`
- Tested for each role
- Documented with comments
- Stored in `database/schemas/security/`

## Git Workflow

### Branch Naming

```
feature/add-poll-timer      # New features
fix/attendance-bug          # Bug fixes
refactor/student-dashboard  # Code refactoring
docs/update-readme          # Documentation
test/add-unit-tests         # Testing
hotfix/security-patch       # Critical production fixes
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semicolons)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(live-session): add AI-generated poll feature

Implemented integration with Groq API to generate
contextual poll questions during live sessions.

Closes #123
```

```
fix(attendance): prevent duplicate submissions

Added unique constraint on (student_id, session_id, date)
to prevent students from submitting attendance multiple times.

Fixes #456
```

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] TypeScript compiles (`npm run type-check`)
- [ ] Build succeeds (`npm run build`)
- [ ] Manual testing completed
- [ ] Documentation updated (if needed)

### PR Title Format

Use conventional commit format:
```
feat: add real-time poll results display
fix: resolve confusion score calculation error
```

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature causing existing functionality to change)
- [ ] Documentation update

## Testing
Describe tests performed:
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Database Changes
- [ ] Migration file created
- [ ] RLS policies updated
- [ ] Seed data updated (if needed)

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally

## Related Issues
Closes #issue_number
```

### Review Process

1. Submit PR with clear description
2. Automated checks must pass (linting, tests, build)
3. Request review from maintainers
4. Address feedback and update PR
5. Once approved, PR will be merged to `main`

## Testing Requirements

### Required Tests

**Unit Tests**:
- Utility functions
- Custom hooks
- Data transformations

**Integration Tests**:
- Database queries
- API interactions
- Authentication flows

### Writing Tests

Use Vitest framework:

```typescript
import { describe, it, expect, vi } from 'vitest';

describe('FeatureName', () => {
  it('should do something specific', () => {
    // Arrange
    const input = { /* test data */ };
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe(expectedValue);
  });
});
```

### Test Coverage

Aim for:
- **Utilities**: 90%+ coverage
- **Components**: 70%+ coverage
- **Integration**: Critical paths covered

## Documentation

### When to Update Docs

- Adding new features → Update README.md and relevant docs
- Database changes → Update docs/DATABASE.md
- Architecture changes → Update docs/ARCHITECTURE.md
- Setup process changes → Update SUPABASE_SETUP.md or docs/DEVELOPMENT.md

### Documentation Style

- Use clear, concise language
- Include code examples
- Add screenshots for UI features
- Keep table of contents updated
- Use Markdown formatting consistently

## Project-Specific Guidelines

### Supabase Integration

**Client Creation**:
```typescript
// ❌ Don't create multiple clients
const supabase1 = createClient(url, key);
const supabase2 = createClient(url, key);

// ✅ Use shared client
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
```

**RLS Testing**:
Always test policies as different roles:
```sql
-- Test as student
SET LOCAL role = authenticated;
SET LOCAL request.jwt.claims = '{"sub": "student-uuid", "role": "student"}';
SELECT * FROM my_table;
```

### Real-time Features

**Subscription Cleanup**:
```typescript
useEffect(() => {
  const channel = supabase.channel('my-channel')
    .on('postgres_changes', { /* config */ }, handler)
    .subscribe();
  
  // ✅ Always cleanup
  return () => {
    supabase.removeChannel(channel);
  };
}, []);
```

### Error Handling

**Client-Side**:
```typescript
try {
  const { data, error } = await supabase.from('table').select();
  if (error) throw error;
  return data;
} catch (error) {
  console.error('Error:', error);
  toast.error('Failed to load data');
}
```

**Server-Side**:
```typescript
// Server Components
const { data, error } = await supabase.from('table').select();
if (error) {
  console.error('Server error:', error);
  notFound(); // or return error UI
}
```

## Release Process

(To be defined as project matures)

1. Version bump in `package.json`
2. Update CHANGELOG.md
3. Create release tag
4. Deploy to production

## Getting Help

- **Questions**: Open a GitHub Discussion
- **Bugs**: Create an Issue with `bug` label
- **Features**: Create an Issue with `enhancement` label
- **Security**: Email security@[domain] (do not open public issue)

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

---

Thank you for contributing to AMEP! 🎉
