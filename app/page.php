<?php
/** Home page (uz at /, ru at /ru/). Told top to bottom: who we are, the 3 days (with a 3D scene), package, works, services, FAQ, and only then the form. */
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
<div class="show" id="top">
  <div class="stage" aria-hidden="true"><canvas></canvas></div>
  <section class="hx" data-step>
    <div class="wrap">
      <div class="hx__txt">
        <p class="hx__who" data-in="1"><?= h(tx($t['who'])) ?></p>
        <h1 data-in="2"><?php foreach ($t['h1'] as $k => $line): ?><span<?= $k ? ' class="hx__days"' : '' ?>><?= h(tx($line)) ?> </span><?php endforeach; ?></h1>
        <p class="hx__lead" data-in="3"><?= h(tx($t['lead'])) ?></p>
        <p class="hx__price" data-in="4"><b><?= money($config['price']) ?> <?= h($t['sum']) ?></b> <span><?= h($t['price_note']) ?></span></p>
        <p class="hx__go" data-in="5"><a class="btn btn--glow magnet" href="#jarayon"><?= h(tx($t['see'])) ?></a><a class="hx__more" href="#paket"><?= h($t['pk_more']) ?></a></p>
        <div class="hx__pick js-pick" data-in="6">
          <p><?= h($t['pick']) ?></p>
          <div role="group" aria-label="<?= h($t['demo_label']) ?>"><?php foreach ($t['demo'] as $k => $d): ?><button type="button" class="chip<?= $k ? '' : ' is-on' ?>" aria-pressed="<?= $k ? 'false' : 'true' ?>" style="--ac:<?= $d[4] ?>"><?= h($d[0]) ?></button><?php endforeach; ?></div>
        </div>
      </div>
    </div>
  </section>
  <section class="story" id="jarayon">
    <div class="wrap">
      <header class="story__h"><h2><?= h(tx($t['st_h'])) ?></h2><p><?= h($t['st_p']) ?></p></header>
      <ol>
        <?php foreach ($t['st'] as $k => [$day, $name, $items, $you, $res]): ?>
        <li class="day" data-step>
          <div class="day__card">
            <p class="day__n"><?= h($day) ?></p>
            <h3><?= h($name) ?></h3>
            <ul><?php foreach ($items as $it): ?><li><?= h($it) ?></li><?php endforeach; ?></ul>
            <dl><div><dt><?= h($t['st_you']) ?></dt><dd><?= h($you) ?></dd></div><div class="day__res"><dt><?= h($t['st_res']) ?></dt><dd><?= h($res) ?></dd></div></dl>
            <?php if ($k === 3): ?><p class="day__note"><?= h($t['yr_note']) ?></p><?php endif; ?>
          </div>
        </li>
        <?php endforeach; ?>
      </ol>
    </div>
  </section>
</div>
<script id="ax-scene" type="application/json"><?= json_encode(['demo' => array_map(fn($d) => [$d[0], $d[1], $d[2], $d[3], $d[4]], $t['demo']), 'chat' => $t['chat']], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>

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
    <header class="sh reveal"><h2><?= h($t['pk_h']) ?></h2><p><?= h($t['pk_p']) ?></p></header>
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
      <p class="pk__proof"><span class="pk__days"><?= h(tx($t['pk_days'])) ?></span><?= h($t['pk_proof']) ?> <a class="link" href="<?= h($t['wk'][0][1]) ?>" target="_blank" rel="noopener">kurstoday.uz</a></p>
      <a class="btn btn--glow magnet" href="#brif"><?= h($t['pk_cta']) ?><?= $arr ?></a>
    </div>
  </div>
</section>

<section class="sec works" id="ishlar">
  <div class="wrap">
    <header class="sh reveal"><h2><?= h($t['wk_h']) ?></h2><p><?= h($t['wk_p']) ?></p></header>
    <?php foreach ($t['wk'] as [$img, $url, $host, $tag, $text, $chips]): ?>
    <article class="work">
      <a class="work__shot" href="<?= h($url) ?>" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
        <span class="work__frame"><span class="bar"><i></i><i></i><i></i><em><?= h($host) ?></em></span><?= $shot('work-' . $img . '.webp', 800, 500) ?></span>
        <?= $shot('work-' . $img . '-m.webp', 390, 844, 'work__phone') ?>
      </a>
      <div class="work__txt reveal">
        <h3><?= h($host) ?></h3>
        <p class="work__tag"><?= h($tag) ?></p>
        <p><?= h($text) ?></p>
        <ul class="chips"><?php foreach ($chips as $c): ?><li><?= h($c) ?></li><?php endforeach; ?></ul>
        <a class="link" href="<?= h($url) ?>" target="_blank" rel="noopener"><?= h($t['open']) ?></a>
      </div>
    </article>
    <?php endforeach; ?>
  </div>
</section>

<section class="sec svcs" id="xizmatlar">
  <div class="wrap">
    <header class="sh reveal"><h2><?= h($t['sv_h']) ?></h2><p><?= h(tx($t['sv_p'])) ?></p></header>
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
    <header class="sh reveal"><h2><?= h($t['fq_h']) ?></h2><p><?= h($t['fq_p']) ?></p></header>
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

<section class="sec brief" id="brif">
  <div class="wrap brief__in">
    <div class="brief__txt reveal">
      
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
        <label class="lf__f lf__f--tel"><span><?= h($t['f_phone']) ?></span><i class="lf__in"><b class="lf__pre" aria-hidden="true">+998</b><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" required></i></label></div>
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
</main>
<a class="fab" href="#top" aria-label="<?= h($t['top']) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<script src="<?= asset('scene.js') ?>" defer></script>
<?php page_foot();
