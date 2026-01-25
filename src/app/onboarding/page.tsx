
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import OnboardingForm from '@/components/onboarding/onboarding-form'

export default async function OnboardingPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch current profile to get role
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (profile?.is_onboarded || profile?.role === 'parent') {
        redirect('/dashboard')
    }

    const role = profile?.role || 'student'

    return (
        <main className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4">
            <div className="w-full max-w-4xl">
                <OnboardingForm userRole={role} />
            </div>
        </main>
    )
}
