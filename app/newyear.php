<?php
/** The whole site of axmadoff.uz: a New Year 2027 greeting, uz at /, ru at /ru/. */
$T = $lang === 'ru'
    ? ['title' => 'С Новым 2027 годом!', 'h' => ['С Новым', '2027', 'годом!'], 'p' => 'Пусть новый год принесёт удачу, здоровье и радость в ваш дом.',
       'left' => 'До Нового года', 'u' => ['дни', 'часы', 'минуты', 'секунды'], 'done' => '2027 год наступил. С праздником!', 'fire' => 'Запустить салют',
       'other' => 'O‘zbekcha', 'href' => '/', 'tree' => 'Новогодняя ёлка, её можно крутить пальцем или мышкой']
    : ['title' => 'Yangi 2027-yil muborak!', 'h' => ['Yangi', '2027', 'yil muborak!'], 'p' => 'Yangi yil xonadoningizga omad, sog‘liq va xursandchilik olib kelsin.',
       'left' => 'Yangi yilgacha', 'u' => ['kun', 'soat', 'daqiqa', 'soniya'], 'done' => '2027-yil keldi. Bayramingiz muborak!', 'fire' => 'Mushak otish',
       'other' => 'Русский', 'href' => '/ru/', 'tree' => 'Yangi yil archasi, uni barmoq yoki sichqoncha bilan aylantirish mumkin'];
?><!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= h($T['title']) ?></title>
<meta name="description" content="<?= h($T['p']) ?>">
<meta name="theme-color" content="#060d26">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/cormorant-<?= $lang === 'ru' ? 'cyrillic' : 'latin' ?>.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('newyear.css') ?>">
</head>
<body>
<canvas id="sky" aria-hidden="true"></canvas>
<a class="lang" href="<?= $T['href'] ?>" hreflang="<?= $lang === 'ru' ? 'uz' : 'ru' ?>"><?= h($T['other']) ?></a>
<main>
  <div class="say">
    <h1><span><?= h($T['h'][0]) ?></span> <b><?= h($T['h'][1]) ?></b> <span><?= h($T['h'][2]) ?></span></h1>
    <p><?= h($T['p']) ?></p>
  </div>
  <div id="tree" role="img" aria-label="<?= h($T['tree']) ?>"></div>
  <div class="when">
    <div id="cd" data-done="<?= h($T['done']) ?>">
      <p><?= h($T['left']) ?></p>
      <ul><?php foreach ($T['u'] as $u): ?><li><b>00</b><span><?= h($u) ?></span></li><?php endforeach; ?></ul>
    </div>
    <button type="button" id="fire"><?= h($T['fire']) ?></button>
  </div>
</main>
<script src="<?= asset('newyear.js') ?>" defer></script>
</body>
</html>
