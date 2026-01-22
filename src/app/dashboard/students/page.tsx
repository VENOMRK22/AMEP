import { getMyTeachingClasses } from '@/app/actions/teacher-student-actions'
import { StudentListClient } from './student-list-client'

export const dynamic = 'force-dynamic'

export default async function StudentsPage() {
    const classes = await getMyTeachingClasses()

    return <StudentListClient classes={classes} />
}
