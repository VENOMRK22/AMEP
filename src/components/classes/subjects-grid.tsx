
import Link from 'next/link'
import { BookOpen, ChevronRight } from 'lucide-react'

interface Subject {
    id: number
    name: string
}

export function SubjectsGrid({
    subjects,
    classId,
    classStandard,
    classMedium
}: {
    subjects: Subject[]
    classId: string
    classStandard: string
    classMedium: string
}) {
    // Get color based on subject name
    const getSubjectColor = (name: string) => {
        const colors: { [key: string]: { bg: string; icon: string; hover: string; border: string } } = {
            'English': { bg: 'bg-blue-50', icon: 'text-blue-500', hover: 'hover:border-blue-300 hover:bg-blue-100', border: 'border-blue-100' },
            'Marathi': { bg: 'bg-orange-50', icon: 'text-orange-500', hover: 'hover:border-orange-300 hover:bg-orange-100', border: 'border-orange-100' },
            'मराठी': { bg: 'bg-orange-50', icon: 'text-orange-500', hover: 'hover:border-orange-300 hover:bg-orange-100', border: 'border-orange-100' },
            'Hindi': { bg: 'bg-green-50', icon: 'text-green-500', hover: 'hover:border-green-300 hover:bg-green-100', border: 'border-green-100' },
            'हिंदी': { bg: 'bg-green-50', icon: 'text-green-500', hover: 'hover:border-green-300 hover:bg-green-100', border: 'border-green-100' },
            'Mathematics': { bg: 'bg-purple-50', icon: 'text-purple-500', hover: 'hover:border-purple-300 hover:bg-purple-100', border: 'border-purple-100' },
            'गणित': { bg: 'bg-purple-50', icon: 'text-purple-500', hover: 'hover:border-purple-300 hover:bg-purple-100', border: 'border-purple-100' },
            'Science and Technology': { bg: 'bg-cyan-50', icon: 'text-cyan-500', hover: 'hover:border-cyan-300 hover:bg-cyan-100', border: 'border-cyan-100' },
            'विज्ञान आणि तंत्रज्ञान': { bg: 'bg-cyan-50', icon: 'text-cyan-500', hover: 'hover:border-cyan-300 hover:bg-cyan-100', border: 'border-cyan-100' },
            'History and Political Science': { bg: 'bg-amber-50', icon: 'text-amber-500', hover: 'hover:border-amber-300 hover:bg-amber-100', border: 'border-amber-100' },
            'इतिहास व राज्यशास्त्र': { bg: 'bg-amber-50', icon: 'text-amber-500', hover: 'hover:border-amber-300 hover:bg-amber-100', border: 'border-amber-100' },
            'Geography': { bg: 'bg-emerald-50', icon: 'text-emerald-500', hover: 'hover:border-emerald-300 hover:bg-emerald-100', border: 'border-emerald-100' },
            'भूगोल': { bg: 'bg-emerald-50', icon: 'text-emerald-500', hover: 'hover:border-emerald-300 hover:bg-emerald-100', border: 'border-emerald-100' },
        }
        return colors[name] || { bg: 'bg-indigo-50', icon: 'text-indigo-500', hover: 'hover:border-indigo-300 hover:bg-indigo-100', border: 'border-indigo-100' }
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub) => {
                const colors = getSubjectColor(sub.name)
                return (
                    <Link
                        key={sub.id}
                        href={`/dashboard/classes/${classId}/subject/${sub.id}`}
                        className={`group relative block rounded-xl border-2 ${colors.border} ${colors.bg} ${colors.hover} p-5 transition-all duration-200 hover:shadow-lg hover:-translate-y-1`}
                    >
                        <div className="flex items-start justify-between">
                            <div className={`w-12 h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center mb-3`}>
                                <BookOpen className={`w-6 h-6 ${colors.icon}`} />
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="font-semibold text-gray-900 text-lg mb-1">{sub.name}</h3>
                        <p className="text-sm text-gray-500">Click to view lessons</p>
                    </Link>
                )
            })}
        </div>
    )
}
