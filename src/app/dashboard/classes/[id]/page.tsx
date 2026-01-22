
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    ArrowLeft, Users, BookOpen, Calendar, Copy, Check, Crown,
    CheckCircle, XCircle, Clock
} from 'lucide-react'
import { ApproveRejectButtons } from '@/components/classes/approve-buttons'
import { SubjectsGrid } from '@/components/classes/subjects-grid'
import { TimetableBuilder } from '@/components/classes/timetable-builder'
import { getTimetable, getClassSubjects } from '@/app/actions/timetable-actions'

export default async function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: classId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Get class info
    const { data: classData, error } = await supabase
        .from('classes')
        .select('*')
        .eq('id', classId)
        .single()

    if (error || !classData) {
        notFound()
    }

    // Get members
    const { data: members, error: membersError } = await supabase
        .from('class_members')
        .select(`
            id,
            role,
            subject,
            roll_number,
            status,
            joined_at,
            user_id,
            profiles (
                id,
                full_name
            )
        `)
        .eq('class_id', classId)
        .order('roll_number', { ascending: true, nullsFirst: false })

    // Debug logging
    console.log('=== CLASS MEMBERS DEBUG ===')
    console.log('Class ID:', classId)
    console.log('Members error:', membersError?.message, membersError?.code, membersError?.details)
    console.log('All members count:', members?.length)
    console.log('===========================')


    const isOwner = classData.created_by === user.id
    const activeMembers = members?.filter(m => m.status === 'active') || []
    const students = activeMembers.filter(m => m.role === 'student')
    const teachers = activeMembers.filter(m => m.role === 'teacher' || m.role === 'owner')
    const pendingRequests = members?.filter(m => m.status === 'pending') || []

    console.log('Is Owner:', isOwner)
    console.log('Pending Requests Count:', pendingRequests.length)

    // Get subjects for this standard and medium (with id for fetching lessons)
    const { data: standardData } = await supabase
        .from('standards')
        .select('id')
        .eq('name', classData.standard)
        .single()

    const { data: subjects } = await supabase
        .from('subjects')
        .select('id, name')
        .eq('standard_id', standardData?.id)
        .eq('medium', classData.medium)
        .eq('medium', classData.medium)
        .order('sequence', { ascending: true })

    // Fetch Timetable Data
    const timetable = await getTimetable(classId)
    const timetableSubjects = await getClassSubjects(classId)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start gap-4">
                <Link href="/dashboard/classes">
                    <Button variant="ghost" size="icon" className="mt-1">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-2xl font-bold text-gray-900">{classData.name}</h1>
                        {isOwner && (
                            <Badge className="bg-amber-100 text-amber-700">
                                <Crown className="w-3 h-3 mr-1" />
                                Owner
                            </Badge>
                        )}
                    </div>
                    <p className="text-gray-500">
                        {classData.standard} • {classData.medium.charAt(0).toUpperCase() + classData.medium.slice(1)} Medium
                    </p>
                </div>
                {isOwner && (
                    <div className="bg-gray-50 border rounded-lg px-4 py-2 text-center">
                        <p className="text-xs text-gray-500 mb-1">Join Code</p>
                        <p className="font-mono font-bold text-lg tracking-wider">{classData.join_code}</p>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <Tabs defaultValue="subjects" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="subjects" className="gap-2">
                        <BookOpen className="w-4 h-4" />
                        Subjects
                    </TabsTrigger>
                    <TabsTrigger value="timetable" className="gap-2">
                        <Calendar className="w-4 h-4" />
                        Timetable
                    </TabsTrigger>
                    <TabsTrigger value="students" className="gap-2">
                        <Users className="w-4 h-4" />
                        Students ({students.length})
                    </TabsTrigger>
                    <TabsTrigger value="teachers" className="gap-2 relative">
                        <BookOpen className="w-4 h-4" />
                        Teachers ({teachers.length})
                        {isOwner && pendingRequests.length > 0 && (
                            <span className="ml-1 bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                {pendingRequests.length}
                            </span>
                        )}
                    </TabsTrigger>
                </TabsList>

                {/* Subjects Tab */}
                <TabsContent value="subjects">
                    <Card>
                        <CardHeader>
                            <CardTitle>Subjects</CardTitle>
                            <CardDescription>Click on a subject to view its lessons • {classData.standard} {classData.medium} medium</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {subjects && subjects.length > 0 ? (
                                <SubjectsGrid
                                    subjects={subjects}
                                    classId={classId}
                                    classStandard={classData.standard}
                                    classMedium={classData.medium}
                                />
                            ) : (
                                <p className="text-gray-500 text-center py-8">
                                    No subjects found. Make sure to run the curriculum SQL.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="timetable" className="min-h-[600px]">
                    <Card className="h-full border-0 shadow-none bg-transparent">
                        <CardHeader className="px-0 pt-0">
                            <CardTitle>Timetable</CardTitle>
                            <CardDescription>Drag subjects to schedule classes. Click slots to set time.</CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <TimetableBuilder
                                classId={classId}
                                initialTimetable={timetable}
                                availableSubjects={timetableSubjects}
                                readOnly={!isOwner && !teachers.some(t => t.user_id === user.id)}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Students Tab */}
                <TabsContent value="students">
                    <Card>
                        <CardHeader>
                            <CardTitle>Students</CardTitle>
                            <CardDescription>Sorted by roll number</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {students.length > 0 ? (
                                <div className="divide-y">
                                    {students.map((student: any) => (
                                        <div key={student.id} className="flex items-center gap-4 py-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700">
                                                {student.roll_number}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{student.profiles?.full_name || 'Unknown'}</p>
                                                <p className="text-sm text-gray-500">Roll No. {student.roll_number}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-8">No students have joined yet</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Teachers Tab */}
                <TabsContent value="teachers">
                    <div className="space-y-4">
                        {/* Pending Requests Section (Owner Only) */}
                        {isOwner && pendingRequests.length > 0 && (
                            <Card className="border-amber-200 bg-amber-50">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-lg text-amber-700 flex items-center gap-2">
                                        <Clock className="w-5 h-5" />
                                        Pending Requests ({pendingRequests.length})
                                    </CardTitle>
                                    <CardDescription className="text-amber-600">
                                        Teachers waiting for your approval
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {pendingRequests.map((req: any) => (
                                            <div key={req.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-amber-100">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                                                        <Clock className="w-5 h-5 text-amber-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{req.profiles?.full_name || 'Unknown'}</p>
                                                        <p className="text-sm text-gray-500">Wants to teach: <strong>{req.subject}</strong></p>
                                                    </div>
                                                </div>
                                                <ApproveRejectButtons memberId={req.id} />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Active Teachers */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Active Teachers</CardTitle>
                                <CardDescription>Subject teachers in this class</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {teachers.length > 0 ? (
                                    <div className="divide-y">
                                        {teachers.map((teacher: any) => (
                                            <div key={teacher.id} className="flex items-center gap-4 py-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                                    {teacher.role === 'owner' ? (
                                                        <Crown className="w-5 h-5 text-amber-600" />
                                                    ) : (
                                                        <BookOpen className="w-5 h-5 text-indigo-600" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900">{teacher.profiles?.full_name || 'Unknown'}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {teacher.role === 'owner' ? 'Class Owner' : teacher.subject}
                                                    </p>
                                                </div>
                                                {teacher.role === 'owner' && (
                                                    <Badge variant="outline" className="border-amber-300 text-amber-700">Owner</Badge>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-8">No teachers yet</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
