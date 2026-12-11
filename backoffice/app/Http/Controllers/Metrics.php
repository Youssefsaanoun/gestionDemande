<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class Metrics extends Controller
{
    public function __invoke()
    {
        $metrics = [
            'gestion_demande_http_requests_total' => 'Nombre total de requêtes HTTP reçues par l’API',
            'gestion_demande_login_attempts_total' => 'Nombre total de tentatives de connexion',
            'gestion_demande_login_success_total' => 'Nombre total de connexions réussies',
            'gestion_demande_login_failure_total' => 'Nombre total de connexions échouées',
        ];

        $lines = [];

        foreach ($metrics as $name => $help) {
            $lines[] = "# HELP {$name} {$help}";
            $lines[] = "# TYPE {$name} counter";
            $value = DB::table('application_metrics')->where('name', $name)->value('value') ?? 0;
            $lines[] = $name . ' ' . (int) $value;
        }

        $requestMetrics = DB::table('application_metrics')
            ->where('name', 'like', 'gestion_demande_http_requests_by_method_status_total|%')
            ->orderBy('name')
            ->get();

        $name = 'gestion_demande_http_requests_by_method_status_total';
        $lines[] = "# HELP {$name} Requêtes HTTP par méthode et code de réponse";
        $lines[] = "# TYPE {$name} counter";

        foreach ($requestMetrics as $metric) {
            [, $method, $status] = explode('|', $metric->name);
            $lines[] = sprintf(
                '%s{method="%s",status="%s"} %d',
                $name,
                $method,
                $status,
                (int) $metric->value
            );
        }

        $endpointMetrics = DB::table('application_metrics')
            ->where('name', 'like', 'gestion_demande_http_requests_by_endpoint_total|%')
            ->orderBy('name')
            ->get();

        $name = 'gestion_demande_http_requests_by_endpoint_total';
        $lines[] = "# HELP {$name} Requêtes HTTP par endpoint, méthode et code de réponse";
        $lines[] = "# TYPE {$name} counter";

        foreach ($endpointMetrics as $metric) {
            [, $method, $status, $endpoint] = explode('|', $metric->name, 4);
            $endpoint = str_replace(["\\", '"', "\n", "\r"], ["\\\\", '\\"', '\\n', '\\r'], $endpoint);

            $lines[] = sprintf(
                '%s{endpoint="%s",method="%s",status="%s"} %d',
                $name,
                $endpoint,
                $method,
                $status,
                (int) $metric->value
            );
        }

        $lines[] = '# HELP http_requests_total HTTP requests handled by the Laravel API';
        $lines[] = '# TYPE http_requests_total counter';

        $httpSeries = [];
        foreach ($endpointMetrics as $metric) {
            [, $method, $status, $endpoint] = explode('|', $metric->name, 4);
            $method = strtolower($method);
            $seriesKey = json_encode([$method, $endpoint, $status]);

            if (!isset($httpSeries[$seriesKey])) {
                $httpSeries[$seriesKey] = [
                    'method' => $method,
                    'endpoint' => $endpoint,
                    'status' => $status,
                    'value' => 0,
                ];
            }

            $httpSeries[$seriesKey]['value'] += (int) $metric->value;
        }

        foreach ($httpSeries as $series) {
            $endpoint = str_replace(["\\", '"', "\n", "\r"], ["\\\\", '\\"', '\\n', '\\r'], $series['endpoint']);

            $lines[] = sprintf(
                'http_requests_total{method="%s",endpoint="%s",status="%s"} %d',
                $series['method'],
                $endpoint,
                $series['status'],
                $series['value']
            );
        }

        return response(implode("\n", $lines) . "\n", 200)
            ->header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    }
}
