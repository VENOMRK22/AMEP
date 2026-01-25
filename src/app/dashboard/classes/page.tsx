
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CreateClassDialog } from '@/components/classes/create-class-dialog'
import { JoinClassDialog } from '@/components/classes/join-class-dialog'
import { GraduationCap, Users, BookOpen, Crown } from 'lucide-react'

export default async function ClassesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const userRole = profile?.role || 'student'

    // Fetch classes user is member of
    const { data: memberships } = await supabase
        .from('class_members')
        .select(`
            role,
            status,
            classes (
                id,
                name,
                standard,
                medium,
                join_code,
                created_by
            )
        `)
        .eq('user_id', user.id)

    // For students: if they're already in an active class, redirect directly to that class
    if (userRole === 'student') {
        const activeStudentMembership = memberships?.find(m => m.status === 'active' && m.role === 'student')
        if (activeStudentMembership && activeStudentMembership.classes) {
            if (activeStudentMembership.classes) {
                redirect(`/dashboard/classes/${activeStudentMembership.classes.id}`)
            }
        }
    }

    const activeClasses = memberships?.filter(m => m.status === 'active').map(m => ({
        ...m.classes,
        myRole: m.role
    })) || []

    const pendingClasses = memberships?.filter(m => m.status === 'pending').map(m => ({
        ...m.classes,
        myRole: m.role
    })) || []

    // Check if student is already in an active class (students can only be in one class)
    const studentAlreadyInClass = userRole === 'student' && activeClasses.some(c => c.myRole === 'student')

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Classes</h1>
                    <p className="text-gray-500">Manage and access your classes</p>
                </div>
                <div className="flex gap-3">
                    {/* Hide Join button for students already in a class */}
                    {!studentAlreadyInClass && (
                        <JoinClassDialog userRole={userRole as 'student' | 'teacher'} />
                    )}
                    {userRole === 'teacher' && <CreateClassDialog />}
                </div>
            </div>

            {/* Pending Requests (for teachers) */}
            {pendingClasses.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-amber-600">Pending Approval</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendingClasses.map((cls: any) => (
                            <Card key={cls.id} className="border-amber-200 bg-amber-50/50">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-lg text-amber-900">{cls.name}</CardTitle>
                                    <CardDescription>Waiting for approval</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex gap-2">
                                        <Badge variant="outline" className="border-amber-300 text-amber-700">
                                            {cls.standard}
                                        </Badge>
                                        <Badge variant="outline" className="border-amber-300 text-amber-700">
                                            {cls.medium}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Active Classes */}
            {activeClasses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeClasses.map((cls: any) => (
                        <Link key={cls.id} href={`/dashboard/classes/${cls.id}`}>
                            <Card className="hover:shadow-lg hover:border-indigo-200 transition-all cursor-pointer group h-full">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-3">
                                            <GraduationCap className="w-6 h-6 text-white" />
                                        </div>
                                        {cls.myRole === 'owner' && (
                                            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                                                <Crown className="w-3 h-3 mr-1" />
                                                Owner
                                            </Badge>
                                        )}
                                        {cls.myRole === 'teacher' && (
                                            <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                                                Teacher
                                            </Badge>
                                        )}
                                        {cls.myRole === 'student' && (
                                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                                                Student
                                            </Badge>
                                        )}
                                    </div>
                                    <CardTitle className="text-xl group-hover:text-indigo-600 transition-colors">
                                        {cls.name}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-2 mt-1">
                                        <BookOpen className="w-4 h-4" />
                                        {cls.standard} • {cls.medium.charAt(0).toUpperCase() + cls.medium.slice(1)} Medium
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Users className="w-4 h-4" />
                                            View Details
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            ) : (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                            <GraduationCap className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No classes yet</h3>
                        <p className="text-gray-500 mb-6 max-w-sm">
                            {userRole === 'teacher'
                                ? "Create a class to get started, or join an existing one with a code."
                                : "Ask your teacher for a class code to join."}
                        </p>
                        <div className="flex gap-3">
                            <JoinClassDialog userRole={userRole as 'student' | 'teacher'} />
                            {userRole === 'teacher' && <CreateClassDialog />}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
