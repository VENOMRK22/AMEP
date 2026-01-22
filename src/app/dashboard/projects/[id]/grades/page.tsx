import { getProjectGrades } from '@/app/actions/pbl-actions'
import { Grader } from '@/components/pbl/grader-360'

export default async function GradesPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: projectId } = await params
    const gradesData = await getProjectGrades(projectId)

    return (
        <Grader initialData={gradesData} projectId={projectId} />
    )
}
