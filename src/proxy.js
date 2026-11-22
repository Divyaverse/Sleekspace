import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * Next.js 16 Proxy Convention (replaces middleware)
 * Protects all /admin routes, manages Supabase auth cookie exchange,
 * and restricts unauthorized or unauthenticated visits.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  // We only run Proxy on /admin paths and admin API routes
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase credentials aren't set yet (initial local setup), allow login view
  if (!supabaseUrl || !supabaseAnonKey) {
    if (pathname === '/admin/login' || pathname === '/admin/reset-password') {
      return response;
    }
    // Redirect to login with notice
    return NextResponse.redirect(new URL('/admin/login?notice=setup_required', request.url));
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Fetch authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage =
    pathname === '/admin/login' || pathname === '/admin/reset-password';

  // 1. Unauthenticated user trying to access private dashboard
  if (!user && !isAuthPage) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated user trying to access login/reset-password
  if (user && isAuthPage) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  // 3. Role check for owner-only sections (e.g. /admin/team)
  if (user && pathname.startsWith('/admin/team')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active || profile.role !== 'owner') {
      return NextResponse.redirect(new URL('/admin?error=unauthorized', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
