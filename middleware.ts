import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Get pathname and search params
    const pathname = request.nextUrl.pathname;
    const searchParams = request.nextUrl.search;

     const  rocSid =  request.cookies.get('rocSid')?.value;
     const userId = request.cookies.get('userId')?.value;

     const hasValidSession = rocSid && userId && rocSid !== 'undefined' && userId !== 'undefined';
    // const hasSession = request.cookies.has('rocSid');


    if (hasValidSession && (pathname === '/')) {
        return NextResponse.redirect(new URL('/chat', request.url));
    }

    // Create response
    const response = NextResponse.next();

    // Set custom headers on the response
    response.headers.set('x-invoke-path', pathname);
    response.headers.set('x-pathname', pathname);
    response.headers.set('x-search-params', searchParams);
    response.headers.set('x-url', request.url);

    return response;
}

// Configure which routes the middleware runs on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
