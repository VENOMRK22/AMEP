
'use client'

import { useState } from 'react'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'

export function MobileHeader({ userRole }: { userRole: string }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const isTeacher = userRole === 'teacher'

    return (
        <>
            <AppSidebar
                userRole={userRole}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />
            <header className="h-16 bg-[#FDFBF7] border-b border-[#214444]/10 flex items-center px-4 md:hidden sticky top-0 z-30">
                <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)}>
                    <Menu className="w-5 h-5 text-[#214444]" />
                </Button>
                <span className="ml-2 font-semibold text-[#214444]">
                    {isTeacher ? 'Teacher' : 'Student'} Portal
                </span>
            </header>
        </>
    )
}
