import { getStudentProfile } from '@/app/actions/teacher-student-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ArrowLeft, Phone, Calendar, Star, Activity, BookOpen, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ParentCodeCard } from './parent-code-card'

export const dynamic = 'force-dynamic'

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function StudentProfilePage({ params }: PageProps) {
    const { id } = await params
    const student = await getStudentProfile(id)

    if (!student) {
        notFound()
    }

    return (
        <div className="space-y-6">
            {/* Header / Back Button */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/students">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <h1 className="text-xl font-semibold text-gray-800">Student Profile</h1>
            </div>

            {/* Main Profile Card */}
            <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
                <CardContent className="p-8 relative z-10">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                        <Avatar className="h-24 w-24 border-4 border-white/20 shadow-xl">
                            <AvatarImage src={student.avatar_url} />
                            <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                                {student.full_name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 text-center md:text-left space-y-2">
                            <div className="flex flex-col md:flex-row md:items-center gap-2">
                                <h2 className="text-3xl font-bold">{student.full_name}</h2>
                                <Badge className="bg-white/20 hover:bg-white/30 text-white border-0 w-fit mx-auto md:mx-0">
                                    Roll No: {student.roll_number}
                                </Badge>
                            </div>

                            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-indigo-100 text-sm mt-2">
                                <div className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4" />
                                    <span>Standard: {student.standard}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    <span>Joined: {new Date(student.classes[0]?.joined_at || Date.now()).toLocaleDateString()}</span>
                                </div>
                                {student.parent_phone_number && (
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-4 h-4" />
                                        <span>Parent: {student.parent_phone_number}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* 1. Attendance */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium text-gray-500 uppercase tracking-wide flex items-center gap-2">
                            <Calendar className="w-4 h-4" /> Attendance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between mb-4">
                            <div className="text-4xl font-bold text-gray-900">{student.stats.attendance}</div>
                            <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">Excellent</Badge>
                        </div>
                        <Progress value={parseInt(student.stats.attendance)} className="h-2 bg-gray-100 [&>div]:bg-green-500" />
                        <p className="text-xs text-gray-400 mt-2">Based on last 30 days</p>
                    </CardContent>
                </Card>

                {/* 2. Soft Skills */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium text-gray-500 uppercase tracking-wide flex items-center gap-2">
                            <Star className="w-4 h-4" /> Soft Skills
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <SkillRow label="Communication" score={student.stats.soft_skills.communication} color="bg-blue-500" />
                        <SkillRow label="Collaboration" score={student.stats.soft_skills.collaboration} color="bg-purple-500" />
                        <SkillRow label="Innovation" score={student.stats.soft_skills.contribution} color="bg-amber-500" />
                    </CardContent>
                </Card>

                {/* 3. Live Class Analytics */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium text-gray-500 uppercase tracking-wide flex items-center gap-2">
                            <Activity className="w-4 h-4" /> Live Class Stats
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Attention Score</span>
                                <span className="font-semibold">{student.stats.live_class.attention_score}/100</span>
                            </div>
                            <Progress value={student.stats.live_class.attention_score} className="h-2" />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                                <MessageCircle className="w-4 h-4 text-indigo-500" />
                                <span className="text-sm font-medium">Polls Participation</span>
                            </div>
                            <span className="text-lg font-bold text-indigo-700">{student.stats.live_class.polls_participation}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* 4. Parent Connection Code */}
                <ParentCodeCard studentId={student.id} initialCode={student.parent_code} />

                {/* 4. Mastery Scores */}
                <Card className="lg:col-span-3">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium text-gray-500 uppercase tracking-wide flex items-center gap-2">
                            <BookOpen className="w-4 h-4" /> Subject Mastery Scores
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                            {student.stats.mastery.map((m) => (
                                <div key={m.subject} className="bg-gray-50 p-4 rounded-lg text-center">
                                    <h4 className="font-semibold text-gray-700 mb-2 truncate" title={m.subject}>{m.subject}</h4>
                                    <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle
                                                cx="40"
                                                cy="40"
                                                r="36"
                                                stroke="currentColor"
                                                strokeWidth="8"
                                                fill="transparent"
                                                className="text-gray-200"
                                            />
                                            <circle
                                                cx="40"
                                                cy="40"
                                                r="36"
                                                stroke="currentColor"
                                                strokeWidth="8"
                                                fill="transparent"
                                                strokeDasharray={2 * Math.PI * 36}
                                                strokeDashoffset={2 * Math.PI * 36 * (1 - m.score / 100)}
                                                className={
                                                    m.score >= 90 ? "text-green-500" :
                                                        m.score >= 75 ? "text-blue-500" :
                                                            m.score >= 60 ? "text-amber-500" : "text-red-500"
                                                }
                                            />
                                        </svg>
                                        <span className="absolute text-lg font-bold">{m.score}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}

function SkillRow({ label, score, color }: { label: string, score: number, color: string }) {
    // Score is 1-5, convert to percentage
    const percentage = (score / 5) * 100

    return (
        <div>
            <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-700">{label}</span>
                <span className="font-semibold text-gray-900">{score.toFixed(1)}/5</span>
            </div>
            <Progress value={percentage} className={`h-2 bg-gray-100 [&>div]:${color}`} />
        </div>
    )
}
