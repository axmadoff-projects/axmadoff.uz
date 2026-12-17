<?php
/** Honest 404 (status set in index.php). */
page_head($t['nf_title'] . ' | Axmadoff', $t['nf_p'], '');
?>
<main class="sec nf">
  <div class="wrap wrap--narrow">
    <p class="nf__code" aria-hidden="true">404</p>
    <h1><?= h($t['nf_title']) ?></h1>
    <p><?= h($t['nf_p']) ?></p>
    <a class="btn" href="<?= page_url($lang, '') ?>"><?= h($t['home']) ?></a>
  </div>
</main>
<?php page_foot();
