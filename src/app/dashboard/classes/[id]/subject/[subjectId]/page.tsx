
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, BookOpen, FileText, GraduationCap, Layers } from 'lucide-react'

// Color palette for lesson types
const lessonTypeColors: { [key: string]: string } = {
    'Poem': 'bg-pink-100 text-pink-700 border-pink-200',
    'Prayer': 'bg-purple-100 text-purple-700 border-purple-200',
    'Sthulvachan': 'bg-amber-100 text-amber-700 border-amber-200',
    'स्थूलवाचन': 'bg-amber-100 text-amber-700 border-amber-200',
    'Purak Pathan': 'bg-teal-100 text-teal-700 border-teal-200',
    'पूरक पाठन': 'bg-teal-100 text-teal-700 border-teal-200',
    'गीत': 'bg-pink-100 text-pink-700 border-pink-200',
    'कविता': 'bg-pink-100 text-pink-700 border-pink-200',
    'संतवाणी': 'bg-purple-100 text-purple-700 border-purple-200',
}

export default async function SubjectLessonsPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string; subjectId: string }>
    searchParams: Promise<{ name?: string }>
}) {
    const { id: classId, subjectId } = await params
    const { name: subjectName } = await searchParams
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Get class info
    const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('name, standard, medium')
        .eq('id', classId)
        .single()

    if (classError || !classData) {
        notFound()
    }

    // Get subject info
    const { data: subjectData } = await supabase
        .from('subjects')
        .select('id, name')
        .eq('id', subjectId)
        .single()

    if (!subjectData) {
        notFound()
    }

    // Get all lessons for this subject
    const { data: lessons } = await supabase
        .from('lessons')
        .select('id, unit_name, name, lesson_type, sequence')
        .eq('subject_id', subjectId)
        .order('sequence', { ascending: true })

    // Group lessons by unit
    const groupedLessons: { [key: string]: any[] } = {}
    lessons?.forEach(lesson => {
        const unit = lesson.unit_name || 'Lessons'
        if (!groupedLessons[unit]) groupedLessons[unit] = []
        groupedLessons[unit].push(lesson)
    })

    const totalLessons = lessons?.length || 0
    const units = Object.keys(groupedLessons)

    return (
        <div className="space-y-6">
            {/* Hero Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6 md:p-8 text-white">
                {/* Background decoration */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
                </div>

                <div className="relative z-10">
                    <Link href={`/dashboard/classes/${classId}`}>
                        <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10 -ml-2 mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Class
                        </Button>
                    </Link>

                    <div className="flex items-start justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold">{subjectData.name}</h1>
                                    <p className="text-white/70">{classData.name}</p>
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:flex gap-3">
                            <div className="text-center px-4 py-2 rounded-lg bg-white/10 backdrop-blur">
                                <p className="text-2xl font-bold">{totalLessons}</p>
                                <p className="text-xs text-white/70">Lessons</p>
                            </div>
                            <div className="text-center px-4 py-2 rounded-lg bg-white/10 backdrop-blur">
                                <p className="text-2xl font-bold">{units.length}</p>
                                <p className="text-xs text-white/70">Units</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                        <Badge className="bg-white/20 text-white border-0">
                            <GraduationCap className="w-3 h-3 mr-1" />
                            {classData.standard} Standard
                        </Badge>
                        <Badge className="bg-white/20 text-white border-0">
                            <Layers className="w-3 h-3 mr-1" />
                            {classData.medium.charAt(0).toUpperCase() + classData.medium.slice(1)} Medium
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Mobile Stats */}
            <div className="grid grid-cols-2 gap-3 md:hidden">
                <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-indigo-600">{totalLessons}</p>
                        <p className="text-sm text-gray-500">Total Lessons</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-purple-600">{units.length}</p>
                        <p className="text-sm text-gray-500">Units</p>
                    </CardContent>
                </Card>
            </div>

            {/* Lessons List */}
            {units.length > 0 ? (
                <div className="space-y-6">
                    {units.map((unit, unitIdx) => (
                        <Card key={unit} className="overflow-hidden border-0 shadow-lg">
                            {unit !== 'Lessons' && (
                                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b py-4">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                                            {unitIdx + 1}
                                        </div>
                                        {unit}
                                    </CardTitle>
                                    <CardDescription>{groupedLessons[unit].length} lessons</CardDescription>
                                </CardHeader>
                            )}
                            <CardContent className={unit === 'Lessons' ? 'pt-6' : 'pt-4'}>
                                <div className="space-y-2">
                                    {groupedLessons[unit].map((lesson, idx) => (
                                        <Link
                                            key={lesson.id}
                                            href={`/dashboard/classes/${classId}/subject/${subjectId}/lesson/${lesson.id}`}
                                            className="group flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-all cursor-pointer"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-sm font-bold text-gray-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                {lesson.sequence}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900 group-hover:text-indigo-900 truncate">
                                                    {lesson.name}
                                                </p>
                                                {lesson.lesson_type && (
                                                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full border ${lessonTypeColors[lesson.lesson_type] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                        {lesson.lesson_type}
                                                    </span>
                                                )}
                                            </div>
                                            <FileText className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="border-dashed">
                    <CardContent className="py-16 text-center">
                        <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No Lessons Found</h3>
                        <p className="text-gray-500">
                            Make sure the curriculum data is loaded in the database.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
