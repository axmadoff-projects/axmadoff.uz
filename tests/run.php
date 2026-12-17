<?php
// php tests/run.php — renders every page in a child PHP process, no network.
declare(strict_types=1);

$fail = 0;
function check(bool $ok, string $msg): void { global $fail; echo ($ok ? "ok   " : "FAIL ") . $msg . "\n"; if (!$ok) $fail++; }

/** Render a path; returns [status, html]. */
function render(string $path, bool $in = true, array $post = []): array {
    $cfg = require __DIR__ . '/../app/config.php';
    $cookie = $in ? hash_hmac('sha256', 'axmadoff-gate', $cfg['gate_pin']) : '';
    $code = '$_SERVER["REQUEST_URI"]=' . var_export($path, true) . '; $_COOKIE["ax_gate"]=' . var_export($cookie, true)
        . ($post ? '; $_SERVER["REQUEST_METHOD"]="POST"; $_SERVER["REMOTE_ADDR"]="203.0.113.9"; $_POST=' . var_export($post, true) : '') . '; ob_start(); require ' . var_export(__DIR__ . '/../index.php', true)
        . '; $o=ob_get_clean(); echo http_response_code() ?: 200, "\n", $o;';
    $out = (string) shell_exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code) . ' 2>&1');
    [$status, $html] = explode("\n", $out, 2) + [1 => ''];
    return [(int) $status, $html];
}

foreach (['/' => 'uz', '/ru/' => 'ru', '/about/' => 'uz', '/ru/about/' => 'ru', '/privacy/' => 'uz', '/ru/privacy/' => 'ru'] as $p => $lang) {
    [$st, $html] = render($p);
    check($st === 200, "$p: 200");
    check(str_contains($html, "<html lang=\"$lang\" class=\"no-js\">"), "$p: lang $lang");
    check(!preg_match('~(Warning|Notice|Fatal|Deprecated)~', $html), "$p: no PHP errors");
    check(str_contains($html, '<link rel="canonical" href="https://axmadoff.uz' . $p . '">'), "$p: canonical");
    check(substr_count($html, 'hreflang=') >= 3, "$p: hreflang");
    preg_match('~<title>(.*?)</title>~', $html, $m);
    check(isset($m[1]) && mb_strlen(html_entity_decode($m[1])) <= 60, "$p: title <= 60 (" . mb_strlen(html_entity_decode($m[1] ?? '')) . ')');
}

[$st, $html] = render('/');
check(str_contains($html, "599\u{202F}999"), 'home: price shown');
preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $ld);
$j = json_decode($ld[1] ?? '', true);
check(($j['@graph'][1]['makesOffer']['price'] ?? '') === '599999', 'home: JSON-LD offer');
check(substr_count($html, '<article class="slide') === 2, 'home: 2 works');

foreach (['/nope/', '/ru/nope/', '/about/x/', '/app/', '/ru/ru/'] as $p) check(render($p)[0] === 404, "$p: 404");
check(str_contains(render('/ru/nope/')[1], 'Страница не найдена'), '404 in Russian under /ru/');

$sm = render('/sitemap.xml')[1];
check(substr_count($sm, '<loc>') === 6 && simplexml_load_string($sm) !== false, 'sitemap: 6 valid URLs');

[$st, $html] = render('/', false);
check(str_contains($html, 'name="pin"') && str_contains($html, 'noindex') && !str_contains($html, 'class="slide'), 'gate: PIN form instead of the site');
check(str_contains(render('/ru/', false)[1], 'Введите PIN-код'), 'gate: Russian under /ru/');
check(str_contains(render('/', false, ['pin' => '0000'])[1], 'is-err'), 'gate: wrong PIN shows error');
@unlink(__DIR__ . '/../storage/gate/' . hash('sha256', '203.0.113.9') . '.json');

check(!preg_match('~sherzod|Sherzod|Шерзод~u', render('/')[1] . render('/ru/')[1] . render('/about/')[1] . render('/ru/about/')[1]), 'no personal name on pages');
check(str_contains(render('/')[1], '<svg class="char"'), 'home: character drawn');

exit($fail ? 1 : 0);
