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

/** Brand mark: strict geometric "A" on a navy tile; CSS draws it in and runs a thin gradient scan line along the tile. */
function ax_mark(): string {
    return '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><path class="mk__a" d="M4.6 20 12 3.9 19.4 20" pathLength="20"/><path class="mk__x" d="M8.1 14.4h7.8"/><path class="mk__s" d="M20 1.6l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
}

/** Phone + Telegram links (phone is a test placeholder until the real one is set in config). */
function contacts(): string {
    global $t, $config;
    $tel = preg_replace('/[^\d+]/', '', $config['phone']);
    $tg = $config['telegram'] !== ''
        ? '<a class="ct ct--tg" href="' . h($config['telegram']) . '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg>' . h($t['tg_l']) . '</a>'
        : '<span class="ct ct--tg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg>' . h($t['tg_l']) . ' <small>' . h($t['tg_soon']) . '</small></span>';
    return '<a class="ct ct--tel" href="tel:' . h($tel) . '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>' . h($config['phone']) . '</a>' . $tg;
}

/** Lead form posting to /api/lead.php; app.js sends it with fetch and animates the states. */
function lead_form(string $type, string $btn, bool $name = false): string {
    global $t, $lang, $config;
    static $tok = null;
    $tok ??= (new Lead($config['storage']))->token();
    $f = '<form class="lf lf--' . $type . ' js-lead" action="/api/lead.php" method="post" novalidate>'
        . '<input type="hidden" name="type" value="' . $type . '"><input type="hidden" name="lang" value="' . $lang . '"><input type="hidden" name="csrf" value="' . $tok . '">'
        . '<input class="lf__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">';
    if ($name) $f .= '<label class="lf__f"><span>' . h($t['f_name']) . '</span><input name="name" autocomplete="name" maxlength="60" placeholder=" "></label>';
    $f .= '<label class="lf__f lf__f--tel"><span>' . h($t['f_phone']) . '</span><i class="lf__in"><b class="lf__pre" aria-hidden="true">+998</b><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" required></i></label>'
        . '<button class="btn btn--glow lf__btn" type="submit"><span class="lf__t">' . h($btn) . '</span><svg class="lf__ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><i class="lf__spin" aria-hidden="true"></i></button>'
        . '<p class="lf__msg" role="status" aria-live="polite" data-ok="' . h($t['f_ok']) . '"></p>'
        . (in_array($type, ['quick', 'menu'], true) ? '<div class="lf__ty" aria-hidden="true"><i class="lf__tyc"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><i style="--a:0deg;--c:#0e9f55"></i><i style="--a:45deg;--c:#7167f2"></i><i style="--a:90deg;--c:#00c9d6"></i><i style="--a:135deg;--c:#f5b82e"></i><i style="--a:180deg;--c:#0e9f55"></i><i style="--a:225deg;--c:#3f7ff0"></i><i style="--a:270deg;--c:#ff7a59"></i><i style="--a:315deg;--c:#00c9d6"></i></i><span><b>' . h($t['ty_h']) . '</b><small>' . h($t['ty_p']) . '</small></span></div>' : '')
        . '</form>';
    return $f;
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
<div class="pre" aria-hidden="true"><span class="pre__mark"><?= ax_mark() ?></span></div>
<header class="hd">
  <div class="hd__in">
    <a class="logo" href="<?= page_url($lang, '') ?>" aria-label="Axmadoff"><span class="logo__mark"><?= ax_mark() ?></span><span class="logo__txt">Axmadoff<small><b>AI</b> studio</small></span></a>
    <nav class="hd__nav" aria-label="<?= h($t['menu']) ?>">
      <?php foreach (['paket', 'bonus', 'ishlar', 'jarayon', 'savollar'] as $id): ?><a href="<?= page_url($lang, '') ?>#<?= $id ?>" data-spy="<?= $id ?>"><?= h($t['nav'][$id]) ?></a><?php endforeach; ?>
      <i class="hd__ink" aria-hidden="true"></i>
    </nav>
    <a class="hd__tel" href="tel:<?= h(preg_replace('/[^\d+]/', '', $config['phone'])) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg><span><?= h($config['phone']) ?></span></a>
    <a class="lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= $other === 'ru' ? 'RU' : 'UZ' ?><span class="sr"> <?= h($t['lang_other']) ?></span></a>
    <a class="btn hd__cta" href="<?= page_url($lang, '') ?>#brif"><?= h($t['hd_cta']) ?></a>
    <button class="hd__burger js-menu" type="button" aria-controls="menu" aria-expanded="false" aria-label="<?= h($t['menu']) ?>"><span class="burger"><i></i></span></button>
  </div>
</header>
<nav class="menu" id="menu" aria-label="<?= h($t['menu']) ?>" hidden>
  <div class="menu__bg" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="menu__in">
    <ol class="menu__list">
      <?php $k = 0; foreach ($t['nav'] as $id => $label): ?><li style="--i:<?= $k ?>"><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><span class="menu__no"><?= sprintf('%02d', ++$k) ?></span><span class="menu__txt"><?= h($label) ?></span><svg class="menu__arr" viewBox="0 0 34 12" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5"/></svg></a></li><?php endforeach; ?>
    </ol>
    <div class="menu__card">
      <p class="kicker"><?= h($t['pk_kicker']) ?></p>
      <p class="menu__offer"><?= h(tx($t['mn_offer'])) ?></p>
      <p class="menu__price"><b><?= money($config['price']) ?></b> <?= h($t['sum']) ?></p>
      <p class="menu__ft"><?= h($t['mn_form']) ?></p>
      <?= lead_form('menu', $t['mn_btn']) ?>
      <div class="menu__ct"><?= contacts() ?></div>
      <a class="lang" href="<?= page_url($other, $page === '404' ? '' : $key) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= h($t['lang_other']) ?></a>
    </div>
  </div>
</nav>
<?php
}

function page_foot(): void {
    global $t, $lang, $config;
    ?>
<footer class="ft" id="aloqa">
  <svg class="ft__wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q360 70 720 40T1440 30V80H0z"/></svg>
  <div class="wrap">
    <div class="ft__cta reveal">
      <i class="ft__glow" aria-hidden="true"></i>
      <div class="ft__cta-txt">
        <p class="kicker"><?= h($t['ct_kicker']) ?></p>
        <h2><?= h($t['ct_h']) ?></h2>
        <p><?= h($t['ct_p']) ?></p>
        <div class="ft__ct"><?= contacts() ?></div>
      </div>
      <?= lead_form('call', $t['ct_btn'], true) ?>
    </div>
    <div class="ft__grid">
      <div class="ft__brand">
        <a class="logo" href="<?= page_url($lang, '') ?>"><span class="logo__mark"><?= ax_mark() ?></span><span class="logo__txt">Axmadoff<small><b>AI</b> studio</small></span></a>
        <p><?= h($t['ft_about']) ?></p>
      </div>
      <nav class="ft__col" aria-label="<?= h($t['ft_nav']) ?>"><b><?= h($t['ft_nav']) ?></b>
        <?php foreach (array_slice($t['nav'], 0, 6, true) as $id => $label): ?><a href="<?= page_url($lang, '') ?>#<?= $id ?>"><?= h($label) ?></a><?php endforeach; ?>
      </nav>
      <div class="ft__col"><b><?= h($t['ft_svc']) ?></b>
        <?php foreach ($t['services'] as $s): ?><a href="<?= page_url($lang, '') ?>#xizmatlar"><?= h($s[1]) ?></a><?php endforeach; ?>
      </div>
      <div class="ft__col"><b><?= h($t['ft_ct']) ?></b>
        <?= contacts() ?>
        <a href="<?= page_url($lang, 'about/') ?>"><?= h($t['about']) ?></a>
        <a href="<?= page_url($lang, 'privacy/') ?>"><?= h($t['privacy']) ?></a>
      </div>
    </div>
    <div class="ft__bottom">
      <p>© <?= date('Y') ?> <?= h($t['rights']) ?></p>
      <a class="ft__up" href="#top"><?= h($t['top']) ?> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
    </div>
  </div>
</footer>
<script id="ax-i18n" type="application/json"><?= json_encode(['err' => $t['f_err']], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<script src="<?= asset('app.js') ?>" defer></script>
</body>
</html>
<?php
}
