
import LoginForm from '@/components/auth/login-form'
import Image from 'next/image'

export default function LoginPage() {
    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#EFE8D8]">
            {/* Left Side - 40% */}
            <div className="lg:col-span-5 flex flex-col justify-center items-center p-8 lg:p-12 bg-[#FDFBF7] shadow-2xl z-10 relative text-[#214444]">
                <div className="w-full max-w-md mb-8">
                    {/* Logo */}
                    <div className="flex items-center gap-8 mb-16">
                        <div className="relative w-48 h-48">
                            <Image
                                src="/assets/mastree-logo.png"
                                alt="Logo"
                                fill
                                className="object-contain mix-blend-multiply"
                            />
                        </div>
                        <span className="text-6xl font-bold text-[#214444]">MASTREE</span>
                    </div>
                </div>
                <LoginForm />
            </div>

            {/* Right Side - 60% */}
            <div className="hidden lg:col-span-7 lg:flex flex-col justify-center items-center relative overflow-hidden bg-[#214444]">
                {/* Background Effect */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-teal-800 via-[#214444] to-black opacity-80"></div>

                {/* Content Overlay */}
                <div className="relative z-10 max-w-lg text-center p-8 backdrop-blur-md bg-[#EFE8D8]/5 rounded-2xl border border-[#EFE8D8]/10 shadow-2xl">
                    <h1 className="text-4xl font-bold text-[#EFE8D8] mb-6 leading-tight">
                        Master Your Learning Journey
                    </h1>
                    <p className="text-[#EFE8D8]/80 text-lg leading-relaxed mb-8">
                        "Education is the passport to the future, for tomorrow belongs to those who prepare for it today."
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full bg-[#EFE8D8] border-2 border-[#214444] flex items-center justify-center text-xs font-bold text-[#214444]">
                                    U{i}
                                </div>
                            ))}
                        </div>
                        <div className="text-sm font-medium text-[#EFE8D8]/80">
                            Join 5,000+ students today
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}
