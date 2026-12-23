<?php
/** Home page (uz at /, ru at /ru/). A wall of Samarkand tiles turns into the finished site: hero, seven agents at work, what the client gets, why 3 days, price, try it, works, bigger jobs, FAQ, and only then the order form (the only form). */
$base = $config['url'];
$home = $base . page_url($lang, '');
$ld = [
    '@context' => 'https://schema.org',
    '@graph' => [
        ['@type' => 'WebSite', '@id' => $base . '/#site', 'url' => $home, 'name' => 'Axmadoff', 'inLanguage' => $lang],
        ['@type' => 'ProfessionalService', '@id' => $base . '/#org', 'name' => 'Axmadoff', 'url' => $base . '/', 'logo' => $base . '/favicon.svg', 'foundingDate' => '2016', 'areaServed' => 'UZ',
         'makesOffer' => ['@type' => 'Offer', 'name' => tx($t['title']), 'price' => (string) $config['price'], 'priceCurrency' => 'UZS']],
        ['@type' => 'FAQPage', 'mainEntity' => array_map(fn($q) => ['@type' => 'Question', 'name' => tx($q[0]), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => tx($q[1])]], $t['fq'])],
    ],
];
page_head(tx($t['title']), tx($t['desc']), '', '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>');
// One flat drawing per sample business, 200x150, uses currentColor and --b.
$art = [
    '<path d="M30 78h140a70 58 0 0 1-140 0z"/><path d="M72 136h56v8H72z"/><path d="M46 78q8-34 34-28 12-24 38-8 28-2 34 36z" fill="#ee8a2c"/><circle cx="82" cy="62" r="6"/><circle cx="112" cy="54" r="6"/><circle cx="128" cy="68" r="5"/>',
    '<path d="M42 52h116l10 92H32z"/><path d="M72 66V40a28 28 0 0 1 56 0v26" fill="none" stroke="var(--b)" stroke-width="8"/><path d="M36 108h128l2 14H34z" fill="var(--b)"/>',
    '<path d="M84 8h32l6 58H78z"/><path d="M74 72h52q18 10 18 34v18a18 18 0 0 1-18 18H74a18 18 0 0 1-18-18v-18q0-24 18-34z"/><path d="M72 96v28" stroke="var(--b)" stroke-width="7" stroke-linecap="round"/><path d="M160 130q-6-46 14-72 18 28 8 72z" opacity=".55"/>',
    '<path d="M100 44Q66 22 22 32v92q44-10 78 12 34-22 78-12V32q-44-10-78 12z"/><path d="M100 44v92" stroke="var(--b)" stroke-width="6"/><path d="M40 56q24-3 42 6M40 78q24-3 42 6M160 56q-24-3-42 6M160 78q-24-3-42 6" fill="none" stroke="var(--b)" stroke-width="6" stroke-linecap="round"/>',
    '<path d="M150 26a34 34 0 0 0-44 42L40 118a15 15 0 0 0 22 22l54-62a34 34 0 0 0 42-44l-20 20-16-4-4-16z"/><circle cx="51" cy="129" r="6" fill="var(--b)"/>',
];
$ag = $t['agents'];
$pics = fn(string $m) => array_map(fn($k) => asset("img/wall/$k-$lang$m.webp"), ['final', ...array_column($ag, 0), 'final']);
$bars = [[0, .6], [.3, 1.5], [.8, 2.4], [.8, 2.5], [1.2, 2.4], [1.6, 2.7], [2.2, 3]]; // when each agent works, in days: they overlap on purpose
?>
<main>
<div class="show" id="show">
  <div class="stage">
    <canvas aria-hidden="true"></canvas>
    <img class="stage__img" src="<?= asset("img/wall/final-$lang.webp") ?>" alt="" width="1500" height="1155" loading="lazy">
    <section class="hx">
      <h1><?php foreach ($t['h1'] as $line): ?><span><?= h(tx($line)) ?> </span><?php endforeach; ?></h1>
      <p class="hx__lead"><?= h(tx($t['lead'])) ?></p>
      <p class="hx__go"><?= btn('#brif', $t['cta']) ?> <a class="ln" href="#qurilish"><?= h($t['see']) ?></a></p>
    </section>
    <ol class="caps">
      <?php foreach ($ag as $k => [$key, $n, , $x, $got]): ?><li><?= emblem($key) ?><h2><?= h($n) ?></h2><p><?= h($x) ?></p><p class="caps__got"><b><?= h($t['got']) ?></b> <?= h($got) ?></p></li><?php endforeach; ?>
      <li class="caps__end"><h2><?= h($t['end'][0]) ?></h2><p><?= h($t['end'][1]) ?></p></li>
    </ol>
    <ol class="days" aria-hidden="true"><?php foreach ($t['gt'] as [$d]): ?><li><i></i><?= h($d) ?></li><?php endforeach; ?></ol>
  </div>
  <i class="show__to" id="qurilish"></i>
</div>
<script id="ax-wall" type="application/json"><?= json_encode(['d' => $pics(''), 'm' => $pics('-m')], JSON_UNESCAPED_SLASHES) ?></script>

<section class="ag" id="natija">
  <div class="wrap ag__in">
    <header class="sh"><h2><?= h(tx($t['ag_h'])) ?></h2><p><?= h($t['ag_p']) ?></p></header>
    <div class="ag__list"><?php foreach ($ag as [$key, $n, $role, , , $items]): ?>
      <article class="who">
        <?= emblem($key) ?>
        <h3><?= h($role) ?><small><?= h($n) ?></small></h3>
        <ul><?php foreach ($items as [$a, $b]): ?><li><b><?= h($a) ?></b><?= h($b) ?></li><?php endforeach; ?></ul>
      </article>
    <?php endforeach; ?></div>
  </div>
</section>

<section class="gt" id="jarayon">
  <div class="wrap">
    <header class="sh"><h2><?= h(tx($t['gt_h'])) ?></h2><p><?= h($t['gt_p']) ?></p></header>
    <div class="plan">
      <div class="plan__rows" aria-hidden="true"><?php foreach ($ag as $k => [$key, $n]): [$a, $b] = $bars[$k]; ?><div class="plan__r"><i style="--a:<?= $a ?>;--b:<?= $b ?>"><span><?= h($n) ?></span></i></div><?php endforeach; ?></div>
      <ol class="plan__d"><?php foreach ($t['gt'] as [$d, $you, $res]): ?><li><h3><?= h($d) ?></h3><dl><dt><?= h($t['st_you']) ?></dt><dd><?= h($you) ?></dd><dt><?= h($t['st_res']) ?></dt><dd><?= h($res) ?></dd></dl></li><?php endforeach; ?></ol>
    </div>
  </div>
</section>

<section class="pr" id="narx">
  <div class="wrap pr__in">
    <div><h2><?= h($t['pr_h']) ?></h2>
      <p class="pr__n"><b><?= money($config['price']) ?></b> <?= h($t['sum']) ?></p>
      <ul><?php foreach ($t['pr_p'] as $x): ?><li><?= h($x) ?></li><?php endforeach; ?></ul>
      <?= btn('#brif', $t['cta']) ?></div>
    <div class="pr__hm"><h3><?= h($t['hm_h']) ?></h3><p><?= h(tx($t['hm_p'])) ?></p></div>
  </div>
</section>

<section class="dm" id="namuna">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['dm_h']) ?></h2><p><?= h($t['dm_p']) ?></p></header>
    <div class="dm__in">
      <div class="win">
        <div class="win__tabs" role="tablist"><?php foreach ($t['demo'] as $k => $d): ?><button type="button" role="tab" id="dt<?= $k ?>" aria-controls="dp<?= $k ?>" aria-selected="<?= $k ? 'false' : 'true' ?>"<?= $k ? ' tabindex="-1"' : '' ?>><?= h($d[0]) ?></button><?php endforeach; ?></div>
        <?php foreach ($t['demo'] as $k => [$chip, $name, $head, $btn, $cards, $msg]): ?>
        <div class="pane pane--<?= $k ?>" role="tabpanel" id="dp<?= $k ?>" aria-labelledby="dt<?= $k ?>" data-msg="<?= h($msg) ?>"<?= $k ? ' hidden' : '' ?>>
          <p class="pane__top"><b><?= h($name) ?></b><span><?= h(strtolower($name)) ?>.uz</span></p>
          <div class="pane__hero"><div><h3><?= h($head) ?></h3><button type="button" class="pane__btn js-order"><?= h($btn) ?></button></div><svg viewBox="0 0 200 150" fill="currentColor" aria-hidden="true"><?= $art[$k] ?></svg></div>
          <ul><?php foreach ($cards as [$c, $pr]): ?><li><span><?= h($c) ?></span><b><?= h($pr) ?></b></li><?php endforeach; ?></ul>
        </div>
        <?php endforeach; ?>
      </div>
      <div class="ph">
        <p class="ph__top">Telegram</p>
        <div class="ph__log" aria-live="polite" data-new="<?= h($t['dm_new']) ?>" data-now="<?= h($t['dm_now']) ?>"><p class="ph__wait"><?= h($t['dm_wait']) ?></p></div>
      </div>
    </div>
    <p class="dm__note"><?= h($t['dm_note']) ?></p>
  </div>
</section>

<section class="wk" id="ishlar">
  <header class="wrap sh"><h2><?= h($t['wk_h']) ?></h2><p><?= h($t['wk_p']) ?></p></header>
  <?php foreach (require __DIR__ . '/cases.php' as $k => $c): ?>
  <article class="work" style="--bg:<?= $c['bg'] ?>">
    <div class="wrap work__in">
      <div class="work__t"><h3><?= h($c['host']) ?></h3><p><?= h($c[$lang]['short']) ?></p>
        <dl><?php foreach (array_slice($c[$lang]['facts'], 0, 3) as [$a, $b]): ?><div><dd><?= h($a) ?></dd><dt><?= h($b) ?></dt></div><?php endforeach; ?></dl>
        <a class="btn work__go" href="<?= page_url($lang, "ishlar/$k/") ?>"><?= h($t['wk_more']) ?></a></div>
      <div class="iso" aria-hidden="true"><div>
        <p><?php foreach ([0, 1] as $i): ?><img src="<?= asset("img/case/$k-$lang-p$i.webp") ?>" width="560" height="1149" alt="" loading="lazy"><?php endforeach; ?></p>
        <p><img class="iso__d" src="<?= asset("img/case/$k-$lang-top.webp") ?>" width="1200" height="933" alt="" loading="lazy"><img class="iso__d" src="<?= asset("img/case/$k-$lang.webp") ?>" width="1280" height="<?= (int) ($c['len'] * 1280 / 1440) ?>" alt="" loading="lazy"></p>
        <p><img src="<?= asset("img/case/$k-$lang-p2.webp") ?>" width="560" height="1149" alt="" loading="lazy"><img src="<?= asset("img/case/$k-$lang-p0.webp") ?>" width="560" height="1149" alt="" loading="lazy"></p>
      </div></div>
    </div>
  </article>
  <?php endforeach; ?>
</section>

<section class="sv" id="xizmatlar">
  <div class="wrap sv__in">
    <header class="sh"><h2><?= h($t['sv_h']) ?></h2><p><?= h($t['sv_p']) ?></p></header>
    <ul><?php foreach ($t['services'] as [$n, $x]): ?><li><h3><?= h($n) ?></h3><p><?= h($x) ?></p></li><?php endforeach; ?></ul>
  </div>
  <div class="ai" aria-label="<?= h($t['ai_kicker']) ?>" role="group">
    <?php $logos = require __DIR__ . '/ai-logos.php'; ?>
    <svg width="0" height="0" class="sr" aria-hidden="true"><?php foreach ($logos as $k => $l): ?><symbol id="ai<?= $k ?>" viewBox="0 0 24 24"><path d="<?= $l[2] ?>"/></symbol><?php endforeach; ?></svg>
    <div class="ai__track"><?php for ($r = 0; $r < 2; $r++): foreach ($logos as $k => $l): ?><span<?= $r ? ' aria-hidden="true"' : '' ?>><svg aria-hidden="true"><use href="#ai<?= $k ?>"/></svg><?= h($l[0]) ?></span><?php endforeach; endfor; ?></div>
  </div>
</section>

<section class="fa" id="savollar">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['fq_h']) ?></h2></header>
    <div class="fa__in"><?php foreach (array_chunk($t['fq'], 4) as $col): ?><div><?php foreach ($col as [$q, $a]): ?>
      <details class="fq"><summary><?= h(tx($q)) ?><i aria-hidden="true"></i></summary><p><?= h(tx($a)) ?></p></details>
    <?php endforeach; ?></div><?php endforeach; ?></div>
  </div>
</section>

<section class="bf" id="brif">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['bf_h']) ?></h2><p><?= h($t['bf_p']) ?></p></header>
    <form class="quiz js-lead js-quiz" action="/api/lead.php" method="post" novalidate>
      <input type="hidden" name="type" value="brief"><input type="hidden" name="lang" value="<?= $lang ?>"><input type="hidden" name="csrf" value="<?= (new Lead($config['storage']))->token() ?>">
      <input class="lf__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="quiz__q">
        <p class="quiz__n"><?= h($t['bf_step']) ?> <b class="js-qn">1</b> / 5</p>
        <?php $radio = function (int $n, string $name, array $o) use ($t) { ?>
        <fieldset class="quiz__st"><legend><?= h($t['bf_q'][$n]) ?></legend><div class="opts"><?php foreach ($o as $v => $l): ?><label class="opt"><input type="radio" name="<?= $name ?>" value="<?= $v ?>" required><span><?= h($l) ?></span></label><?php endforeach; ?></div></fieldset>
        <?php }; $radio(0, 'biz', $t['bf_biz']); ?>
        <fieldset class="quiz__st"><legend><?= h($t['bf_q'][1]) ?> <small><?= h($t['bf_need_hint']) ?></small></legend><div class="opts"><?php foreach ($t['bf_need'] as $v => $l): ?><label class="opt"><input type="checkbox" name="need[]" value="<?= $v ?>"<?= $v === 'site' ? ' checked' : '' ?>><span><?= h($l) ?></span></label><?php endforeach; ?></div></fieldset>
        <?php $radio(2, 'has', $t['bf_has']); $radio(3, 'when', $t['bf_when']); ?>
        <fieldset class="quiz__st"><legend><?= h($t['bf_q'][4]) ?></legend>
          <label class="lf__f"><span><?= h($t['bf_note']) ?></span><textarea name="note" maxlength="500" rows="2" placeholder="<?= h($t['bf_note_ph']) ?>"></textarea></label>
          <div class="lf__row"><label class="lf__f"><span><?= h($t['f_name']) ?></span><input name="name" autocomplete="name" maxlength="60"></label>
          <label class="lf__f"><span><?= h($t['f_phone']) ?></span><i class="lf__in"><b aria-hidden="true">+998</b><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" required></i></label></div>
          <p class="quiz__agree"><?= h($t['f_agree']) ?></p>
        </fieldset>
        <div class="quiz__nav">
          <button class="ln js-back" type="button" hidden><?= h($t['bf_back']) ?></button>
          <button class="btn js-next-q" type="button"><?= h($t['bf_next']) ?></button>
          <button class="btn js-send" type="submit" hidden><?= h($t['bf_send']) ?></button>
        </div>
        <p class="lf__msg" role="status" aria-live="polite" data-ok="<?= h($t['bf_done_h'] . '. ' . $t['bf_done_p']) ?>"></p>
      </div>
      <div class="team" aria-hidden="true">
        <p><?= h($t['bf_team']) ?></p>
        <ul><?php foreach ($ag as $a): ?><li><?= emblem($a[0]) ?><b><?= h($a[1]) ?></b></li><?php endforeach; ?></ul>
      </div>
    </form>
  </div>
</section>
</main>
<script src="<?= asset('wall.js') ?>" defer></script>
<?php page_foot();
