# Supabase Setup Guide - Zero to Hero

This guide will walk you through setting up your Supabase project from scratch. Supabase is a "Backend-as-a-Service" that gives you a database, authentication, and more, without needing to manage servers.

## Step 1: Create a Project
1.  Go to [database.new](https://database.new) (redirects to Supabase).
2.  **Sign in** with GitHub.
3.  Click **"New Project"**.
4.  **Organization**: Select your user organization.
5.  **Name**: Enter `Quasar` (or any name you like).
6.  **Database Password**: Click "Generate a password" (IMPORTANT: Copy this password and save it somewhere safe, although we won't strictly need it for the frontend connection).
7.  **Region**: Choose a region close to you (e.g., Mumbai, Singapore, US East).
8.  Click **"Create new project"**.
9.  Wait about 1-2 minutes for the "Setting up project" process to finish.

## Step 2: Get Your API Keys
Once the project is ready (green "Active" status):
1.  Look at the dashboard sidebar on the left.
2.  Go to **Project Settings** (the "Cog" icon at the bottom).
3.  Click on **API** in the list.
4.  You will see `Project URL` and `Project API keys`.
5.  Copy the **URL** (e.g., `https://xyz...supabase.co`).
6.  Copy the **`anon`** `public` key.
    > ⚠️ **WARNING**: Never share your `service_role` key. Only use the `anon` key for your frontend app.

## Step 3: Configure Your App
1.  Open your project in VS Code.
2.  Open the file `.env.local`.
3.  Paste your values:

```bash
# .env.local

# 1. Paste the Project URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# 2. Paste the 'anon' public key
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 3. Create a secret key for Teacher Signup (make this up yourself)
NEXT_PUBLIC_SCHOOL_SECRET_KEY=mySecretKey123
```

## Step 4: Run the Database Schema (The SQL Part)
This sets up your database tables and security rules.

1.  Go back to your Supabase Dashboard.
2.  Click on the **SQL Editor** icon in the sidebar (looks like a terminal `>_` command prompt).
3.  Click **+ New Query** (or use the "Untitled query").
4.  **Apply schemas in order**:
    - Start with **Core**: Copy code from `database/schemas/core/profiles.sql`, paste, and click **RUN**
    - Then **Curriculum**: Copy from `database/schemas/curriculum/unified_curriculum.sql`, paste, and **RUN**
    - Then **Features**: Apply each file from `database/schemas/features/` as needed (start with `classes.sql`, `attendance.sql`, etc.)
    - Then **Security**: Copy from `database/schemas/security/master_permissions.sql`, paste, and **RUN**
    - Finally **Migrations**: Apply each file from `database/migrations/` in numerical order (001, 002, ...)
5.  You should see "Success" in the results area for each script.

> 💡 **Tip**: For detailed setup order and dependencies, see `database/README.md`

## Step 5: Verify It Works
1.  Go to the **Table Editor** icon (looks like a spreadsheet) in the sidebar.
2.  You should see a table named `profiles`.
3.  Go to the **Authentication** icon (looks like a Users group) in the sidebar.
4.  You should see "No users" initially.

## Step 6: Test Login
1.  Restart your local server in VS Code:
    ```bash
    cmd /c "npm run dev"
    ```
2.  Go to `http://localhost:3000/login`.
3.  Try to **Sign Up** as a "Student".
4.  Check your Supabase Dashboard > Authentication to see the new user!
5.  Check Supabase Dashboard > Table Editor > `profiles` to see their profile entry!

You are now fully connected! 🚀
