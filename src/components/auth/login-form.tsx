
'use client'

import { useState, useActionState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { login, signup } from '@/app/actions/auth-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check, Lock, GraduationCap, School, Shield, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const roles = [
    { id: 'student', label: 'Student', icon: GraduationCap },
    { id: 'teacher', label: 'Teacher', icon: School },
    { id: 'parent', label: 'Parent', icon: Users },
]

export default function LoginForm() {
    // ... existing state ...
    const [isLogin, setIsLogin] = useState(true)
    const [selectedRole, setSelectedRole] = useState('student')
    const [secretKey, setSecretKey] = useState('')
    const [parentCode, setParentCode] = useState('') // Add state for parent code
    const [isLoading, setIsLoading] = useState(false)
    // ... existing formState ...
    const [formState, formAction] = useActionState(async (prevState: any, formData: FormData) => {
        setIsLoading(true)
        const action = isLogin ? login : signup
        // specific validation for client side shake can be here or done via server return
        const result = await action(formData)
        setIsLoading(false)
        return result
    }, null)

    const [shake, setShake] = useState(false)

    useEffect(() => {
        if (formState?.error) {
            setShake(true)
            const timer = setTimeout(() => setShake(false), 500)
            return () => clearTimeout(timer)
        }
    }, [formState])

    const isValidKey = secretKey.length >= 5 // Visual cue logic

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold tracking-tight text-[#214444]">
                    {isLogin ? 'Welcome back' : 'Create an account'}
                </h2>
                <p className="mt-2 text-sm text-[#214444]/70">
                    {isLogin ? "Enter your credentials to access your dashboard." : "Choose your role to get started."}
                </p>
            </div>

            <form action={formAction} className="space-y-6">
                {/* Role Selector */}
                {!isLogin && (
                    <div className="grid grid-cols-3 gap-3">
                        {roles.map((role) => {
                            const Icon = role.icon
                            const isSelected = selectedRole === role.id
                            return (
                                <div
                                    key={role.id}
                                    onClick={() => setSelectedRole(role.id)}
                                    className={cn(
                                        "cursor-pointer flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 relative group",
                                        isSelected
                                            ? "border-[#214444] bg-[#214444]/5"
                                            : "border-gray-100 hover:border-[#214444]/30 bg-white"
                                    )}
                                >
                                    {isSelected && (
                                        <div className="absolute top-1 right-1 bg-[#214444] rounded-full p-0.5">
                                            <Check className="w-2 h-2 text-[#EFE8D8]" />
                                        </div>
                                    )}
                                    <Icon className={cn("w-6 h-6 mb-1", isSelected ? "text-[#214444]" : "text-gray-400 group-hover:text-[#214444]/70")} />
                                    <span className={cn("text-xs font-semibold", isSelected ? "text-[#214444]" : "text-gray-500")}>
                                        {role.label}
                                    </span>
                                </div>
                            )
                        })}
                        <input type="hidden" name="role" value={selectedRole} />
                    </div>
                )}

                <div className="space-y-4">
                    {/* Default Fields */}
                    {!isLogin && (
                        <div className="space-y-2">
                            <Label htmlFor="fullName" className="text-[#214444] font-medium">Full Name</Label>
                            <Input
                                id="fullName"
                                name="fullName"
                                placeholder="John Doe"
                                required
                                className="h-12 border-gray-200 focus:border-[#214444] focus:ring-4 focus:ring-[#214444]/10 transition-all text-base bg-white"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="email" className="text-[#214444] font-medium">Email Address</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="name@school.com"
                            required
                            className="h-12 border-gray-200 focus:border-[#214444] focus:ring-4 focus:ring-[#214444]/10 transition-all text-base bg-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password" className="text-[#214444] font-medium">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            required
                            className="h-12 border-gray-200 focus:border-[#214444] focus:ring-4 focus:ring-[#214444]/10 transition-all text-base bg-white"
                        />
                    </div>

                    {/* Teacher Secret Key Animation */}
                    <AnimatePresence>
                        {!isLogin && selectedRole === 'teacher' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="space-y-2">
                                    <Label htmlFor="secretKey" className="text-[#214444] font-medium flex items-center gap-2">
                                        School Secret Key
                                        <span className="text-xs font-normal text-gray-500">(Required for Teachers)</span>
                                    </Label>
                                    <motion.div
                                        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                                        transition={{ type: 'tween', duration: 0.4 }}
                                        className="relative"
                                    >
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                            <Lock className={cn("w-4 h-4 transition-colors", isValidKey ? "text-amber-500" : "text-gray-400")} />
                                        </div>
                                        <Input
                                            id="secretKey"
                                            name="secretKey"
                                            type="password"
                                            placeholder="Enter key provided by admin"
                                            className="h-12 pl-10 border-gray-200 focus:border-[#214444] focus:ring-4 focus:ring-[#214444]/10 transition-all text-base bg-white"
                                            value={secretKey}
                                            onChange={(e) => setSecretKey(e.target.value)}
                                        />
                                    </motion.div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Parent Connection Code Animation */}
                    <AnimatePresence>
                        {!isLogin && selectedRole === 'parent' && (
                            <motion.div
                                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="space-y-2">
                                    <Label htmlFor="parentCode" className="text-blue-950 font-medium flex items-center gap-2">
                                        Parent Connection Code
                                        <span className="text-xs font-normal text-gray-500">(Required)</span>
                                    </Label>
                                    <motion.div
                                        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                                        transition={{ type: 'tween', duration: 0.4 }}
                                        className="relative"
                                    >
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                            <Users className="w-4 h-4 text-gray-400" />
                                        </div>
                                        <Input
                                            id="parentCode"
                                            name="parentCode"
                                            type="text"
                                            placeholder="Enter 6-char code from student"
                                            className="h-12 pl-10 border-gray-200 focus:border-blue-700 focus:ring-4 focus:ring-blue-100 transition-all text-base uppercase font-mono"
                                            value={parentCode}
                                            onChange={(e) => setParentCode(e.target.value.trim().toUpperCase())}
                                            maxLength={6}
                                        />
                                    </motion.div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Error Message */}
                {formState?.error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-sm text-red-600"
                    >
                        <Shield className="w-4 h-4" />
                        {formState.error}
                    </motion.div>
                )}

                {/* Success Message */}
                {formState && 'success' in formState && formState.success && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-green-50 border border-green-100 rounded-lg flex items-center gap-2 text-sm text-green-600"
                    >
                        <Check className="w-4 h-4" />
                        {formState.success}
                    </motion.div>
                )}

                <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 bg-[#214444] hover:bg-[#214444]/90 text-[#EFE8D8] font-medium rounded-lg text-base shadow-lg shadow-[#214444]/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                    {isLoading ? (isLogin ? 'Signing in...' : 'Creating profile...') : (isLogin ? 'Sign In' : 'Create Account')}
                </Button>

                <div className="text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin)
                            // Reset state on toggle
                            setSelectedRole('student')
                            setSecretKey('')
                        }}
                        className="text-sm font-medium text-[#214444] hover:text-[#214444]/80 hover:underline transition-colors"
                    >
                        {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                    </button>

                    {/* Demo Tools */}
                    <div className="mt-8 pt-4 border-t border-gray-100">
                        <Button
                            type="button"
                            variant="outline"
                            className="text-xs text-gray-500 hover:text-gray-900 border-dashed"
                            onClick={async () => {
                                const { loginAsDemoParent } = await import('@/app/actions/demo-actions')
                                const res = await loginAsDemoParent()
                                if (res?.error) alert(res.error)
                            }}
                        >
                            Or Login as Demo Parent
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}
