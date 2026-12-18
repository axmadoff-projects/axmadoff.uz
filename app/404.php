<?php
/** Honest 404 (status set in index.php). */
page_head($t['nf_title'] . ' | Axmadoff', $t['nf_p'], '');
?>
<main class="pg nf">
  <section class="pg__hero">
    <div class="wrap nf__in">
      <p class="nf__code" aria-hidden="true"><span>4</span><span class="nf__o"><?= ax_mark() ?></span><span>4</span></p>
      <h1><?= h($t['nf_title']) ?></h1>
      <p class="pg__lead"><?= h($t['nf_p']) ?></p>
      <a class="btn btn--glow magnet" href="<?= page_url($lang, '') ?>"><?= h($t['home']) ?><svg class="btn__arr" viewBox="0 0 34 12" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5"/></svg></a>
    </div>
  </section>
</main>
<?php page_foot();
