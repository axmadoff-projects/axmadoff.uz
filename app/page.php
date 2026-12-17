<?php
/** Home page (uz at /, ru at /ru/). */
$icons = [
    'site'    => '<path d="M3 5h18v14H3z"/><path d="M3 9h18M7 7h.01M10 7h.01"/>',
    'bot'     => '<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',
    'channel' => '<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
    'seo'     => '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M8.5 11l2 2 3-3.5"/>',
    'launch'  => '<path d="M12 15c4-3 7-7 7-12-5 0-9 3-12 7l5 5z"/><path d="M7 10H3l3-4h4M14 17v4l4-3v-4M6 16c-1.5 1-2 3-2 4 1 0 3-.5 4-2"/>',
];
$svg = fn(string $k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' . $icons[$k] . '</svg>';
$base = $config['url'];
$home = $base . page_url($lang, '');
$ld = [
    '@context' => 'https://schema.org',
    '@graph' => [
        ['@type' => 'WebSite', '@id' => $base . '/#site', 'url' => $home, 'name' => 'Axmadoff', 'inLanguage' => $lang],
        ['@type' => 'Organization', '@id' => $base . '/#org', 'name' => 'Axmadoff', 'url' => $base . '/', 'logo' => $base . '/favicon.svg'],
        ['@type' => 'Service', 'name' => tx($t['h1']), 'provider' => ['@id' => $base . '/#org'], 'areaServed' => 'UZ',
         'offers' => ['@type' => 'Offer', 'price' => (string) $config['price'], 'priceCurrency' => 'UZS']],
    ],
];
page_head(tx($t['title']), tx($t['desc']), '', '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>');
$tgAttr = $config['telegram'] !== '' ? ' target="_blank" rel="noopener"' : '';
?>
<main>
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="kicker"><?= h($t['kicker']) ?></p>
      <h1><?= h(tx($t['h1'])) ?></h1>
      <p class="lead"><?= h(tx($t['lead'])) ?></p>
      <div class="price">
        <div><span class="price__label"><?= h($t['price_label']) ?></span>
          <strong class="price__num"><?= money($config['price']) ?> <small><?= h($t['sum']) ?></small></strong></div>
        <span class="price__days"><?= h(tx($t['days_label'])) ?></span>
      </div>
      <div class="hero__btns">
        <a class="btn" href="<?= h(tg_href()) ?>"<?= $tgAttr ?>><?= h($t['cta']) ?> <span aria-hidden="true">→</span></a>
        <a class="btn btn--ghost" href="#paket"><?= h($t['more']) ?></a>
      </div>
    </div>
    <div class="hero__art" aria-hidden="true">
      <div class="blob"></div>
      <img class="hero__photo" src="<?= asset('img/sherzod.webp') ?>" width="560" height="560" alt="" fetchpriority="high">
      <?php foreach ($t['chips'] as $i => $c): ?><span class="chip chip--<?= $i + 1 ?>"><i></i><?= h($c) ?></span><?php endforeach; ?>
    </div>
  </div>
  <svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V30Q360 0 720 22T1440 18V60z"/></svg>
</section>

<section class="sec" id="paket">
  <div class="wrap">
    <p class="kicker"><?= h($t['pk_kicker']) ?></p>
    <h2><?= h($t['pk_h']) ?></h2>
    <div class="cards">
      <?php foreach ($t['pk'] as [$ic, $name, $text]): ?>
      <div class="card reveal"><span class="card__ic"><?= $svg($ic) ?></span><h3><?= h($name) ?></h3><p><?= h($text) ?></p></div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="sec sec--tint" id="jarayon">
  <div class="wrap">
    <p class="kicker"><?= h($t['st_kicker']) ?></p>
    <h2><?= h(tx($t['st_h'])) ?></h2>
    <ol class="steps">
      <?php foreach ($t['st'] as [$day, $name, $text]): ?>
      <li class="step reveal"><span class="step__day"><?= h($day) ?></span><h3><?= h($name) ?></h3><p><?= h($text) ?></p></li>
      <?php endforeach; ?>
    </ol>
  </div>
</section>

<section class="sec" id="ishlar">
  <div class="wrap">
    <p class="kicker"><?= h($t['wk_kicker']) ?></p>
    <h2><?= h($t['wk_h']) ?></h2>
    <div class="works">
      <?php foreach ($t['wk'] as [$img, $url, $host, $tag, $text]): ?>
      <article class="work reveal">
        <a class="work__shot" href="<?= h($url) ?>" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
          <span class="work__bar"><i></i><i></i><i></i><em><?= h($host) ?></em></span>
          <img src="<?= asset('img/work-' . $img . '.webp') ?>" width="800" height="500" alt="" loading="lazy">
        </a>
        <div class="work__txt">
          <span class="work__tag"><?= h($tag) ?></span>
          <h3><?= h($host) ?></h3>
          <p><?= h($text) ?></p>
          <a class="link" href="<?= h($url) ?>" target="_blank" rel="noopener"><?= h($t['open']) ?> <span aria-hidden="true">↗</span></a>
        </div>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="sec sec--tint" id="men">
  <div class="wrap me">
    <img class="me__photo reveal" src="<?= asset('img/sherzod.webp') ?>" width="560" height="560" alt="<?= h($lang === 'ru' ? 'Шерзод, Axmadoff' : 'Sherzod, Axmadoff') ?>" loading="lazy">
    <div>
      <p class="kicker"><?= h($t['me_kicker']) ?></p>
      <h2><?= h($t['me_h']) ?></h2>
      <p class="me__p"><?= h(tx($t['me_p'])) ?></p>
      <ul class="ticks"><?php foreach ($t['me_list'] as $li): ?><li><?= h($li) ?></li><?php endforeach; ?></ul>
    </div>
  </div>
</section>

<section class="sec" id="aloqa">
  <div class="wrap">
    <div class="cta reveal">
      <div><h2><?= h($t['ct_h']) ?></h2><p><?= h(tx($t['ct_p'])) ?></p></div>
      <?php if ($config['telegram'] !== ''): ?>
      <a class="btn btn--lg" href="<?= h($config['telegram']) ?>" target="_blank" rel="noopener"><?= h($t['cta_tg']) ?> <span aria-hidden="true">→</span></a>
      <?php else: ?>
      <p class="cta__soon"><?= h($t['ct_soon']) ?></p>
      <?php endif; ?>
    </div>
  </div>
</section>
</main>
<?php page_foot();
