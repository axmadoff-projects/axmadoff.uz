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
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="hero__kicker" data-in="1"><i></i><?= h($t['kicker']) ?></p>
      <p class="hero__tag" data-in="1"><?= h($t['tagline']) ?></p>
      <h1 class="hero__h1"><?php foreach ($t['h1'] as $r => $line): $line = tx($line); ?><span class="hero__line<?= $r ? ' hero__line--2' : '' ?>"><?php if ($r): ?><span class="wd"><span class="ch" style="--i:6"><?= h($line) ?></span></span><?php else: foreach (preg_split('/(\s)/u', $line, -1, PREG_SPLIT_DELIM_CAPTURE) as $k => $w): ?><?= trim($w) === '' ? ' ' : '<span class="wd"><span class="ch" style="--i:' . $k . '">' . h($w) . '</span></span>' ?><?php endforeach; endif; ?></span><?php endforeach; ?></h1>
      <ul class="hero__inc" data-in="4"><?php foreach ($t['h1_inc'] as $x): ?><li><?= h($x) ?></li><?php endforeach; ?></ul>
      <p class="hero__lead" data-in="4"><?= h(tx($t['lead'])) ?></p>
      <p class="hero__price" data-in="4"><b><?= money($config['price']) ?> <?= h($t['sum']) ?></b><span><?= h($t['price_note']) ?></span></p>
      <div class="hero__form" data-in="5">
        <div class="hero__cta"><?= lead_form('quick', $t['quick_btn']) ?><?php if ($config['telegram'] !== ''): ?><a class="hero__tg" href="<?= h($config['telegram']) ?>" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg><?= h($t['tg_btn']) ?></a><?php endif; ?></div>
        <p class="hero__note"><?= h($t['quick_note']) ?></p>
      </div>
      <ul class="hero__stats" data-in="6">
        <?php foreach ($t['stats'] as [$n, $l]): ?><li><b><?= strtr(h(tx(str_replace('{years}', '#Y#', $n))), ['#Y#' => '<span class="js-count" data-to="' . $years . '">' . $years . '</span>']) ?></b><span><?= h($l) ?></span></li><?php endforeach; ?>
      </ul>
    </div>
    <div class="hero__demo js-demo" data-in="3">
      <p class="demo__lbl"><?= h($t['demo_label']) ?></p>
      <div class="demo__chips" role="group" aria-label="<?= h($t['demo_label']) ?>">
        <?php foreach ($t['demo'] as $k => $d): ?><button type="button" class="demo__chip<?= $k ? '' : ' is-on' ?>" aria-pressed="<?= $k ? 'false' : 'true' ?>" data-k="<?= $k ?>" data-name="<?= h($d[1]) ?>" style="--ac:<?= $d[4] ?>"><?= h($d[0]) ?></button><?php endforeach; ?>
      </div>
      <div class="demo__stage">
        <div class="demo__who"><div class="blob blob--hero"></div><div class="hero__char"><?= ax_character() ?></div></div>
        <div class="demo__win" aria-hidden="true">
          <div class="demo__bar"><i></i><i></i><i></i><span>axmadoff.uz/misol</span></div>
          <?php foreach ($t['demo'] as $k => [$chip, $name, $head, $cards, $ac]): ?>
          <div class="demo__site<?= $k ? '' : ' is-on' ?>" style="--ac:<?= $ac ?>">
            <div class="demo__nav"><b><?= h($name) ?></b><span></span><span></span><em></em></div>
            <p class="demo__h"><?= h($head) ?></p>
            <span class="demo__btn"></span>
            <div class="demo__cards"><?php foreach ($cards as $c): ?><span><i></i><?= h($c) ?></span><?php endforeach; ?></div>
          </div>
          <?php endforeach; ?>
        </div>
      </div>
      <ol class="demo__days" aria-hidden="true"><?php foreach ($t['demo_days'] as $k => $dd): [$day, $what] = explode(' · ', $dd); ?><li style="--d:<?= $k ?>"><i><?= $k + 1 ?></i><b><?= h($day) ?></b><span><?= h(rtrim($what, ' ✓')) ?></span></li><?php endforeach; ?></ol>
      <p class="demo__lead" aria-hidden="true"><i><?= $svg('bot') ?></i><span><?= h($t['demo_lead']) ?> <b class="js-demo-name"><?= h($t['demo'][0][1]) ?></b></span></p>
      <p class="demo__note"><?= h($t['demo_note']) ?></p>
    </div>
  </div>
</section>

<section class="ai" aria-label="<?= h($t['ai_kicker']) ?>">
  <?php $logos = require __DIR__ . '/ai-logos.php'; ?>
  <svg width="0" height="0" class="ai__defs" aria-hidden="true"><?php foreach ($logos as $k => $l): ?><symbol id="ai<?= $k ?>" viewBox="0 0 24 24"><path d="<?= $l[2] ?>"/></symbol><?php endforeach; ?></svg>
  <div class="wrap ai__in">
    <div class="ai__row"><div class="ai__track">
      <?php for ($r = 0; $r < 2; $r++): foreach ($logos as $k => $l): ?><span class="ai__m" style="--c:<?= $l[1] ?>"<?= $r ? ' aria-hidden="true"' : '' ?>><svg aria-hidden="true"><use href="#ai<?= $k ?>"/></svg><?= h($l[0]) ?></span><?php endforeach; endfor; ?>
    </div></div>
  </div>
</section>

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
    <ol class="tl reveal">
      <?php foreach ($t['st'] as $k => [$day, $name, $items, $you, $res]): ?>
      <li class="tl__i" style="--i:<?= $k ?>">
        <span class="tl__dot"><?= $k < 3 ? $k + 1 : '✓' ?></span>
        <div class="tl__card">
          <span class="tl__day"><?= h($day) ?></span>
          <h3><?= h($name) ?></h3>
          <ul class="tl__list"><?php foreach ($items as $it): ?><li><?= h($it) ?></li><?php endforeach; ?></ul>
          <dl class="tl__meta"><div><dt><?= h($t['st_you']) ?></dt><dd><?= h($you) ?></dd></div><div class="tl__res"><dt><?= h($t['st_res']) ?></dt><dd><?= h($res) ?></dd></div></dl>
        </div>
      </li>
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
      <p class="brief__ah"><?= h($t['bf_after_h']) ?></p>
      <ol class="brief__after"><?php foreach ($t['bf_after'] as [$a, $b]): ?><li><b><?= h($a) ?></b><span><?= h($b) ?></span></li><?php endforeach; ?></ol>
    </div>
    <form class="quiz js-lead js-quiz reveal" action="/api/lead.php" method="post" novalidate>
      <input type="hidden" name="type" value="brief"><input type="hidden" name="lang" value="<?= $lang ?>"><input type="hidden" name="csrf" value="<?= (new Lead($config['storage']))->token() ?>">
      <input class="lf__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="quiz__top">
        <svg class="quiz__ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="quiz__arc" cx="22" cy="22" r="19" pathLength="100"/></svg>
        <span class="quiz__n"><?= h($t['bf_step']) ?> <b class="js-qn">1</b> / 5</span>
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
        <div class="opts opts--3"><?php foreach ($t['bf_has'] as $v => $l): ?><label class="opt"><input type="radio" name="has" value="<?= $v ?>" required><span><?= h($l) ?></span></label><?php endforeach; ?></div>
      </fieldset>
      <fieldset class="quiz__st">
        <legend><?= h($t['bf_q'][3]) ?></legend>
        <div class="opts opts--3"><?php foreach ($t['bf_when'] as $v => $l): ?><label class="opt"><input type="radio" name="when" value="<?= $v ?>" required><span><?= h($l) ?></span></label><?php endforeach; ?></div>
      </fieldset>
      <fieldset class="quiz__st">
        <legend><?= h($t['bf_q'][4]) ?></legend>
        <label class="lf__f"><span><?= h($t['bf_note']) ?></span><textarea name="note" maxlength="500" rows="2" placeholder="<?= h($t['bf_note_ph']) ?>"></textarea></label>
        <div class="lf__row"><label class="lf__f"><span><?= h($t['f_name']) ?></span><input name="name" autocomplete="name" maxlength="60" placeholder=" "></label>
        <label class="lf__f lf__f--tel"><span><?= h($t['f_phone']) ?></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 __ ___ __ __" required></label></div>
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

<section class="sec svcs" id="xizmatlar">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['sv_kicker']) ?></p><h2><?= h($t['sv_h']) ?></h2><p><?= h(tx($t['sv_p'])) ?></p></header>
    <div class="sv__grid">
      <?php foreach ($t['services'] as $i => [$key, $name, $tags, $text]): ?>
      <article class="sv reveal" style="--i:<?= $i % 2 ?>">
        <span class="sv__no"><?= sprintf('%02d', $i + 1) ?></span>
        <span class="sv__ic"><?= $svg($key) ?></span>
        <h3><?= h($name) ?> <em class="ai-tag"><?= h($t['svc_ai']) ?></em></h3>
        <p><?= h($text) ?></p>
        <ul class="sv__tags"><?php foreach ($tags as $tag): ?><li><?= h($tag) ?></li><?php endforeach; ?></ul>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="sec faq" id="savollar">
  <div class="wrap">
    <header class="sh reveal"><p class="kicker"><?= h($t['fq_kicker']) ?></p><h2><?= h($t['fq_h']) ?></h2><p><?= h($t['fq_p']) ?></p></header>
    <div class="faq__grid">
      <?php foreach (array_chunk($t['fq'], (int) ceil(count($t['fq']) / 2)) as $c => $col): ?>
      <div class="faq__col">
        <?php foreach ($col as $k => [$q, $a]): $n = $c * (int) ceil(count($t['fq']) / 2) + $k + 1; ?>
        <details class="fq reveal" style="--i:<?= $k ?>"<?= $n === 1 ? ' open' : '' ?>><summary><span class="fq__n"><?= sprintf('%02d', $n) ?></span><span class="fq__q"><?= h(tx($q)) ?></span><i aria-hidden="true"></i></summary><div class="fq__a"><p><?= h(tx($a)) ?></p></div></details>
        <?php endforeach; ?>
      </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
</main>
<a class="fab" href="#top" aria-label="<?= h($t['top']) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<?php page_foot();
