# System Architecture

## High-Level Overview

AMEP is a full-stack web application built with Next.js and Supabase, designed to deliver an adaptive mathematics learning experience with real-time classroom features.

```
┌─────────────────────────────────────────────────┐
│              Client (Browser)                   │
│  ┌──────────────────────────────────────────┐  │
│  │      Next.js 16 (React 19 + TypeScript)  │  │
│  │                                          │  │
│  │  • App Router (src/app)                  │  │
│  │  • React Components (src/components)     │  │
│  │  • Custom Hooks (src/hooks)              │  │
│  │  • TailwindCSS + Radix UI                │  │
│  └──────────────────────────────────────────┘  │
└─────────────┬───────────────────────────────────┘
              │ HTTPS / WebSocket
              ↓
┌─────────────────────────────────────────────────┐
│              Supabase Backend                   │
│  ┌──────────────────────────────────────────┐  │
│  │  PostgreSQL Database                     │  │
│  │  • Row Level Security (RLS)              │  │
│  │  • Real-time Subscriptions               │  │
│  │  • Database Functions & Triggers         │  │
│  └──────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────┐  │
│  │  Supabase Auth                           │  │
│  │  • Email/Password Authentication         │  │
│  │  • Role-based Access Control             │  │
│  └──────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────┐  │
│  │  Real-time Engine                        │  │
│  │  • WebSocket Subscriptions               │  │
│  │  • Broadcast Channels                    │  │
│  └──────────────────────────────────────────┘  │
└─────────────┬───────────────────────────────────┘
              │ API Calls
              ↓
┌─────────────────────────────────────────────────┐
│           External Services                     │
│  • Groq AI (Question Generation)                │
└─────────────────────────────────────────────────┘
```

## Architecture Layers

### 1. Presentation Layer (Client-Side)

**Framework**: Next.js 16 with App Router

**Key Technologies**:
- React 19 with Server Components
- TypeScript for type safety
- TailwindCSS v4 for styling
- Radix UI primitives + shadcn/ui components

**Structure** (`src/app/`):
```
app/
├── (auth)/              # Authentication routes
│   ├── login/
│   └── signup/
├── (dashboard)/         # Protected dashboard routes
│   ├── student/
│   ├── teacher/
│   ├── admin/
│   └── parent/
├── live/                # Live session interface
└── api/                 # API routes (if any)
```

**Component Architecture**:
- **Atomic Design Pattern**: Components organized by complexity
- **Composition over Inheritance**: Reusable, composable UI elements
- **Feature-Based Organization**: Components grouped by feature domain

### 2. Data Layer (Supabase)

**Database**: PostgreSQL 15+ via Supabase

**Access Patterns**:
1. **Direct Client Queries**: Using `@supabase/ssr` for browser clients
2. **Server Components**: Secure queries from Next.js Server Components
3. **Real-time Subscriptions**: WebSocket connections for live updates

**Security Model**:
- Row Level Security (RLS) on all tables
- Role-based policies (student, teacher, admin, parent)
- Service role key never exposed to client

### 3. Authentication & Authorization

**Flow**:
```
User Login
    ↓
Supabase Auth (Email/Password)
    ↓
JWT Token Generated
    ↓
Profile Lookup (role assignment)
    ↓
Role-Based Redirect
    ↓
Dashboard with RLS-filtered data
```

**Roles**:
- `student` - Access own data, class resources, participate in sessions
- `teacher` - Manage assigned classes, create content, monitor students
- `admin` - Full platform access, configuration, analytics
- `parent` - Read-only access to linked student(s) via access codes

### 4. Real-time Features

**Implementation**: Supabase Realtime

**Use Cases**:
1. **Live Sessions**
   - Session status updates
   - Participant join/leave events
   - Chat messages broadcast
   - Hand raise signals
   - Poll responses

2. **Attendance Monitoring**
   - Real-time attendance submissions
   - Teacher dashboard live updates

3. **Confusion Tracking**
   - Live mood/focus score updates
   - Class-wide heatmap visualization

**Architecture**:
```javascript
// Subscribe to live session updates
const channel = supabase
  .channel('live-session')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'live_session_messages'
  }, (payload) => {
    // Handle new message
  })
  .subscribe()
```

## Key Design Decisions

### Next.js App Router vs Pages Router
**Choice**: App Router  
**Rationale**: Server Components reduce client bundle, improved data fetching patterns, better streaming support

### Client-Side State Management
**Choice**: React hooks + Supabase real-time  
**Rationale**: Simplified architecture, no need for Redux/Zustand with Supabase handling state sync

### Styling Approach
**Choice**: TailwindCSS with component library (Radix UI)  
**Rationale**: Rapid development, consistent design system, accessibility built-in

### Database as Backend
**Choice**: Supabase (no custom backend)  
**Rationale**: Reduces infrastructure complexity, built-in auth + real-time, PostgreSQL's power

## Data Flow

### Example: Student Joining Live Session

```
1. Student clicks "Join Session"
   ↓
2. Client checks session status (SELECT from live_sessions)
   ↓
3. Insert into session_participants (if not exists)
   ↓
4. Subscribe to real-time channel for session updates
   ↓
5. Render live session UI with:
   - Chat subscription (live_session_messages)
   - Signal subscription (live_session_signals)
   - Poll subscription (polls + poll_responses)
   ↓
6. User interactions broadcast to channel
   ↓
7. All participants receive updates via WebSocket
```

## Performance Optimizations

1. **Server Components**: Reduce client JavaScript bundle
2. **Database Indexes**: Strategic indexes on frequently queried columns
3. **Connection Pooling**: Supabase manages PostgreSQL connections
4. **Edge Caching**: Static assets served from CDN (Vercel Edge)
5. **Incremental Static Regeneration**: Non-dynamic pages cached

## Security Considerations

### Client-Side Security
- Environment variables prefixed with `NEXT_PUBLIC_` are public
- Never expose `service_role` key to client
- All mutations go through RLS policies

### Database Security
- RLS enabled on all tables
- Policies tested for each role
- Sensitive data (e.g., parent access codes) hashed

### API Security
- Groq API key stored server-side only
- AI-generated content sanitized before insertion

## Monitoring & Observability

Currently minimal. Future enhancements:
- Error tracking (Sentry)
- Performance monitoring (Vercel Analytics)
- Database query performance (Supabase Dashboard)

## Deployment Architecture

**Platform**: Vercel (recommended)

**Build Process**:
```
git push → Vercel Deploy
    ↓
Next.js Build (npm run build)
    ↓
Static Assets → CDN
    ↓
Server Components → Vercel Edge Functions
    ↓
Production URL
```

**Environment Variables**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SCHOOL_SECRET_KEY`

## Scalability Considerations

### Current Limits
- Supabase Free Tier: 500MB database, 2GB bandwidth/month
- Single Postgres instance

### Future Scaling
1. **Horizontal**: Upgrade Supabase tier for more connections
2. **Caching**: Implement Redis for frequently accessed data
3. **CDN**: Offload static assets and API responses
4. **Sharding**: Partition by school/district if multi-tenant

## Technology Decisions Summary

| Aspect | Technology | Rationale |
|--------|-----------|-----------|
| **Frontend Framework** | Next.js 16 | React ecosystem, SSR/SSG, excellent DX |
| **Language** | TypeScript | Type safety, better tooling, fewer runtime errors |
| **Backend** | Supabase | Managed Postgres, real-time, auth included |
| **Styling** | TailwindCSS v4 | Utility-first, rapid development, small bundle |
| **UI Components** | Radix UI + shadcn/ui | Accessible, unstyled primitives, customizable |
| **AI Integration** | Groq SDK | Fast inference, simple API, cost-effective |
| **Hosting** | Vercel | Seamless Next.js integration, edge network |

---

For database schema details, see [DATABASE.md](./DATABASE.md).  
For development setup, see [DEVELOPMENT.md](./DEVELOPMENT.md).
