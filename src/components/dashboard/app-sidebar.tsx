
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    BarChart,
    User,
    Settings,
    LogOut,
    Menu,
    X,
    Users,
    ClipboardList,
    GraduationCap,
    Briefcase,
    Brain,
    Video,
    Calendar
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { signout } from '@/app/actions/auth-actions'

// Student navigation items
const studentNavItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'My Class', icon: BookOpen, href: '/dashboard/classes' },
    { label: 'Start Learning', icon: Brain, href: '/dashboard/adaptive-learning' },
    { label: 'Projects', icon: Briefcase, href: '/dashboard/student-projects' },
    { label: 'Assignments', icon: FileText, href: '/dashboard/assignments' },
    { label: 'Live Session', icon: Video, href: '/dashboard/live-sessions' },
    { label: 'Attendance', icon: Calendar, href: '/dashboard/attendance' },
    { label: 'Profile', icon: User, href: '/dashboard/profile' },
    { label: 'Settings', icon: Settings, href: '/dashboard/settings' },
]

// Teacher navigation items
const teacherNavItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'My Classes', icon: GraduationCap, href: '/dashboard/classes' },
    { label: 'Projects', icon: Briefcase, href: '/dashboard/projects' },
    { label: 'Students', icon: Users, href: '/dashboard/students' },
    { label: 'Learning Analytics', icon: Brain, href: '/dashboard/learning-analytics' },
    { label: 'Assignments', icon: ClipboardList, href: '/dashboard/assignments' },
    { label: 'Live Sessions', icon: BarChart, href: '/dashboard/live-sessions' },
    { label: 'Profile', icon: User, href: '/dashboard/profile' },
    { label: 'Settings', icon: Settings, href: '/dashboard/settings' },
]

// Parent navigation items
const parentNavItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'My Children', icon: Users, href: '/dashboard/children' },
    { label: 'Settings', icon: Settings, href: '/dashboard/settings' },
]

// Admin navigation items
const adminNavItems = [
    { label: 'Overview', icon: LayoutDashboard, href: '/dashboard/admin' },
    { label: 'Users', icon: Users, href: '/dashboard/admin/users' },
    { label: 'Curriculum', icon: BookOpen, href: '/dashboard/admin/curriculum' },
    { label: 'Analytics', icon: BarChart, href: '/dashboard/admin/analytics' },
    { label: 'Settings', icon: Settings, href: '/dashboard/admin/settings' },
]

export function AppSidebar({ userRole = 'student', isOpen, onClose }: { userRole?: string, isOpen?: boolean, onClose?: () => void }) {
    const pathname = usePathname()
    const navItems = userRole === 'admin' ? adminNavItems :
        (userRole === 'teacher' ? teacherNavItems :
            (userRole === 'parent' ? parentNavItems : studentNavItems))

    return (
        <>
            <div className={cn(
                "h-screen w-64 bg-[#214444] border-r border-[#EFE8D8]/10 flex flex-col transition-all duration-300 fixed left-0 top-0 z-40 hidden md:flex"
            )}>
                <SidebarContent pathname={pathname} userRole={userRole} navItems={navItems} />
            </div>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 bg-black/50 z-40 md:hidden"
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                            className="fixed inset-y-0 left-0 w-64 bg-[#214444] z-50 md:hidden shadow-xl"
                        >
                            <div className="absolute top-2 right-2">
                                <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
                            </div>
                            <SidebarContent pathname={pathname} userRole={userRole} navItems={navItems} />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    )
}

function SidebarContent({ pathname, userRole, navItems }: { pathname: string, userRole: string, navItems: typeof studentNavItems }) {
    const isAdmin = userRole === 'admin'
    const isTeacher = userRole === 'teacher'

    return (
        <div className="flex flex-col h-full">
            <div className={cn(
                "p-6 border-b",
                isAdmin ? "border-red-100 bg-gradient-to-br from-red-50/50 to-transparent" :
                    (isTeacher ? "border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-transparent" : "border-gray-50")
            )}>
                <h1 className={cn(
                    "text-xl font-bold bg-clip-text text-transparent",
                    isAdmin ? "bg-gradient-to-r from-red-900 to-red-600" :
                        (isTeacher
                            ? "bg-gradient-to-r from-indigo-900 to-indigo-600"
                            : "bg-gradient-to-r from-blue-900 to-blue-600")
                )}>Quasar</h1>
                <span className={cn(
                    "text-xs font-medium uppercase tracking-wider",
                    isAdmin ? "text-red-400" :
                        (isTeacher ? "text-indigo-400" : "text-gray-400")
                )}>{userRole} Portal</span>
            </div>

            <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link key={item.href} href={item.href}>
                            <div className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                isActive
                                    ? isAdmin ? "bg-red-50 text-red-900" :
                                        (isTeacher
                                            ? "bg-indigo-50 text-indigo-900"
                                            : "bg-blue-50 text-blue-900")
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"

                            )}>
                                <item.icon className={cn(
                                    "w-4 h-4",
                                    isActive
                                        ? isAdmin ? "text-red-600" :
                                            (isTeacher ? "text-indigo-600" : "text-blue-600")
                                        : "text-gray-400"
                                )} />
                                {item.label}
                            </div>
                        </Link>
                    )
                })}
            </div>

            <div className="p-4 border-t border-[#EFE8D8]/10">
                <form action={signout}>
                    <Button variant="ghost" className="w-full justify-start text-[#EFE8D8]/70 hover:text-[#EFE8D8] hover:bg-[#EFE8D8]/10 gap-3">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </Button>
                </form>
            </div>
        </div>
    )
}
