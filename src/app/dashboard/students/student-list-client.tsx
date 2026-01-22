'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Users, Phone, Download, Filter } from 'lucide-react'
import Link from 'next/link'
import { getAllMyStudents, StudentSummary } from '@/app/actions/teacher-student-actions'
import { toast } from 'sonner'
import { unparse } from 'papaparse'

interface StudentListClientProps {
    classes: { id: string, name: string, standard: string }[]
}

export function StudentListClient({ classes }: StudentListClientProps) {
    const [selectedClassId, setSelectedClassId] = useState<string>('')
    const [students, setStudents] = useState<StudentSummary[]>([])
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    async function handleClassChange(classId: string) {
        setSelectedClassId(classId)
        setLoading(true)
        try {
            const data = await getAllMyStudents(classId)
            setStudents(data)
        } catch (error) {
            toast.error('Failed to fetch students')
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const filteredStudents = students.filter(student =>
        student.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.roll_number.toLowerCase().includes(searchQuery.toLowerCase())
    )

    function handleExport() {
        if (students.length === 0) {
            toast.error('No data to export')
            return
        }

        const dataToExport = students.map(s => ({
            'Full Name': s.full_name,
            'Roll Number': s.roll_number,
            'Class': s.class_name,
            'Standard': s.standard,
            'Parent Phone': s.parent_phone_number,
            'Attendance': s.attendance,
            'Collaboration': s.soft_skills.collaboration,
            'Contribution': s.soft_skills.contribution,
            'Communication': s.soft_skills.communication
        }))

        const csv = unparse(dataToExport)
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)

        link.setAttribute('href', url)
        link.setAttribute('download', `students_export_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Students</h1>
                    <p className="text-gray-500">Select a class to view and manage students</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Select value={selectedClassId} onValueChange={handleClassChange}>
                        <SelectTrigger className="w-[200px] bg-white">
                            <SelectValue placeholder="Select Class" />
                        </SelectTrigger>
                        <SelectContent>
                            {classes.map(c => (
                                <SelectItem key={c.id} value={c.id}>
                                    {c.name} ({c.standard})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {selectedClassId && (
                        <div className="relative w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Search students..."
                                className="pl-9 bg-white"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    )}

                    {selectedClassId && (
                        <Button variant="outline" className="gap-2 bg-white" onClick={handleExport}>
                            <Download className="w-4 h-4" />
                            Export
                        </Button>
                    )}
                </div>
            </div>

            {!selectedClassId ? (
                <Card className="border-dashed bg-gray-50/50">
                    <CardContent className="py-20 text-center">
                        <Filter className="w-12 h-12 mx-auto text-indigo-200 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900">Select a Class</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mt-1">
                            Please select a class from the dropdown above to view the student list and access export options.
                        </p>
                    </CardContent>
                </Card>
            ) : loading ? (
                <Card className="border-dashed">
                    <CardContent className="py-20 text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
                        <p className="text-gray-500">Loading students...</p>
                    </CardContent>
                </Card>
            ) : filteredStudents.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="py-16 text-center">
                        <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900">No Students Found</h3>
                        <p className="text-gray-500">There are no students in this class matching your search.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredStudents.map((student) => (
                        <Link key={student.id} href={`/dashboard/students/${student.id}`}>
                            <Card className="hover:shadow-md transition-shadow cursor-pointer border-transparent hover:border-indigo-100 group">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-4">
                                        <Avatar className="h-12 w-12 border-2 border-white ring-2 ring-gray-100 group-hover:ring-indigo-100 transition-all">
                                            <AvatarImage src={student.avatar_url} />
                                            <AvatarFallback className="bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700">
                                                {student.full_name.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                                                {student.full_name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="secondary" className="text-xs font-normal">
                                                    Roll: {student.roll_number}
                                                </Badge>
                                                <span className="text-xs text-gray-500 truncate">
                                                    {student.class_name}
                                                </span>
                                            </div>
                                            {student.parent_phone_number && (
                                                <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-500">
                                                    <Phone className="w-3 h-3" />
                                                    {student.parent_phone_number}
                                                </div>
                                            )}
                                        </div>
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
