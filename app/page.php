<?php
/** Home page (uz at /, ru at /ru/). Design follows the EMG reference layout. */
require_once __DIR__ . '/character.php';
$base = $config['url'];
$home = $base . page_url($lang, '');
$ld = [
    '@context' => 'https://schema.org',
    '@graph' => [
        ['@type' => 'WebSite', '@id' => $base . '/#site', 'url' => $home, 'name' => 'Axmadoff', 'inLanguage' => $lang],
        ['@type' => 'ProfessionalService', '@id' => $base . '/#org', 'name' => 'Axmadoff', 'url' => $base . '/', 'logo' => $base . '/favicon.svg', 'foundingDate' => '2016', 'areaServed' => 'UZ',
         'makesOffer' => ['@type' => 'Offer', 'name' => $t['pr_h'], 'price' => (string) $config['price'], 'priceCurrency' => 'UZS']],
    ],
];
page_head(tx($t['title']), tx($t['desc']), '', '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>');
$tgAttr = $config['telegram'] !== '' ? ' target="_blank" rel="noopener"' : '';
$tg = h(tg_href());
$shot = fn(string $f, int $w, int $hh, string $cls = '') => '<img' . ($cls ? " class=\"$cls\"" : '') . ' src="' . asset('img/' . $f) . "\" width=\"$w\" height=\"$hh\" alt=\"\" loading=\"lazy\">";
$icons = [
    'site' => '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>',
    'crm'  => '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    'bot'  => '<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',
    'app'  => '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
];
?>
<main>
<section class="hero" id="top">
  <i class="deco deco--plus" data-depth="18"></i><i class="deco deco--ring" data-depth="-24"></i><i class="deco deco--dot" data-depth="30"></i><i class="deco deco--ring2" data-depth="12"></i>
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="hero__hi" data-in="1"><?= h($t['hi']) ?></p>
      <h1 class="hero__h1"><span class="hero__name" aria-label="Axmadoff"><?php foreach (str_split('Axmadoff') as $k => $ch): ?><span class="ch" style="--i:<?= $k ?>" aria-hidden="true"><?= $ch ?></span><?php endforeach; ?></span><span class="hero__sub" data-in="3"><?= h($t['brand_sub']) ?></span></h1>
      <p class="hero__lead" data-in="4"><?= h($t['lead']) ?></p>
      <div class="hero__btns" data-in="5">
        <a class="btn btn--glow magnet" href="<?= $tg ?>"<?= $tgAttr ?>><?= h($t['cta']) ?><svg class="btn__arr" viewBox="0 0 34 12" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5"/></svg></a>
        <a class="hero__promo" href="#promo"><b><?= money($config['price']) ?></b> <?= h($t['sum']) ?> · <?= h(tx($t['pr_days'])) ?></a>
      </div>
      <ul class="hero__stats" data-in="6">
        <?php foreach ($t['stats'] as [$n, $l]): ?><li><b><?= $n === '{years}+' ? '<span class="js-count" data-to="' . ((int) date('Y') - 2016) . '">' . ((int) date('Y') - 2016) . '</span>+' : h(tx($n)) ?></b><span><?= h(tx($l)) ?></span></li><?php endforeach; ?>
      </ul>
    </div>
    <div class="hero__art" data-in="3">
      <div class="blob blob--hero" data-depth="-10"></div>
      <div class="orbit" aria-hidden="true">
        <span class="orbit__i" style="--a:0deg"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></span>
        <span class="orbit__i" style="--a:90deg"><svg viewBox="0 0 24 24"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/></svg></span>
        <span class="orbit__i" style="--a:180deg"><svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg></span>
        <span class="orbit__i" style="--a:270deg"><svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/></svg></span>
      </div>
      <div class="hero__char" data-depth="8"><?= ax_character() ?></div>
      <span class="glass glass--ai" data-depth="14"><i></i><?= h($t['ai_badge']) ?></span>
    </div>
  </div>
  <svg class="hero__wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110V72C260 30 470 40 600 62c40 7 52-8 66-30 26-40 82-40 108 0 14 22 26 37 66 30 130-22 340-32 600 10v38z"/></svg>
  <a class="notch" href="#xizmatlar"><span><?= h($t['whatwedo']) ?></span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l2.6 8.4L31 17l-8.4 2.6L20 28l-2.6-8.4L9 17l8.4-2.6zM31 26l1.2 3.8L36 31l-3.8 1.2L31 36l-1.2-3.8L26 31l3.8-1.2z"/></svg></a>
</section>

<div class="marq" aria-hidden="true"><div class="marq__track"><?php for ($r = 0; $r < 2; $r++): foreach ($t['marquee'] as $k => $w): ?><span class="marq__w<?= $k % 2 ? ' marq__w--o' : '' ?>"><?= h($w) ?></span><i class="marq__star">✦</i><?php endforeach; endfor; ?></div></div>

<section class="svcs" id="xizmatlar">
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
              <div class="chat__head"><span class="logo__mark">A</span><b>Axmadoff bot</b></div>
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
        <span class="svc__ic"><svg viewBox="0 0 24 24" aria-hidden="true"><?= $icons[$key] ?></svg></span>
        <h2><?= h($name) ?> <em class="ai-tag"><?= h($t['svc_ai']) ?></em></h2>
        <ul class="tags"><?php foreach ($tags as $tag): ?><li><?= h($tag) ?></li><?php endforeach; ?></ul>
        <p><?= h($text) ?></p>
      </div>
    </div>
  </article>
  <?php endforeach; ?>
</section>

<section class="promo" id="promo">
  <div class="wrap">
    <div class="promo__card reveal">
      <div class="promo__l">
        <p class="kicker"><?= h($t['pr_kicker']) ?></p>
        <h2><?= h($t['pr_h']) ?></h2>
        <p class="promo__p"><?= h($t['pr_p']) ?></p>
        <div class="promo__price">
          <span><?= h($t['pr_price']) ?></span>
          <strong class="odo" data-odo="<?= $config['price'] ?>"><?= money($config['price']) ?></strong> <small><?= h($t['sum']) ?></small>
        </div>
        <span class="promo__days"><?= h(tx($t['pr_days'])) ?></span>
        <a class="btn btn--glow magnet" href="<?= $tg ?>"<?= $tgAttr ?>><?= h($t['pr_cta']) ?><svg class="btn__arr" viewBox="0 0 34 12" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5"/></svg></a>
      </div>
      <ol class="promo__steps">
        <?php foreach ($t['pr_incl'] as $li): ?><li><?= h($li) ?></li><?php endforeach; ?>
      </ol>
    </div>
  </div>
</section>

<section class="works" id="ishlar">
  <div class="wrap">
    <div class="works__head">
      <div><p class="kicker"><?= h($t['wk_kicker']) ?></p><h2><?= h($t['wk_h']) ?></h2></div>
      <div class="slider-nav">
        <span class="slider-count"><b class="js-cur">01</b> / <?= sprintf('%02d', count($t['wk'])) ?></span>
        <button class="arrow js-prev" type="button" aria-label="&larr;"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button class="arrow js-next" type="button" aria-label="&rarr;"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
    <div class="slider">
      <?php foreach ($t['wk'] as $i => [$img, $url, $host, $tag, $text]): ?>
      <article class="slide<?= $i === 0 ? ' is-on' : '' ?>">
        <a class="slide__shot" href="<?= h($url) ?>" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
          <span class="bar"><i></i><i></i><i></i><em><?= h($host) ?></em></span><?= $shot('work-' . $img . '.webp', 800, 500) ?>
        </a>
        <div class="slide__txt">
          <span class="slide__no"><?= sprintf('%02d', $i + 1) ?></span>
          <span class="slide__tag"><?= h($tag) ?></span>
          <h3><?= h($host) ?></h3>
          <p><?= h($text) ?></p>
          <a class="link" href="<?= h($url) ?>" target="_blank" rel="noopener"><?= h($t['open']) ?> ↗</a>
        </div>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="steps-sec" id="jarayon">
  <div class="wrap">
    <p class="kicker"><?= h($t['st_kicker']) ?></p>
    <h2><?= h(tx($t['st_h'])) ?></h2>
    <ol class="steps reveal">
      <?php foreach ($t['st'] as [$day, $name, $text]): ?>
      <li><span class="steps__day"><?= h($day) ?></span><h3><?= h($name) ?></h3><p><?= h($text) ?></p></li>
      <?php endforeach; ?>
    </ol>
  </div>
</section>

<section class="me" id="men">
  <div class="wrap me__in">
    <div class="me__art reveal"><div class="blob blob--me"></div><?= ax_character('char char--me') ?><span class="me__year">2016</span></div>
    <div class="me__txt reveal">
      <p class="kicker"><?= h($t['me_kicker']) ?></p>
      <h2><?= h($t['me_h']) ?></h2>
      <p><?= h(tx($t['me_p'])) ?></p>
      <ul class="ticks"><?php foreach ($t['me_list'] as $li): ?><li><?= h($li) ?></li><?php endforeach; ?></ul>
    </div>
  </div>
</section>

<section class="contact" id="aloqa">
  <div class="wrap">
    <div class="contact__card reveal">
      <i class="contact__glow" aria-hidden="true"></i>
      <h2><?= h($t['ct_h']) ?></h2>
      <p><?= h(tx($t['ct_p'])) ?></p>
      <?php if ($config['telegram'] !== ''): ?>
      <a class="btn btn--white magnet" href="<?= h($config['telegram']) ?>" target="_blank" rel="noopener"><?= h($t['cta_tg']) ?></a>
      <?php else: ?>
      <p class="contact__soon"><?= h($t['ct_soon']) ?></p>
      <?php endif; ?>
    </div>
  </div>
</section>
</main>
<a class="fab" href="#top" aria-label="<?= h($t['top']) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<?php page_foot();
