
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkData() {
    console.log('--- Checking Project Teams ---')
    // Get latest projects
    const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id, title, created_at')
        .order('created_at', { ascending: false })
        .limit(5)

    if (projectsError) {
        console.error('Error fetching projects:', projectsError)
        return
    }

    if (!projects || projects.length === 0) {
        console.log('No projects found.')
        return
    }

    for (const project of projects) {
        console.log(`\nProject: ${project.title} (${project.id})`)

        const { data: teams, error: teamsError } = await supabase
            .from('project_teams')
            .select('id, name')
            .eq('project_id', project.id)

        if (teamsError) {
            console.error('  Error fetching teams:', teamsError)
            continue
        }

        if (!teams || teams.length === 0) {
            console.log('  No teams found.')
            continue
        }

        for (const team of teams) {
            const { count, error: countError } = await supabase
                .from('team_members')
                .select('*', { count: 'exact', head: true })
                .eq('team_id', team.id)

            if (countError) {
                console.error(`  Error counting members for team ${team.name}:`, countError)
            } else {
                console.log(`  Team: ${team.name} - Members: ${count}`)
            }
        }
    }
}

checkData()
