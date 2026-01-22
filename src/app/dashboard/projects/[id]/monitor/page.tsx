import { getProjectTeamsSummary } from '@/app/actions/monitor-actions'
import { CommandCenter } from '@/components/pbl/command-center'

export default async function MonitorPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: projectId } = await params
    const monitorData = await getProjectTeamsSummary(projectId)

    return (
        <CommandCenter initialData={monitorData} />
    )
}
