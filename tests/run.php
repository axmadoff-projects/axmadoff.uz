<?php
// php tests/run.php — renders every page in a child PHP process, no network.
declare(strict_types=1);

$fail = 0;
function check(bool $ok, string $msg): void { global $fail; echo ($ok ? "ok   " : "FAIL ") . $msg . "\n"; if (!$ok) $fail++; }
$cfg = require __DIR__ . '/../app/config.php';

/** Render a path; returns [status, html]. */
function render(string $path): array {
    $code = '$_SERVER["REQUEST_URI"]=' . var_export($path, true) . '; ob_start(); require ' . var_export(__DIR__ . '/../index.php', true)
        . '; $o=ob_get_clean(); echo http_response_code() ?: 200, "\n", $o;';
    $out = (string) shell_exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code) . ' 2>&1');
    [$status, $html] = explode("\n", $out, 2) + [1 => ''];
    return [(int) $status, $html];
}

foreach (['/' => ['uz', 'Yangi 2027-yil muborak!'], '/ru/' => ['ru', 'С Новым 2027 годом!']] as $p => [$lang, $title]) {
    [$st, $html] = render($p);
    check($st === 200 && str_contains($html, "<html lang=\"$lang\" translate=\"no\">") && str_contains($html, "<title>$title</title>"), "$p: greeting in $lang");
    check(!preg_match('~(Warning|Notice|Fatal|Deprecated)~', $html), "$p: no PHP errors");
    check(substr_count($html, '<h1') === 1 && substr_count($html, '<li>') === 4 && str_contains($html, 'id="play"') && substr_count($html, 'class="box box--') === 3 && !str_contains($html, 'name="pin"'), "$p: one h1, four counters, no PIN");
}
check(render('/about/')[0] === 302, 'old page: redirect home');

// no browser "translate this page?" offer on the Uzbek pages
foreach (['/', '/dburger/'] as $u) { check(str_contains(render($u)[1], 'content="notranslate"') && str_contains(render($u)[1], 'translate="no"'), "$u: translation offer off"); }

// /dburger/: demo, must not look like a working shop
[$st, $html] = render('/dburger/');
check($st === 200 && str_contains($html, 'name="demo"') && str_contains($html, 'noindex'), '/dburger/: demo page, closed to search');
check(render('/dburger')[0] === 301 && !file_exists(__DIR__ . '/../dburger/order.php'), '/dburger: slash added, no order handler');
$info = json_decode((string) file_get_contents(__DIR__ . '/../dburger/img/food.json'), true);
check(count($info) === 33 && !array_filter(array_keys($info), fn($k) => !is_file(__DIR__ . "/../dburger/img/$k-z.webp")), '/dburger/: every dish has its pictures');
check(str_contains(file_get_contents(__DIR__ . '/../assets/newyear.js'), 'Date.UTC(2026, 11, 31, 19)'), 'countdown ends at midnight in Tashkent');

// /api-doc/: own PIN 1515, data file stays out of git
function apiRender(string $path, ?string $cookie, array $post = []): array {
    $code = '$_SERVER["REQUEST_URI"]=' . var_export($path, true) . '; $_SERVER["REMOTE_ADDR"]="203.0.113.10";' . ($cookie ? '$_COOKIE["ax_api"]=' . var_export($cookie, true) . ';' : '')
        . ($post ? '$_SERVER["REQUEST_METHOD"]="POST"; $_POST=' . var_export($post, true) . ';' : '') . 'ob_start(); register_shutdown_function(function () { $o=ob_get_clean(); echo http_response_code() ?: 200, "\n", $o; }); require ' . var_export(__DIR__ . '/../index.php', true) . ';';
    [$st, $body] = explode("\n", (string) shell_exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code) . ' 2>&1'), 2) + [1 => ''];
    return [(int) $st, $body];
}
$cfg = require __DIR__ . '/../app/config.php';
$apiCk = hash_hmac('sha256', 'axmadoff-apidoc', $cfg['apidoc_pin']);
check(str_contains(apiRender('/api-doc/', null)[1], 'name="pin"'), 'api-doc: PIN form without cookie');
check(apiRender('/api-doc/spec.json', null)[0] === 403, 'api-doc: data closed without cookie');
check(str_contains(apiRender('/api-doc/', null, ['pin' => '1212'])[1], 'is-err'), 'api-doc: site PIN does not open it');
check(str_contains(apiRender('/api-doc/', $apiCk)[1], 'apidoc.js') && !str_contains(apiRender('/api-doc/', $apiCk)[1], 'name="pin"'), 'api-doc: viewer with cookie');
check(hash('sha256', '1515') === $cfg['apidoc_pin'], 'api-doc: PIN 1515');
check(trim((string) shell_exec('git -C ' . escapeshellarg(__DIR__ . '/..') . ' ls-files storage/apidoc')) === '', 'api-doc: spec not tracked in git');
@unlink(__DIR__ . '/../storage/gate/api-' . hash('sha256', '203.0.113.10') . '.json');
check(apiRender('/api-doc/upload', null)[0] === 403, 'api-doc: upload closed without cookie');

exit($fail ? 1 : 0);
