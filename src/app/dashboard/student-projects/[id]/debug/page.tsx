import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getStudentTeam } from '@/app/actions/student-pbl-actions'

export default async function DebugPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: projectId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Not logged in</div>

    // 1. Check Team Membership
    const { data: memberships, error: memberError } = await supabase
        .from('team_members')
        .select(`
            team_id,
            project_teams(id, name, project_id)
        `)
        .eq('student_id', user.id)

    // 2. Find matching team
    const matchingMembership = memberships?.find((tm: any) =>
        tm.project_teams && (Array.isArray(tm.project_teams) ? tm.project_teams[0]?.project_id : (tm.project_teams as any)?.project_id) === projectId
    )

    let teamMembers = null
    let teamMembersError = null

    // 3. If found, try to fetch members
    if (matchingMembership) {
        const teamId = Array.isArray(matchingMembership.project_teams) ? matchingMembership.project_teams[0]?.id : (matchingMembership.project_teams as any)?.id

        const result = await supabase
            .from('team_members')
            .select(`
                student_id,
                role,
                profiles(id, full_name, avatar_url)
            `)
            .eq('team_id', teamId)

        teamMembers = result.data
        teamMembersError = result.error
    }

    // 4. Check Policies directly (Mock check)
    // We can't check pg_policies easily from client, but we can try to fetch ANY profile
    const { data: anyProfile, error: profileError } = await supabase.from('profiles').select('id, full_name').limit(1)

    // 5. Test the ACTUAL Server Action
    const actionResult = await getStudentTeam(projectId)

    return (
        <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold">Debug Report</h1>

            <Card className="border-red-500 border-2">
                <CardHeader><CardTitle>ACTUAL FUNCTION RESULT</CardTitle></CardHeader>
                <CardContent>
                    <p className="mb-2 text-sm text-gray-500">This is what the UI receives:</p>
                    <pre className="bg-slate-900 text-green-400 p-4 rounded text-xs overflow-auto">
                        {JSON.stringify(actionResult, null, 2)}
                    </pre>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>User Info</CardTitle></CardHeader>
                <CardContent>
                    <pre className="bg-slate-900 text-green-400 p-4 rounded text-xs overflow-auto">
                        {JSON.stringify({ userId: user.id }, null, 2)}
                    </pre>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>1. My Memberships</CardTitle></CardHeader>
                <CardContent>
                    <p className="mb-2 text-sm text-gray-500">Querying 'team_members' for my ID</p>
                    <pre className="bg-slate-900 text-green-400 p-4 rounded text-xs overflow-auto">
                        {JSON.stringify({ data: memberships, error: memberError }, null, 2)}
                    </pre>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>2. Target Team Members</CardTitle></CardHeader>
                <CardContent>
                    <p className="mb-2 text-sm text-gray-500">
                        {matchingMembership ? `Querying team_members for team ${Array.isArray(matchingMembership.project_teams) ? matchingMembership.project_teams[0]?.id : (matchingMembership.project_teams as any)?.id}` : 'No matching team found for this project'}
                    </p>
                    <pre className="bg-slate-900 text-green-400 p-4 rounded text-xs overflow-auto">
                        {JSON.stringify({ data: teamMembers, error: teamMembersError }, null, 2)}
                    </pre>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>3. Profile Visibility Check</CardTitle></CardHeader>
                <CardContent>
                    <p className="mb-2 text-sm text-gray-500">Can I see ANY profiles?</p>
                    <pre className="bg-slate-900 text-green-400 p-4 rounded text-xs overflow-auto">
                        {JSON.stringify({ data: anyProfile, error: profileError }, null, 2)}
                    </pre>
                </CardContent>
            </Card>
        </div>
    )
}
