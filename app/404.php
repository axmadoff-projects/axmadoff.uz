<?php
/** Honest 404 (status set in index.php). */
page_head($t['nf_title'] . ' | Axmadoff', $t['nf_p'], '');
?>
<main class="pg nf">
  <p class="nf__code" aria-hidden="true">404</p>
  <h1><?= h($t['nf_title']) ?></h1>
  <p class="pg__lead"><?= h($t['nf_p']) ?></p>
  <?= tape(page_url($lang, ''), $t['back']) ?>
</main>
<?php page_foot();
