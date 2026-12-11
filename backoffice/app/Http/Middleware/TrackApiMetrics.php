<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class TrackApiMetrics
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if ($request->is('api/*') && !$request->is('api/metrics')) {
            $method = strtolower($request->method());
            $status = $response->getStatusCode();
            $endpoint = $request->route()?->uri() ?? 'unmatched';

            $this->increment('gestion_demande_http_requests_total');
            $this->increment("gestion_demande_http_requests_by_method_status_total|{$method}|{$status}");
            $this->increment("gestion_demande_http_requests_by_endpoint_total|{$method}|{$status}|{$endpoint}");
        }

        if ($request->isMethod('post') && $request->is('api/login')) {
            $this->increment('gestion_demande_login_attempts_total');
            $metric = $response->getStatusCode() < 400
                ? 'gestion_demande_login_success_total'
                : 'gestion_demande_login_failure_total';

            $this->increment($metric);
        }

        return $response;
    }

    private function increment(string $key): void
    {
        DB::table('application_metrics')->insertOrIgnore([
            'name' => $key,
            'value' => 0,
        ]);

        DB::table('application_metrics')
            ->where('name', $key)
            ->increment('value');
    }
}
