<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SoloSite
{
    /**
     * A standalone single-bakery install (SOLO_SITE=true) has no platform to
     * sell or sign up for, so the SaaS marketing and registration pages 404.
     */
    public function handle(Request $request, Closure $next): Response
    {
        abort_if(config('solo.enabled') && $request->is(
            'register', 'landing', 'examples', 'blog*', 'tools*', 'cottage-food-laws*',
            'bakery-website-*', 'home-bakery-website', 'custom-cake-website', '*-alternative',
        ), 404);

        return $next($request);
    }
}
