<?php
declare(strict_types=1);

require __DIR__ . '/app/View.php';
$config = require __DIR__ . '/app/config.php';

header('Strict-Transport-Security: max-age=31536000');
header("Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'");
header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: geolocation=(), camera=(), microphone=(), payment=(), usb=()');

// nginx sends every non-file path here with the original REQUEST_URI.
$path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($path === '/api-doc/' || $path === '/api-doc/spec.json' || $path === '/api-doc/upload') { require __DIR__ . '/app/apidoc.php'; apidoc($config, $path); exit; }
if ($path === '/api-doc') { header('Location: /api-doc/', true, 301); exit; }

// Demo of the D.Burger site: static files, orders are not sent.
if ($path === '/dburger') { header('Location: /dburger/', true, 301); return; }
if ($path === '/dburger/') { header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-cache'); header('X-Robots-Tag: noindex, nofollow'); readfile(__DIR__ . '/dburger/index.html'); return; }

// One page, two languages; the old site lives on 3kunda.uz now.
if ($path !== '/' && $path !== '/ru/') { header('Location: ' . (str_starts_with($path, '/ru') ? '/ru/' : '/'), true, 302); return; } // return, not exit: the test reads the status
$lang = $path === '/ru/' ? 'ru' : 'uz';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
require __DIR__ . '/app/newyear.php';
