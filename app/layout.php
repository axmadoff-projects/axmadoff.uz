<?php
/** Shared head, header and footer. Uses $t, $lang, $config, $page from index.php. */

/** Fill {price}/{days} placeholders. */
function tx(string $s): string {
    global $config;
    return strtr($s, ['{price}' => money($config['price']), '{days}' => (string) $config['days']]);
}

/** Path of the same page in the other language, or in $l. */
function page_url(string $l, string $key): string { return ($l === 'ru' ? '/ru/' : '/') . $key; }

function tg_href(string $fallback = '#aloqa'): string {
    global $config;
    return $config['telegram'] !== '' ? $config['telegram'] : $fallback;
}

function page_head(string $title, string $desc, string $key, string $ld = ''): void {
    global $t, $lang, $config, $page;
    $base = $config['url'];
    $other = $lang === 'ru' ? 'uz' : 'ru';
    ?><!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
<meta charset="utf-8">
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
<meta property="og:image" content="<?= $base ?>/assets/og-<?= $lang ?>.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1652f0">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('style.css') ?>">
<?= $ld ?>
</head>
<body>
<header class="hd">
  <div class="wrap hd__in">
    <a class="logo" href="<?= page_url($lang, '') ?>" aria-label="Axmadoff">
      <span class="logo__mark" aria-hidden="true">A</span><span class="logo__txt">axmadoff</span>
    </a>
    <nav class="nav" id="nav" aria-label="<?= h($t['menu']) ?>">
      <?php foreach ($t['nav'] as $id => $label): ?><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h($label) ?></a><?php endforeach; ?>
    </nav>
    <a class="lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= $other === 'ru' ? 'RU' : 'UZ' ?><span class="sr"> <?= h($t['lang_other']) ?></span></a>
    <a class="btn btn--sm hd__cta" href="<?= h(tg_href(page_url($lang, '') . '#aloqa')) ?>"<?= $config['telegram'] !== '' ? ' target="_blank" rel="noopener"' : '' ?>><?= h($t['cta']) ?></a>
    <button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="<?= h($t['menu']) ?>"><span></span></button>
  </div>
</header>
<?php
}

function page_foot(): void {
    global $t, $lang;
    ?>
<footer class="ft">
  <div class="wrap ft__in">
    <a class="logo" href="<?= page_url($lang, '') ?>"><span class="logo__mark" aria-hidden="true">A</span><span class="logo__txt">axmadoff</span></a>
    <nav class="ft__nav">
      <a href="<?= page_url($lang, 'about/') ?>"><?= h($t['about']) ?></a>
      <a href="<?= page_url($lang, 'privacy/') ?>"><?= h($t['privacy']) ?></a>
    </nav>
    <p class="ft__copy">© <?= date('Y') ?> <?= h($t['rights']) ?></p>
  </div>
</footer>
<script src="<?= asset('app.js') ?>" defer></script>
</body>
</html>
<?php
}
