
'use client'

import { useState, useActionState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { completeOnboarding } from '@/app/actions/onboarding-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Updated Data per User Request
const standards = ["7th", "8th", "9th", "10th"]
const divisions = ["A", "B", "C", "D"]
const mediums = ["English", "Marathi"]
const subjectsList = ["English", "Marathi", "Hindi", "Mathematics", "Science", "Geography", "History"]

// All class options for teachers
const classOptions = [
    "7th A", "7th B", "7th C", "7th D",
    "8th A", "8th B", "8th C", "8th D",
    "9th A", "9th B", "9th C", "9th D",
    "10th A", "10th B", "10th C", "10th D"
]

export default function OnboardingForm({ userRole }: { userRole: string }) {
    const [progress, setProgress] = useState(10)
    const [isLoading, setIsLoading] = useState(false)

    // Student State
    const [selectedStandard, setSelectedStandard] = useState("")
    const [selectedDivision, setSelectedDivision] = useState("")
    const [selectedMedium, setSelectedMedium] = useState("")

    // Teacher State
    const [teacherSubjects, setTeacherSubjects] = useState<string[]>([])
    const [teacherClasses, setTeacherClasses] = useState<string[]>([])
    const [classDropdownOpen, setClassDropdownOpen] = useState(false)

    useEffect(() => {
        // Determine progress based on filled fields
        let newProgress = 10
        if (userRole === 'student') {
            if (selectedStandard) newProgress += 20
            if (selectedDivision) newProgress += 20
            if (selectedMedium) newProgress += 20
            // We calculate roughly 80-90% for main fields, 100% on submit
        } else if (userRole === 'teacher') {
            if (teacherSubjects.length > 0) newProgress += 40
            if (teacherClasses.length > 0) newProgress += 45
        }
        setProgress(Math.min(newProgress, 95))
    }, [selectedStandard, selectedDivision, selectedMedium, teacherSubjects, teacherClasses, userRole])

    const [state, formAction] = useActionState(async (prev: any, formData: FormData) => {
        setIsLoading(true)
        const res = await completeOnboarding(formData)
        setIsLoading(false)
        return res
    }, null)

    // Handlers for Teacher Multi-select
    const toggleSubject = (subject: string) => {
        if (teacherSubjects.includes(subject)) {
            setTeacherSubjects(teacherSubjects.filter(s => s !== subject))
        } else {
            setTeacherSubjects([...teacherSubjects, subject])
        }
    }

    const toggleClass = (cls: string) => {
        if (teacherClasses.includes(cls)) {
            setTeacherClasses(teacherClasses.filter(c => c !== cls))
        } else {
            setTeacherClasses([...teacherClasses, cls])
        }
    }

    const removeClass = (cls: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setTeacherClasses(teacherClasses.filter(c => c !== cls))
    }

    const removeSubject = (subject: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setTeacherSubjects(teacherSubjects.filter(s => s !== subject))
    }


    return (
        <div className="w-full max-w-2xl mx-auto space-y-8">
            {/* Progress Bar */}
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-blue-900"
                    initial={{ width: "10%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-blue-950">Let's set up your {userRole === 'teacher' ? 'Teacher' : 'Student'} Profile</h1>
                <p className="text-gray-500">Complete these details to enter your digital classroom.</p>
            </div>

            <form action={formAction} className="space-y-8 bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                <input type="hidden" name="role" value={userRole} />

                {userRole === 'student' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-base font-medium text-blue-900">Standard</Label>
                                <SelectBox
                                    options={standards}
                                    value={selectedStandard}
                                    onChange={setSelectedStandard}
                                    placeholder="Std"
                                    name="standard"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-base font-medium text-blue-900">Division</Label>
                                <SelectBox
                                    options={divisions}
                                    value={selectedDivision}
                                    onChange={setSelectedDivision}
                                    placeholder="Div"
                                    name="division"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-base font-medium text-blue-900">Medium of Instruction</Label>
                            <SelectBox
                                options={mediums}
                                value={selectedMedium}
                                onChange={setSelectedMedium}
                                placeholder="Select Medium"
                                name="medium"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="rollNumber" className="text-base font-medium text-blue-900">Roll Number</Label>
                                <Input
                                    id="rollNumber"
                                    name="rollNumber"
                                    placeholder="e.g. 12"
                                    className="h-12 border-gray-200 focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactNumber" className="text-base font-medium text-blue-900">Contact Number</Label>
                                <Input
                                    id="contactNumber"
                                    name="contactNumber"
                                    placeholder="Parent's Mobile"
                                    className="h-12 border-gray-200 focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                )}

                {userRole === 'teacher' && (
                    <div className="space-y-6">
                        {/* Subjects - Checkbox Grid */}
                        <div className="space-y-3">
                            <Label className="text-base font-medium text-blue-900">Subjects you teach</Label>
                            <p className="text-sm text-gray-500">Select all subjects that apply</p>

                            {/* Selected Subjects as Badges */}
                            {teacherSubjects.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                                    {teacherSubjects.map(sub => (
                                        <Badge key={sub} variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200 gap-1 pl-3 pr-1.5 py-1.5 text-sm">
                                            {sub}
                                            <button
                                                type="button"
                                                onClick={(e) => removeSubject(sub, e)}
                                                className="ml-1 hover:bg-blue-300 rounded-full p-0.5 transition-colors"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {/* All Subjects Grid - Checkboxes */}
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {subjectsList.map(subject => {
                                    const isSelected = teacherSubjects.includes(subject)
                                    return (
                                        <button
                                            key={subject}
                                            type="button"
                                            onClick={() => toggleSubject(subject)}
                                            className={cn(
                                                "flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-left transition-all text-sm font-medium",
                                                isSelected
                                                    ? "border-blue-500 bg-blue-50 text-blue-900"
                                                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                                                isSelected
                                                    ? "bg-blue-500 border-blue-500"
                                                    : "border-gray-300 bg-white"
                                            )}>
                                                {isSelected && <Check className="w-3 h-3 text-white" />}
                                            </div>
                                            {subject}
                                        </button>
                                    )
                                })}
                            </div>
                            <input type="hidden" name="subjects" value={JSON.stringify(teacherSubjects)} />
                        </div>

                        {/* Classes - Dropdown Multi-select */}
                        <div className="space-y-3">
                            <Label className="text-base font-medium text-blue-900">Classes you teach</Label>
                            <p className="text-sm text-gray-500">Select classes from dropdown</p>

                            {/* Selected Classes as Badges */}
                            {teacherClasses.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
                                    {teacherClasses.map(cls => (
                                        <Badge key={cls} variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 gap-1 pl-3 pr-1.5 py-1.5 text-sm">
                                            {cls}
                                            <button
                                                type="button"
                                                onClick={(e) => removeClass(cls, e)}
                                                className="ml-1 hover:bg-emerald-300 rounded-full p-0.5 transition-colors"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {/* Dropdown for Classes */}
                            <Popover open={classDropdownOpen} onOpenChange={setClassDropdownOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={classDropdownOpen}
                                        className="w-full justify-between h-12 text-base font-normal border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/30"
                                    >
                                        {teacherClasses.length > 0
                                            ? `${teacherClasses.length} class${teacherClasses.length > 1 ? 'es' : ''} selected`
                                            : "Select classes..."
                                        }
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Search classes..." />
                                        <CommandList className="max-h-[300px]">
                                            <CommandEmpty>No class found.</CommandEmpty>
                                            <CommandGroup heading="7th Standard">
                                                {classOptions.filter(c => c.startsWith('7th')).map((cls) => (
                                                    <CommandItem key={cls} value={cls} onSelect={() => toggleClass(cls)}>
                                                        <Check className={cn("mr-2 h-4 w-4", teacherClasses.includes(cls) ? "opacity-100" : "opacity-0")} />
                                                        {cls}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            <CommandGroup heading="8th Standard">
                                                {classOptions.filter(c => c.startsWith('8th')).map((cls) => (
                                                    <CommandItem key={cls} value={cls} onSelect={() => toggleClass(cls)}>
                                                        <Check className={cn("mr-2 h-4 w-4", teacherClasses.includes(cls) ? "opacity-100" : "opacity-0")} />
                                                        {cls}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            <CommandGroup heading="9th Standard">
                                                {classOptions.filter(c => c.startsWith('9th')).map((cls) => (
                                                    <CommandItem key={cls} value={cls} onSelect={() => toggleClass(cls)}>
                                                        <Check className={cn("mr-2 h-4 w-4", teacherClasses.includes(cls) ? "opacity-100" : "opacity-0")} />
                                                        {cls}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            <CommandGroup heading="10th Standard">
                                                {classOptions.filter(c => c.startsWith('10th')).map((cls) => (
                                                    <CommandItem key={cls} value={cls} onSelect={() => toggleClass(cls)}>
                                                        <Check className={cn("mr-2 h-4 w-4", teacherClasses.includes(cls) ? "opacity-100" : "opacity-0")} />
                                                        {cls}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            <input type="hidden" name="classes" value={JSON.stringify(teacherClasses)} />
                        </div>
                    </div>
                )}

                {/* Action Button */}
                <Button
                    type="submit"
                    disabled={isLoading || (userRole === 'student' && (!selectedStandard || !selectedDivision || !selectedMedium)) || (userRole === 'teacher' && (teacherSubjects.length === 0 || teacherClasses.length === 0))}
                    className="w-full h-12 bg-blue-900 hover:bg-blue-800 text-white font-medium rounded-lg text-lg shadow-lg shadow-blue-900/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Verifying Profile...
                        </div>
                    ) : "Complete Setup & Enter Class"}
                </Button>
            </form>
        </div>
    )
}

function SelectBox({ options, value, onChange, placeholder, name }: any) {
    const [open, setOpen] = useState(false)
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between h-12 text-base font-normal border-gray-200 hover:border-blue-300 hover:bg-blue-50/30">
                    {value ? options.find((opt: string) => opt === value) || value : placeholder}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command>
                    <CommandInput placeholder={`Search ${placeholder.toLowerCase()}...`} />
                    <CommandList>
                        <CommandEmpty>No result found.</CommandEmpty>
                        <CommandGroup>
                            {options.map((opt: string) => (
                                <CommandItem key={opt} value={opt} onSelect={(currentValue) => {
                                    onChange(currentValue === value ? "" : currentValue)
                                    setOpen(false)
                                }}>
                                    <Check className={cn("mr-2 h-4 w-4", value === opt ? "opacity-100" : "opacity-0")} />
                                    {opt}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
            <input type="hidden" name={name} value={value} />
        </Popover>
    )
}
