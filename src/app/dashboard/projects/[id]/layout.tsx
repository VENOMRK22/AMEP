import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Layout, Users, Activity, GraduationCap } from 'lucide-react'

export default async function ProjectLayout({
    children,
    params
}: {
    children: React.ReactNode
    params: Promise<{ id: string }>
}) {
    const { id: projectId } = await params
    const supabase = await createClient()

    const { data: project, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single()

    if (error || !project) {
        notFound()
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const tabs = [
        { name: 'Overview', href: `/dashboard/projects/${projectId}`, icon: Layout },
        { name: 'Teams (War Room)', href: `/dashboard/projects/${projectId}/teams`, icon: Users },
        { name: 'Monitor (Command Center)', href: `/dashboard/projects/${projectId}/monitor`, icon: Activity },
        { name: 'Grades (360 Grader)', href: `/dashboard/projects/${projectId}/grades`, icon: GraduationCap },
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/projects">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                    <p className="text-gray-500">{project.standard} • {project.subject}</p>
                </div>
            </div>

            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    {tabs.map((tab) => (
                        <Link
                            key={tab.name}
                            href={tab.href}
                            className={`
                                group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                                ${false // TODO: Add active state logic using usePathname in a client component wrapper
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                            `}
                        >
                            <tab.icon className="mr-2 h-4 w-4" />
                            {tab.name}
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="min-h-[500px]">
                {children}
            </div>
        </div>
    )
}
