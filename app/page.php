<?php
/** Home page (uz at /, ru at /ru/). Hero, six steps in one pinned scene (each step is a layer of the site), the year after launch, our agents, sample sites, works, price and guarantee, other services, FAQ, and only then the order form (the only form). */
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
$pic = fn(string $k) => asset("img/v13/$k-$lang.webp");
$works = require __DIR__ . '/cases.php';
?>
<main>
<div class="show" id="show">
  <div class="stage">
    <section class="hx">
      <h1><?php foreach ($t['h1'] as $line): ?><span><i><?= h(tx($line)) ?></i> </span><?php endforeach; ?></h1>
      <p class="hx__lead"><?= h(tx($t['lead'])) ?></p>
      <p class="hx__go"><a class="btn" href="#etaplar"><?= h($t['see']) ?></a> <a class="ln" href="#brif"><?= h($t['cta']) ?></a></p>
    </section>
    <div class="deck" aria-hidden="true"><?php foreach ($t['steps'] as $k => $x): ?><img src="<?= $pic($x[0]) ?>" width="1200" height="900" alt=""<?= $k === 5 ? ' fetchpriority="high"' : '' ?>><?php endforeach; ?></div>
    <ol class="caps"><?php foreach ($t['steps'] as [, $d, $n, $x, $li]): ?>
      <li><p class="caps__d"><?= h($d) ?></p><h2><?= h($n) ?></h2><p><?= h($x) ?></p><ul><?php foreach ($li as $i): ?><li><?= h($i) ?></li><?php endforeach; ?></ul></li><?php endforeach; ?></ol>
    <div class="rail" aria-hidden="true"><?php foreach ($t['steps'] as $x): ?><i><b></b></i><?php endforeach; ?></div>
  </div>
  <i class="show__to" id="etaplar"></i>
</div>

<section class="yr over" id="yil">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['yr_h']) ?></h2><p><?= h($t['yr_p']) ?></p></header>
    <div class="yr__t">
      <p class="yr__a" aria-hidden="true"><?php foreach ($t['yr_a'] as $x): ?><span><?= h($x) ?></span><?php endforeach; ?></p>
      <?php foreach ($t['yr'] as $k => [$n, $x]): ?><div class="yr__r"><div><h3><?= h($n) ?></h3><p><?= h($x) ?></p></div><i aria-hidden="true"<?= $k < 2 ? ' class="is-on"' : ($k === 4 ? ' class="is-dots"' : '') ?>><b></b></i></div><?php endforeach; ?>
    </div>
    <p class="yr__n"><?= h($t['yr_after']) ?></p>
  </div>
</section>

<section class="ag over" id="agentlar">
  <div class="wrap">
    <header class="sh"><h2><?= h(tx($t['ag_h'])) ?></h2><p><?= h($t['ag_p']) ?></p></header>
    <div class="ag__t">
      <p class="ag__l" aria-hidden="true"><?php foreach ($t['ag_l'] as $x): ?><span><?= h($x) ?></span><?php endforeach; ?></p>
      <ol><?php foreach ($t['ag'] as $k => [$n, $x]): ?><li style="--i:<?= $k ?>"><h3><?= h($n) ?></h3><p><?= h($x) ?></p><i aria-hidden="true"><b></b></i></li><?php endforeach; ?></ol>
    </div>
    <div class="ag__m"><h3><?= h($t['hm_h']) ?></h3><p><?= h(tx($t['hm_p'])) ?></p></div>
  </div>
  <div class="ai" aria-label="<?= h($t['ai_kicker']) ?>" role="group">
    <?php $logos = require __DIR__ . '/ai-logos.php'; ?>
    <svg width="0" height="0" class="sr" aria-hidden="true"><?php foreach ($logos as $k => $l): ?><symbol id="ai<?= $k ?>" viewBox="0 0 24 24"><path d="<?= $l[2] ?>"/></symbol><?php endforeach; ?></svg>
    <div class="ai__track"><?php for ($r = 0; $r < 2; $r++): foreach ($logos as $k => $l): ?><span<?= $r ? ' aria-hidden="true"' : '' ?>><svg aria-hidden="true"><use href="#ai<?= $k ?>"/></svg><?= h($l[0]) ?></span><?php endforeach; endfor; ?></div>
  </div>
</section>

<section class="sm over" id="namuna">
  <div class="wrap">
    <header class="sh sh--c"><h2><?= h($t['sm_h']) ?></h2><p><?= h($t['sm_p']) ?></p></header>
    <div class="sm__tabs" role="tablist"><?php foreach ($t['sm'] as $k => [, $n]): ?><button type="button" role="tab" id="st<?= $k ?>" aria-controls="sp<?= $k ?>" aria-selected="<?= $k ? 'false' : 'true' ?>"<?= $k ? ' tabindex="-1"' : '' ?>><?= h($n) ?></button><?php endforeach; ?></div>
    <div class="sm__box"><?php foreach ($t['sm'] as $k => [$key, $n]): ?><div role="tabpanel" id="sp<?= $k ?>" aria-labelledby="st<?= $k ?>"<?= $k ? '' : ' class="is-on"' ?>><img src="<?= $pic($key) ?>" width="1200" height="900" alt="<?= h($n) ?>" loading="lazy"></div><?php endforeach; ?></div>
  </div>
</section>

<section class="wk over" id="ishlar">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['wk_h']) ?></h2><p><?= h($t['wk_p']) ?></p></header>
    <div class="wk__l"><?php foreach ($works as $k => $c): ?>
      <article class="work" style="--bg:<?= $c['bg'] ?>">
        <div class="work__p" aria-hidden="true"><img class="work__d" style="view-transition-name:w-<?= $k ?>" src="<?= asset("img/case/$k-$lang-top.webp") ?>" width="1200" height="933" alt="" loading="lazy"><img class="work__m" src="<?= asset("img/case/$k-$lang-p0.webp") ?>" width="560" height="1149" alt="" loading="lazy"></div>
        <div class="work__t"><h3><?= h($c['host']) ?></h3><p><?= h($c[$lang]['short']) ?></p>
          <a class="ln" href="<?= page_url($lang, "ishlar/$k/") ?>"><?= h($t['wk_more']) ?></a></div>
      </article>
    <?php endforeach; ?></div>
  </div>
</section>

<section class="pr" id="narx">
  <div class="wrap">
    <h2 class="pr__h"><?= h($t['pr_h']) ?></h2>
    <p class="pr__n"><?= str_replace("\u{202F}", "\u{A0}", money($config['price'])) ?> <small><?= h($t['sum']) ?></small></p>
    <div class="gr"><h3><?= h($t['gr_h']) ?></h3><ol><?php foreach ($t['gr'] as $x): ?><li><?= h($x) ?></li><?php endforeach; ?></ol></div>
  </div>
</section>

<section class="sv over" id="xizmatlar">
  <div class="wrap">
    <header class="sh"><h2><?= h($t['sv_h']) ?></h2><p><?= h($t['sv_p']) ?></p></header>
    <?php foreach ($t['services'] as [$n, $x, $more]): ?><details class="sv__r"><summary><span><?= h($n) ?></span><small><?= h($x) ?></small><i aria-hidden="true"></i></summary><p><?= h($more) ?></p></details><?php endforeach; ?>
  </div>
</section>

<section class="fa" id="savollar">
  <div class="wrap fa__in">
    <header class="sh"><h2><?= h($t['fq_h']) ?></h2></header>
    <div><?php foreach ($t['fq'] as [$q, $a]): ?>
      <details class="fq"><summary><?= h(tx($q)) ?><i aria-hidden="true"></i></summary><p><?= h(tx($a)) ?></p></details>
    <?php endforeach; ?></div>
  </div>
</section>

<section class="bf over" id="brif">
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
      <div class="next"><h3><?= h($t['bf_n'][0]) ?></h3><ol><?php foreach (array_slice($t['bf_n'], 1) as $x): ?><li><?= h($x) ?></li><?php endforeach; ?></ol></div>
    </form>
  </div>
</section>
</main>
<script src="<?= asset('lenis.min.js') ?>" defer></script>
<?php page_foot();
