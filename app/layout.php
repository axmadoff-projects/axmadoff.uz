<?php
require_once __DIR__ . '/Lead.php';
/** Shared head, header and footer. Uses $t, $lang, $config, $page from index.php. */

/** Fill {price}/{days} placeholders. */
function tx(string $s): string {
    global $config;
    return strtr($s, ['{price}' => money($config['price']), '{days}' => (string) $config['days'], '{years}' => (string) ((int) date('Y') - 2016)]);
}

/** Path of the same page in the other language, or in $l. */
function page_url(string $l, string $key): string { return ($l === 'ru' ? '/ru/' : '/') . $key; }

function tg_href(string $fallback = '#aloqa'): string {
    global $config;
    return $config['telegram'] !== '' ? $config['telegram'] : $fallback;
}

/** Brand mark: strict geometric "A" with a crossbar, set on a coloured tile by CSS. */
function ax_mark(): string {
    return '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><path class="mk__a" d="M4.6 20.5 12 3.9l7.4 16.6" pathLength="20"/><path class="mk__x" d="M8.1 14.6h7.8"/></svg>';
}

/** Logo link, header and footer. */
function ax_logo(): string {
    global $lang;
    return '<a class="logo" href="' . page_url($lang, '') . '" aria-label="Axmadoff"><span class="logo__mark">' . ax_mark() . '</span><span class="logo__txt">Axmadoff</span></a>';
}

/** Primary button. */
function btn(string $href, string $label): string { return '<a class="btn" href="' . h($href) . '">' . h($label) . '</a>'; }

/** Each agent has its own girih: a star polygon {n/k} with a smaller one inside. pathLength lets CSS draw it. */
function emblem(string $key): string {
    [$n, $k, $in] = ['plan' => [8, 2, 4], 'design' => [10, 3, 5], 'front' => [12, 4, 6], 'core' => [8, 3, 8], 'bot' => [7, 2, 7], 'search' => [9, 4, 9], 'check' => [16, 7, 8]][$key];
    $star = function (int $n, int $k, float $r, float $off) {
        $d = '';
        for ($i = 0; $i < $n; $i++) foreach ([$i, $i + $k] as $j => $v) $d .= ($j ? 'L' : 'M') . round($r * sin(2 * M_PI * ($v + $off) / $n), 1) . ' ' . round(-$r * cos(2 * M_PI * ($v + $off) / $n), 1);
        return $d;
    };
    return '<svg class="em" viewBox="-50 -50 100 100" aria-hidden="true"><path pathLength="1" d="' . $star($n, $k, 47, 0) . '"/><path pathLength="1" d="' . $star($n, 1, 47, 0) . $star($in, 1, 17, .5) . '"/></svg>';
}

/** Phone + Telegram links (phone is a test placeholder until the real one is set in config). */
function contacts(): string {
    global $t, $config;
    $tel = preg_replace('/[^\d+]/', '', $config['phone']);
    $tg = $config['telegram'] !== ''
        ? '<a href="' . h($config['telegram']) . '" target="_blank" rel="noopener">' . h($t['tg_l']) . '</a>'
        : '<span>' . h($t['tg_l']) . ' (' . h($t['tg_soon']) . ')</span>';
    return '<a href="tel:' . h($tel) . '">' . h($config['phone']) . '</a>' . $tg;
}

function page_head(string $title, string $desc, string $key, string $ld = ''): void {
    global $t, $lang, $config, $page;
    $base = $config['url'];
    $other = $lang === 'ru' ? 'uz' : 'ru';
    ?><!DOCTYPE html>
<html lang="<?= $lang ?>" class="no-js">
<head>
<meta charset="utf-8">
<script>document.documentElement.className='js'</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= h($title) ?></title>
<meta name="description" content="<?= h($desc) ?>">
<?php if ($page === '404'): ?><meta name="robots" content="noindex">
<?php else: ?><link rel="canonical" href="<?= $base . page_url($lang, $key) ?>">
<link rel="alternate" hreflang="uz" href="<?= $base . page_url('uz', $key) ?>">
<link rel="alternate" hreflang="ru" href="<?= $base . page_url('ru', $key) ?>">
<link rel="alternate" hreflang="x-default" href="<?= $base . page_url('uz', $key) ?>">
<?php endif; ?>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Axmadoff">
<meta property="og:locale" content="<?= $t['locale'] ?>">
<meta property="og:title" content="<?= h($title) ?>">
<meta property="og:description" content="<?= h($desc) ?>">
<meta property="og:url" content="<?= $base . page_url($lang, $key) ?>">
<meta property="og:image" content="<?= $base . asset('og-' . $lang . '.jpg') ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/geologica-<?= $lang === 'ru' ? 'cyrillic' : 'latin' ?>.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('style.css') ?>">
<?= $ld ?>
</head>
<body id="top">
<header class="hd">
  <?= ax_logo() ?>
  <nav class="hd__nav" aria-label="<?= h($t['menu']) ?>"><?php foreach (array_slice($t['nav'], 0, 5, true) as $id => $label): ?><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h(tx($label)) ?></a><?php endforeach; ?></nav>
  <a class="hd__lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= h($t['lang_other']) ?></a>
  <a class="hd__cta" href="<?= page_url($lang, '') ?>#brif"><?= h($t['cta']) ?></a>
  <button class="hd__menu js-menu" type="button" aria-controls="menu" aria-expanded="false" aria-label="<?= h($t['menu']) ?>"><i></i></button>
</header>
<nav class="menu" id="menu" aria-label="<?= h($t['menu']) ?>" hidden>
  <?php foreach (array_slice($t['nav'], 0, 6, true) as $id => $label): ?><a class="menu__a" href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h(tx($label)) ?></a><?php endforeach; ?>
  <p class="menu__ct"><?= contacts() ?><a href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= h($t['lang_other']) ?></a></p>
</nav>
<?php
}

function page_foot(): void {
    global $t, $lang;
    ?>
<footer class="ft" id="aloqa">
  <div class="wrap ft__in">
    <div class="ft__brand"><?= ax_logo() ?><p><?= h($t['ft_about']) ?></p></div>
    <nav aria-label="<?= h($t['ft_nav']) ?>"><?php foreach (array_slice($t['nav'], 0, 6, true) as $id => $label): ?><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h(tx($label)) ?></a><?php endforeach; ?></nav>
    <div class="ft__ct"><?= contacts() ?><a href="<?= page_url($lang, 'about/') ?>"><?= h($t['about']) ?></a><a href="<?= page_url($lang, 'privacy/') ?>"><?= h($t['privacy']) ?></a><small>© <?= date('Y') ?> <?= h($t['rights']) ?></small></div>
  </div>
</footer>
<script id="ax-i18n" type="application/json"><?= json_encode(['err' => $t['f_err']], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<script src="<?= asset('app.js') ?>" defer></script>
</body>
</html>
<?php
}
