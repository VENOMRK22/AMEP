
import LoginForm from '@/components/auth/login-form'
import Image from 'next/image'

export default function LoginPage() {
    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-gray-50">
            {/* Left Side - 40% */}
            <div className="lg:col-span-5 flex flex-col justify-center items-center p-8 lg:p-12 bg-white shadow-2xl z-10 relative">
                <div className="w-full max-w-md mb-8">
                    {/* Logo placeholder */}
                    <div className="flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 bg-blue-900 rounded-lg"></div>
                        <span className="text-xl font-bold text-blue-950">Quasar</span>
                    </div>
                </div>
                <LoginForm />
            </div>

            {/* Right Side - 60% */}
            <div className="hidden lg:col-span-7 lg:flex flex-col justify-center items-center relative overflow-hidden bg-blue-950">
                {/* Background Effect */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-800 via-blue-950 to-black opacity-80"></div>

                {/* Content Overlay */}
                <div className="relative z-10 max-w-lg text-center p-8 backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 shadow-2xl">
                    <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
                        Master Your Learning Journey
                    </h1>
                    <p className="text-blue-100 text-lg leading-relaxed mb-8">
                        "Education is the passport to the future, for tomorrow belongs to those who prepare for it today."
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full bg-blue-200 border-2 border-blue-950 flex items-center justify-center text-xs font-bold text-blue-900">
                                    U{i}
                                </div>
                            ))}
                        </div>
                        <div className="text-sm font-medium text-blue-200">
                            Join 5,000+ students today
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}
