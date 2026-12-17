<?php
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
<meta name="theme-color" content="#1652f0">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('style.css') ?>">
<?= $ld ?>
</head>
<body>
<div class="pre" aria-hidden="true"><span class="pre__mark">A</span></div>
<a class="corner" href="<?= page_url($lang, '') ?>" aria-label="Axmadoff"><span>A</span></a>
<aside class="rail">
  <button class="rail__btn js-menu" type="button" aria-controls="menu" aria-expanded="false"><span class="rail__word"><?= h($t['menu']) ?></span><span class="burger"><i></i></span></button>
</aside>
<header class="top">
  <a class="logo" href="<?= page_url($lang, '') ?>"><span class="logo__mark" aria-hidden="true">A</span>axmadoff</a>
  <a class="top__tg" href="<?= h(tg_href(page_url($lang, '') . '#aloqa')) ?>"<?= $config['telegram'] !== '' ? ' target="_blank" rel="noopener"' : '' ?>>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg><span><b>Telegram</b><small><?= h($t['cta']) ?></small></span></a>
  <a class="lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= $other === 'ru' ? 'RU' : 'UZ' ?><span class="sr"> <?= h($t['lang_other']) ?></span></a>
  <button class="top__burger js-menu" type="button" aria-controls="menu" aria-expanded="false" aria-label="<?= h($t['menu']) ?>"><span class="burger"><i></i></span></button>
</header>
<nav class="menu" id="menu" aria-label="<?= h($t['menu']) ?>" hidden>
  <ol class="menu__list">
    <?php foreach ($t['nav'] as $id => $label): ?><li><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h($label) ?></a></li><?php endforeach; ?>
  </ol>
  <div class="menu__side">
    <a class="btn" href="<?= h(tg_href(page_url($lang, '') . '#aloqa')) ?>"<?= $config['telegram'] !== '' ? ' target="_blank" rel="noopener"' : '' ?>><?= h($t['cta']) ?></a>
    <a class="lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>"><?= h($t['lang_other']) ?></a>
  </div>
</nav>
<?php
}

function page_foot(): void {
    global $t, $lang;
    ?>
<footer class="ft">
  <svg class="ft__wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q360 70 720 40T1440 30V80H0z"/></svg>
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
