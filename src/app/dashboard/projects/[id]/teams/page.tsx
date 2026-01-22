import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { getClassRoster, getProjectTeams } from '@/app/actions/pbl-actions'
import { TeamBuilder } from '@/components/pbl/team-builder'

export default async function TeamsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: projectId } = await params
    const supabase = await createClient()

    // 1. Get Project to find Class ID
    const { data: project } = await supabase
        .from('projects')
        .select('class_id')
        .eq('id', projectId)
        .single()

    if (!project) notFound()

    // 2. Fetch Class Roster with Mock Scores
    const roster = await getClassRoster(project.class_id)

    // 3. Fetch Existing Teams
    const teams = await getProjectTeams(projectId)

    return (
        <TeamBuilder
            projectId={projectId}
            classId={project.class_id}
            initialStudents={roster}
            initialTeams={teams}
        />
    )
}
