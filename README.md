# AMEP - Adaptive Mathematics Education Platform

> An intelligent, AI-powered learning platform for mathematics education that adapts to each student's unique learning pace and style.

## 🎯 What is AMEP?

AMEP (**A**daptive **M**athematics **E**ducation **P**latform) is a comprehensive education management system designed for modern classrooms. It combines real-time classroom monitoring, AI-powered adaptive learning, project-based learning (PBL), and live session features to create an engaging, personalized learning experience for students in grades 7-9.

### Key Features

- **📊 Adaptive Learning Engine** - AI-driven curriculum that adjusts to student performance and confusion levels
- **🎥 Live Sessions** - Real-time interactive classes with polls, chat, and AI-generated questions
- **📚 Project-Based Learning** - Collaborative team projects with milestone tracking
- **👨‍👩‍👧 Parent Portal** - Secure access for parents to monitor student progress
- **📈 Analytics Dashboard** - Comprehensive insights into student performance and engagement
- **⚡ Real-time Monitoring** - Live attendance, mood detection, and focus tracking
- **🏆 Goal Tracking** - Student-specific learning goals and achievement history

## 🛠 Tech Stack

- **Frontend**: [Next.js 16](https://nextjs.org/) (React 19) with TypeScript  
- **Backend**: [Supabase](https://supabase.com/) (PostgreSQL + Real-time + Auth)  
- **Styling**: TailwindCSS v4 with custom design system  
- **UI Components**: Radix UI + shadcn/ui  
- **AI Integration**: Groq SDK for intelligent content generation  
- **State Management**: React hooks + Supabase real-time subscriptions

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ and npm
- A Supabase account ([database.new](https://database.new))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AMEP
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**  
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_SCHOOL_SECRET_KEY=your_teacher_signup_secret
   ```

4. **Set up the database**  
   Follow the comprehensive guide in [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) to:
   - Create your Supabase project
   - Apply database schemas
   - Configure Row Level Security (RLS)
   - Seed initial data

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**  
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
AMEP/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # Reusable React components
│   ├── hooks/            # Custom React hooks
│   └── lib/              # Utilities and helpers
├── database/             # Database schemas and migrations
│   ├── schemas/
│   │   ├── core/        # Foundation tables (profiles, auth)
│   │   ├── curriculum/  # Grade-level curriculum data
│   │   ├── features/    # Feature-specific schemas
│   │   └── security/    # RLS policies and permissions
│   ├── migrations/      # Incremental schema changes
│   ├── seeds/           # Initial and test data
│   └── fixes/archived/  # Historical debug scripts
├── scripts/              # Utility scripts
│   └── debug/           # Database debugging tools
├── docs/                 # Additional documentation
│   ├── ARCHITECTURE.md  # System architecture details
│   ├── DATABASE.md      # Database schema documentation
│   └── DEVELOPMENT.md   # Developer guide
├── tests/                # Test suites
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
└── public/               # Static assets
```

## 👥 User Roles

AMEP supports four distinct user roles:

- **👨‍🎓 Students** - Access curriculum, complete assignments, participate in live sessions
- **👨‍🏫 Teachers** - Manage classes, create content, monitor student progress
- **🏛 Admin** - System configuration, curriculum management, platform analytics
- **👨‍👩‍👧 Parents** - View student progress, attendance, and performance via secure access codes

## 📖 Documentation

- **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** - Complete database setup guide
- **[docs/DATABASE.md](./docs/DATABASE.md)** - Database schema and relationships
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Technical architecture overview
- **[docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md)** - Developer onboarding guide
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Contribution guidelines

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## 🔧 Development Workflow

1. **Database Changes**: Create migrations in `database/migrations/` with timestamp prefixes
2. **New Features**: Add schemas to appropriate `database/schemas/` subdirectory
3. **Testing**: Write tests in `tests/` before submitting PRs
4. **Code Style**: Run `npm run lint` to check for issues

See [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) for detailed development guidelines.

## 📦 Deployment

The application is optimized for deployment on [Vercel](https://vercel.com):

```bash
npm run build
npm start
```

Ensure all environment variables are configured in your Vercel project settings.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for:
- Code style guidelines
- Branch naming conventions
- PR submission process
- Testing requirements

## 📄 License

[Add your license information here]

## 🙏 Acknowledgments

Built with ❤️ using modern web technologies and AI-powered educational insights.

---

**Need help?** Check out our [documentation](./docs/) or review the [Supabase setup guide](./SUPABASE_SETUP.md).
