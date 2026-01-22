
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { MobileHeader } from './mobile-header'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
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

    return (
        <div className="min-h-screen bg-gray-50/50">
            <AppSidebar userRole={userRole} />

            <div className="md:ml-64 transition-all duration-300">
                <MobileHeader userRole={userRole} />

                <main className="p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    )
}
