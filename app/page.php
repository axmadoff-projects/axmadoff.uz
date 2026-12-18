<?php
/** Home page (uz at /, ru at /ru/). Sales landing for the promo-site package; design follows the EMG reference layout. */
require_once __DIR__ . '/character.php';
$base = $config['url'];
$home = $base . page_url($lang, '');
$ld = [
    '@context' => 'https://schema.org',
    '@graph' => [
        ['@type' => 'WebSite', '@id' => $base . '/#site', 'url' => $home, 'name' => 'Axmadoff', 'inLanguage' => $lang],
        ['@type' => 'ProfessionalService', '@id' => $base . '/#org', 'name' => 'Axmadoff', 'url' => $base . '/', 'logo' => $base . '/favicon.svg', 'foundingDate' => '2016', 'areaServed' => 'UZ',
         'makesOffer' => ['@type' => 'Offer', 'name' => $t['pk_h'], 'price' => (string) $config['price'], 'priceCurrency' => 'UZS']],
        ['@type' => 'FAQPage', 'mainEntity' => array_map(fn($q) => ['@type' => 'Question', 'name' => tx($q[0]), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => tx($q[1])]], $t['fq'])],
    ],
];
page_head(tx($t['title']), tx($t['desc']), '', '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>');
$shot = fn(string $f, int $w, int $hh, string $cls = '') => '<img' . ($cls ? " class=\"$cls\"" : '') . ' src="' . asset('img/' . $f) . "\" width=\"$w\" height=\"$hh\" alt=\"\" loading=\"lazy\">";
$arr = '<svg class="btn__arr" viewBox="0 0 34 12" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5"/></svg>';
$years = (int) date('Y') - 2016;
// Stroke icons, 24x24.
$ic = [
    'site' => '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>',
    'crm' => '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    'bot' => '<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',
    'app' => '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    'domain' => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    'server' => '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    'design' => '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.3.3-2.8 1.8-2.8H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3z"/><path d="M7.5 11h.01M10 7h.01M15 7.5h.01"/>',
    'lang' => '<path d="M4 5h9M8.5 3v2M6 5c0 5 3 8 6 9M11 5c-.6 4-3 7.5-6.5 9.5"/><path d="m13 20 4-9 4 9M14.5 17h5"/>',
    'admin' => '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M13 9h4M13 13h4"/>',
    'lead' => '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    'channel' => '<path d="M4 10v4l12 5V5z"/><path d="M16 9a3 3 0 0 1 0 6M7 15l1.5 5"/>',
    'chat' => '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    'stats' => '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    'seo' => '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3M8.5 11h5M11 8.5v5"/>',
    'speed' => '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'shield' => '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    'support' => '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M20 19c0 1.5-2 2.5-5 2.5"/>',
    'key' => '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
];
$svg = fn(string $k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' . $ic[$k] . '</svg>';
?>
<main>
<section class="hero" id="top">
  <i class="deco deco--plus" data-depth="18"></i><i class="deco deco--ring" data-depth="-24"></i><i class="deco deco--dot" data-depth="30"></i><i class="deco deco--ring2" data-depth="12"></i>
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="hero__kicker" data-in="1"><i></i><?= h($t['kicker']) ?></p>
      <h1 class="hero__h1"><?php foreach ($t['h1'] as $r => $line): ?><span class="hero__line<?= $r ? ' hero__line--2' : '' ?>"><?php foreach (preg_split('/(\s)/u', $line, -1, PREG_SPLIT_DELIM_CAPTURE) as $k => $w): ?><?= trim($w) === '' ? ' ' : '<span class="wd"><span class="ch" style="--i:' . ($r * 3 + $k) . '">' . h($w) . '</span></span>' ?><?php endforeach; ?></span><?php endforeach; ?></h1>
      <p class="hero__lead" data-in="4"><?= h(tx($t['lead'])) ?></p>
      <div class="hero__form" data-in="5"><?= lead_form('quick', $t['quick_btn']) ?><p class="hero__note"><?= h($t['quick_note']) ?></p></div>
      <ul class="hero__stats" data-in="6">
        <?php foreach ($t['stats'] as $i => [$n, $l]): ?><li><b><?= $i === 0 ? '<span class="js-count" data-to="' . $years . '">' . $years . '</span>+' : h(tx($n)) ?></b><span><?= h(tx($l)) ?></span></li><?php endforeach; ?>
      </ul>
    </div>
    <div class="hero__art" data-in="3">
      <div class="blob blob--hero" data-depth="-10"></div>
      <div class="orbit" aria-hidden="true">
        <?php foreach (['site', 'bot', 'crm', 'app'] as $k => $o): ?><span class="orbit__i" style="--a:<?= $k * 90 ?>deg"><?= $svg($o) ?></span><?php endforeach; ?>
      </div>
      <div class="hero__char" data-depth="8"><?= ax_character() ?></div>
      <span class="toast toast--lead" data-depth="16" aria-hidden="true"><i><?= $svg('bot') ?></i><?= h($t['toast_lead']) ?></span>
      <span class="toast toast--live" data-depth="-14" aria-hidden="true"><i class="ok"></i><?= h($t['toast_live']) ?></span>
      <span class="price-chip" data-depth="10"><b><?= money($config['price']) ?></b> <?= h($t['sum']) ?><small><?= h(tx($t['pk_days'])) ?></small></span>
    </div>
  </div>
  <svg class="hero__wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110V72C260 30 470 40 600 62c40 7 52-8 66-30 26-40 82-40 108 0 14 22 26 37 66 30 130-22 340-32 600 10v38z"/></svg>
  <a class="notch" href="#paket"><span><?= h($t['scroll']) ?></span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l2.6 8.4L31 17l-8.4 2.6L20 28l-2.6-8.4L9 17l8.4-2.6zM31 26l1.2 3.8L36 31l-3.8 1.2L31 36l-1.2-3.8L26 31l3.8-1.2z"/></svg></a>
</section>

<div class="marq" aria-hidden="true"><div class="marq__track"><?php for ($r = 0; $r < 2; $r++): foreach ($t['marquee'] as $k => $w): ?><span class="marq__w<?= $k % 2 ? ' marq__w--o' : '' ?>"><?= h($w) ?></span><i class="marq__star">✦</i><?php endforeach; endfor; ?></div></div>

<section class="sec pk" id="paket">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['pk_kicker']) ?></p><h2><?= h($t['pk_h']) ?></h2><p><?= h($t['pk_p']) ?></p></header>
    <ul class="pk__grid">
      <?php foreach ($t['pk'] as $k => [$key, $name, $text]): ?>
      <li class="pk__i reveal" style="--i:<?= $k % 4 ?>"><span class="pk__ic"><?= $svg($key) ?></span><span class="pk__no"><?= sprintf('%02d', $k + 1) ?></span><h3><?= h($name) ?></h3><p><?= h($text) ?></p></li>
      <?php endforeach; ?>
    </ul>
    <div class="pk__deal reveal">
      <div class="pk__price">
        <span><?= h($t['pk_price']) ?></span>
        <strong class="odo" data-odo="<?= $config['price'] ?>"><?= money($config['price']) ?></strong><small><?= h($t['sum']) ?></small>
      </div>
      <p class="pk__proof"><span class="pk__days"><?= h(tx($t['pk_days'])) ?></span><?= h($t['pk_proof']) ?> <a class="link" href="<?= h($t['wk'][0][1]) ?>" target="_blank" rel="noopener">kurstoday.uz ↗</a></p>
      <a class="btn btn--glow magnet" href="#brif"><?= h($t['pk_cta']) ?><?= $arr ?></a>
    </div>
  </div>
</section>

<section class="sec yr" id="bonus">
  <div class="wrap">
    <div class="yr__card reveal">
      <i class="yr__glow" aria-hidden="true"></i>
      <header class="yr__head">
        <span class="yr__badge"><b><?= h($t['yr_term']) ?></b></span>
        <div><p class="kicker"><?= h($t['yr_kicker']) ?></p><h2><?= h($t['yr_h']) ?></h2><p><?= h($t['yr_p']) ?></p></div>
      </header>
      <ul class="yr__list">
        <?php foreach ($t['yr'] as $k => [$key, $name, $text]): ?><li style="--i:<?= $k ?>"><span class="yr__ic"><?= $svg($key) ?></span><h3><?= h($name) ?> <small><?= h($t['yr_term']) ?></small></h3><p><?= h($text) ?></p></li><?php endforeach; ?>
      </ul>
      <p class="yr__note"><?= h($t['yr_note']) ?></p>
    </div>
  </div>
</section>

<section class="sec goya" id="goya">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['gy_kicker']) ?></p><h2><?= h($t['gy_h']) ?></h2><p><?= h($t['gy_p']) ?></p></header>
    <div class="goya__grid reveal">
      <div class="goya__you">
        <h3><?= h($t['gy_you']) ?></h3>
        <ol><?php foreach ($t['gy_you_list'] as [$a, $b]): ?><li><b><?= h($a) ?></b><span><?= h($b) ?></span></li><?php endforeach; ?></ol>
      </div>
      <div class="goya__mid" aria-hidden="true"><i class="goya__line"></i><span class="goya__days"><b><?= $config['days'] ?></b><?= h($t['gy_mid']) ?></span><i class="goya__line"></i></div>
      <div class="goya__we">
        <h3><?= h($t['gy_we']) ?></h3>
        <ul><?php foreach ($t['gy_we_list'] as $k => $li): ?><li style="--i:<?= $k ?>"><?= h($li) ?></li><?php endforeach; ?></ul>
      </div>
    </div>
  </div>
</section>

<section class="sec works" id="ishlar">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['wk_kicker']) ?></p><h2><?= h($t['wk_h']) ?></h2><p><?= h($t['wk_p']) ?></p></header>
    <div class="slider">
      <?php foreach ($t['wk'] as $i => [$img, $url, $host, $tag, $text, $chips]): ?>
      <article class="slide<?= $i === 0 ? ' is-on' : '' ?>">
        <a class="slide__shot" href="<?= h($url) ?>" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
          <span class="bar"><i></i><i></i><i></i><em><?= h($host) ?></em></span><?= $shot('work-' . $img . '.webp', 800, 500) ?>
        </a>
        <div class="slide__txt">
          <span class="slide__no"><?= sprintf('%02d', $i + 1) ?></span>
          <span class="slide__tag"><?= h($tag) ?></span>
          <h3><?= h($host) ?></h3>
          <p><?= h($text) ?></p>
          <ul class="chips"><?php foreach ($chips as $k => $c): ?><li style="--i:<?= $k ?>"><?= h($c) ?></li><?php endforeach; ?></ul>
          <a class="link" href="<?= h($url) ?>" target="_blank" rel="noopener"><?= h($t['open']) ?> ↗</a>
        </div>
      </article>
      <?php endforeach; ?>
    </div>
    <div class="slider-nav">
      <button class="arrow js-prev" type="button" aria-label="&larr;"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span class="slider-count"><b class="js-cur">01</b> / <?= sprintf('%02d', count($t['wk'])) ?></span>
      <button class="arrow js-next" type="button" aria-label="&rarr;"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
  </div>
</section>

<section class="sec steps-sec" id="jarayon">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['st_kicker']) ?></p><h2><?= h(tx($t['st_h'])) ?></h2><p><?= h($t['st_p']) ?></p></header>
    <ol class="steps reveal">
      <?php foreach ($t['st'] as $k => [$day, $name, $text]): ?>
      <li style="--i:<?= $k ?>"><span class="steps__dot"><?= $k + 1 ?></span><span class="steps__day"><?= h($day) ?></span><h3><?= h($name) ?></h3><p><?= h($text) ?></p></li>
      <?php endforeach; ?>
    </ol>
  </div>
</section>

<section class="sec brief" id="brif">
  <div class="wrap brief__in">
    <div class="brief__txt reveal">
      <p class="kicker"><?= h($t['bf_kicker']) ?></p>
      <h2><?= h($t['bf_h']) ?></h2>
      <p><?= h($t['bf_p']) ?></p>
      <ul class="ticks"><?php foreach ($t['bf_list'] as $li): ?><li><?= h($li) ?></li><?php endforeach; ?></ul>
    </div>
    <form class="quiz js-lead js-quiz reveal" action="/api/lead.php" method="post" novalidate>
      <input type="hidden" name="type" value="brief"><input type="hidden" name="lang" value="<?= $lang ?>"><input type="hidden" name="csrf" value="<?= (new Lead($config['storage']))->token() ?>">
      <input class="lf__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="quiz__top">
        <svg class="quiz__ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="quiz__arc" cx="22" cy="22" r="19" pathLength="100"/></svg>
        <span class="quiz__n"><?= h($t['bf_step']) ?> <b class="js-qn">1</b> / 4</span>
      </div>
      <fieldset class="quiz__st is-on">
        <legend><?= h($t['bf_q'][0]) ?></legend>
        <div class="opts"><?php foreach ($t['bf_biz'] as $v => $l): ?><label class="opt"><input type="radio" name="biz" value="<?= $v ?>" required><span><?= h($l) ?></span></label><?php endforeach; ?></div>
      </fieldset>
      <fieldset class="quiz__st">
        <legend><?= h($t['bf_q'][1]) ?> <small><?= h($t['bf_need_hint']) ?></small></legend>
        <div class="opts"><?php foreach ($t['bf_need'] as $v => $l): ?><label class="opt opt--check"><input type="checkbox" name="need[]" value="<?= $v ?>"<?= $v === 'site' ? ' checked' : '' ?>><span><?= h($l) ?></span></label><?php endforeach; ?></div>
      </fieldset>
      <fieldset class="quiz__st">
        <legend><?= h($t['bf_q'][2]) ?></legend>
        <div class="opts opts--3"><?php foreach ($t['bf_when'] as $v => $l): ?><label class="opt"><input type="radio" name="when" value="<?= $v ?>" required><span><?= h($l) ?></span></label><?php endforeach; ?></div>
      </fieldset>
      <fieldset class="quiz__st">
        <legend><?= h($t['bf_q'][3]) ?></legend>
        <label class="lf__f"><span><?= h($t['f_name']) ?></span><input name="name" autocomplete="name" maxlength="60" placeholder=" "></label>
        <label class="lf__f lf__f--tel"><span><?= h($t['f_phone']) ?></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 __ ___ __ __" required></label>
      </fieldset>
      <div class="quiz__done" aria-hidden="true">
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/><path d="M24 41l11 11 22-24"/></svg>
        <b><?= h($t['bf_done_h']) ?></b><span><?= h($t['bf_done_p']) ?></span>
      </div>
      <div class="quiz__nav">
        <button class="quiz__back js-back" type="button" hidden><?= h($t['bf_back']) ?></button>
        <button class="btn btn--glow js-next-q" type="button"><?= h($t['bf_next']) ?><?= $arr ?></button>
        <button class="btn btn--glow lf__btn js-send" type="submit" hidden><span class="lf__t"><?= h($t['bf_send']) ?></span><svg class="lf__ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><i class="lf__spin" aria-hidden="true"></i></button>
      </div>
      <p class="lf__msg" role="status" aria-live="polite" data-ok="<?= h($t['bf_done_h']) ?>"></p>
      <p class="quiz__agree"><?= h($t['f_agree']) ?></p>
    </form>
  </div>
</section>

<section class="svcs" id="xizmatlar">
  <div class="wrap"><header class="sh reveal"><p class="kicker"><?= h($t['sv_kicker']) ?></p><h2><?= h($t['sv_h']) ?></h2><p><?= h($t['sv_p']) ?></p></header></div>
  <?php foreach ($t['services'] as $i => [$key, $name, $tags, $text]): ?>
  <article class="svc<?= $i % 2 ? ' svc--rev' : '' ?>">
    <div class="wrap svc__in">
      <div class="svc__art reveal tilt">
        <div class="blob blob--<?= $i + 1 ?>" data-scroll="<?= $i % 2 ? -1 : 1 ?>"></div>
        <?php if ($key === 'site'): ?>
          <div class="laptop"><div class="laptop__screen"><?= $shot('work-kurstoday.webp', 800, 500) ?></div><div class="laptop__base"></div></div>
          <div class="phone phone--sm"><?= $shot('work-kurstoday-m.webp', 300, 615) ?></div>
        <?php elseif ($key === 'crm'): ?>
          <div class="crm" aria-hidden="true">
            <div class="crm__side"><i></i><i></i><i></i><i></i></div>
            <div class="crm__main">
              <div class="crm__kpis"><span><i></i><b></b></span><span><i></i><b></b></span><span><i></i><b></b></span></div>
              <div class="crm__chart"><?php foreach ([40, 62, 48, 75, 58, 88, 70, 96] as $hgt): ?><i style="--h:<?= $hgt ?>%"></i><?php endforeach; ?></div>
              <div class="crm__rows"><i></i><i></i><i></i></div>
            </div>
          </div>
        <?php elseif ($key === 'bot'): ?>
          <div class="phone phone--chat" aria-hidden="true">
            <div class="chat">
              <div class="chat__head"><span class="logo__mark"><?= ax_mark() ?></span><b>Axmadoff bot</b></div>
              <p class="msg msg--in"><?= $lang === 'ru' ? 'Новая заявка с сайта' : 'Saytdan yangi ariza' ?></p>
              <p class="msg msg--in msg--card"><i></i><i></i><i></i></p>
              <p class="msg msg--out"><?= $lang === 'ru' ? 'Пост опубликован в канале' : 'Post kanalga chiqdi' ?></p>
              <p class="msg msg--in msg--typing"><i></i><i></i><i></i></p>
            </div>
          </div>
        <?php else: ?>
          <div class="phone phone--tilt"><?= $shot('work-arzonbek-m.webp', 300, 615) ?></div>
          <div class="phone phone--tilt2" aria-hidden="true"><div class="app"><i></i><i></i><i></i><i></i><b></b></div></div>
        <?php endif; ?>
      </div>
      <div class="svc__txt reveal">
        <span class="svc__ic"><?= $svg($key) ?></span>
        <h3 class="svc__h"><?= h($name) ?> <em class="ai-tag"><?= h($t['svc_ai']) ?></em></h3>
        <ul class="tags"><?php foreach ($tags as $tag): ?><li><?= h($tag) ?></li><?php endforeach; ?></ul>
        <p><?= h($text) ?></p>
      </div>
    </div>
  </article>
  <?php endforeach; ?>
</section>

<section class="sec me" id="men">
  <div class="wrap me__in">
    <div class="me__art reveal"><div class="blob blob--me"></div><?= ax_character('char char--me') ?></div>
    <div class="me__txt reveal">
      <p class="kicker"><?= h($t['me_kicker']) ?></p>
      <h2><?= h($t['me_h']) ?></h2>
      <p><?= h(tx($t['me_p'])) ?></p>
      <ul class="ticks"><?php foreach ($t['me_list'] as $li): ?><li><?= h($li) ?></li><?php endforeach; ?></ul>
    </div>
  </div>
</section>

<section class="sec faq" id="savollar">
  <div class="wrap wrap--narrow">
    <header class="sh reveal"><p class="kicker"><?= h($t['fq_kicker']) ?></p><h2><?= h($t['fq_h']) ?></h2></header>
    <div class="faq__list reveal">
      <?php foreach ($t['fq'] as $k => [$q, $a]): ?>
      <details class="fq"<?= $k === 0 ? ' open' : '' ?>><summary><span><?= h(tx($q)) ?></span><i aria-hidden="true"></i></summary><div class="fq__a"><p><?= h(tx($a)) ?></p></div></details>
      <?php endforeach; ?>
    </div>
  </div>
</section>
</main>
<a class="fab" href="#top" aria-label="<?= h($t['top']) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<?php page_foot();
