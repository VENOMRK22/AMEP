import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getStudentProjects } from '@/app/actions/student-pbl-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Users, BookOpen, Bell, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default async function StudentProjectsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Verify user is a student
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role === 'teacher') {
        redirect('/dashboard/projects')
    }

    const projects = await getStudentProjects()

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
                    <p className="text-gray-500 mt-1">View and manage your assigned projects</p>
                </div>
            </div>

            {/* Projects Grid */}
            {projects.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                            <BookOpen className="w-8 h-8 text-blue-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Yet</h3>
                        <p className="text-gray-500 max-w-sm">
                            Your teacher hasn't assigned any projects yet. Check back soon!
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <Link key={project.id} href={`/dashboard/student-projects/${project.id}`}>
                            <Card className="h-full hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden">
                                {project.is_new && (
                                    <div className="absolute top-3 right-3">
                                        <Badge className="bg-red-500 text-white animate-pulse gap-1">
                                            <Bell className="w-3 h-3" />
                                            New
                                        </Badge>
                                    </div>
                                )}

                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <Badge variant="outline" className="mb-2 text-xs">
                                                {project.subject || 'Project'}
                                            </Badge>
                                            <CardTitle className="text-lg group-hover:text-blue-600 transition-colors line-clamp-2">
                                                {project.title}
                                            </CardTitle>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    {project.driving_question && (
                                        <p className="text-sm text-gray-600 line-clamp-2 italic">
                                            "{project.driving_question}"
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {project.duration || 'TBD'}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <BookOpen className="w-3.5 h-3.5" />
                                            {project.class_name}
                                        </div>
                                    </div>

                                    {project.team_name ? (
                                        <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                                            <Users className="w-4 h-4 text-blue-600" />
                                            <span className="text-sm font-medium text-blue-900">
                                                {project.team_name}
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 p-2 bg-amber-50 rounded-lg">
                                            <Users className="w-4 h-4 text-amber-600" />
                                            <span className="text-sm font-medium text-amber-900">
                                                No team assigned yet
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-end text-blue-600 text-sm font-medium">
                                        View Details
                                        <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
