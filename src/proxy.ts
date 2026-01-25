
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    // 1. Create Supabase Client
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        request.cookies.set(name, value)
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // 2. Get User
    const { data: { user } } = await supabase.auth.getUser()

    const path = request.nextUrl.pathname

    // Exclude auth routes, static assets, api
    if (path.startsWith('/_next') || path.startsWith('/api') || path.startsWith('/static') || path.startsWith('/assets') || path === '/favicon.ico') {
        return response
    }

    // 3. Logic
    const isLoginRoute = path === '/login' || path === '/signup'
    const isPublicRoute = path === '/' || isLoginRoute
    const isOnboardingRoute = path === '/onboarding'

    if (!user) {
        if (!isPublicRoute) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
        return response
    }

    // User is logged in
    if (isLoginRoute) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Check onboarding status
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_onboarded, role')
        .eq('id', user.id)
        .single()

    const isOnboarded = profile?.is_onboarded
    const isParent = profile?.role === 'parent'

    // Allow parents to bypass onboarding (since they go straight to dashboard)
    if (!isOnboarded && !isOnboardingRoute && !isParent) {
        return NextResponse.redirect(new URL('/onboarding', request.url))
    }

    if ((isOnboarded || isParent) && isOnboardingRoute) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return response
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
}
