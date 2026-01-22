
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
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
    if (path.startsWith('/_next') || path.startsWith('/api') || path.startsWith('/static') || path === '/favicon.ico') {
        return response
    }

    // 3. Logic
    const isAuthRoute = path === '/login'
    const isOnboardingRoute = path === '/onboarding'

    if (!user) {
        if (!isAuthRoute) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
        return response
    }

    // User is logged in
    if (isAuthRoute) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Check onboarding status
    // We need to fetch profile. 
    // Optimization: Could store 'is_onboarded' in user_metadata to avoid DB call middleware 
    // but plan said "check their is_onboarded status in the database".
    // Note: DB calls in middleware can be expensive. 
    // Better approach: Retrieve from metadata if possible, but let's stick to simple DB call for MVP or 
    // rely on the page protection if middleware is too complex/slow.
    // Actually, Supabase `getUser` validates the session. Detailed profile check might be better done in layouts?
    // But plan says "Onboarding Gate (Middleware)". So I will do it here.

    // WARNING: Creating a DB client in middleware is fine with supabase-ssr.
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_onboarded')
        .eq('id', user.id)
        .single()

    const isOnboarded = profile?.is_onboarded

    if (!isOnboarded && !isOnboardingRoute) {
        return NextResponse.redirect(new URL('/onboarding', request.url))
    }

    if (isOnboarded && isOnboardingRoute) {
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
