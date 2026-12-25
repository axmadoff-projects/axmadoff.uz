<?php
/** The whole site of axmadoff.uz: a New Year 2027 greeting, uz at /, ru at /ru/. */
$T = $lang === 'ru'
    ? ['title' => 'С Новым 2027 годом!', 'h' => ['С Новым', '2027', 'годом!'], 'p' => 'Пусть новый год принесёт удачу, здоровье и радость в ваш дом.',
       'left' => 'До Нового года', 'u' => ['дни', 'часы', 'минуты', 'секунды'], 'done' => '2027 год наступил. С праздником!', 'fire' => 'Запустить салют',
       'other' => 'O‘zbekcha', 'href' => '/', 'tree' => 'Новогодняя ёлка, её можно крутить пальцем или мышкой',
       'down' => 'Поиграть', 'gh' => 'Поймай подарки', 'gp' => 'Двигайте мешок пальцем, мышкой или стрелками. Подарок даёт 1 очко, звезда 5, уголёк отнимает 3.', 'start' => 'Начать игру', 'again' => 'Играть ещё', 'score' => 'Очки', 'time' => 'Секунды', 'best' => 'Рекорд', 'end' => 'Ваш результат: {n}', 'record' => 'Новый рекорд: {n}!', 'arena' => 'Поле игры',
       'wh' => 'Откройте подарок', 'wp' => 'В каждой коробке пожелание на 2027 год.', 'box' => 'Открыть подарок', 'more' => 'Ещё один подарок', 'bye' => 'С наступающим!',
       'wishes' => ['Пусть в доме всегда пахнет пловом и праздником.', 'Крепкого здоровья вам и родителям.', 'Пусть дело растёт, а клиенты возвращаются.', 'Отпуска там, куда давно хотелось.', 'Пусть самые близкие будут рядом.', 'Дохода побольше, забот поменьше.', 'Пусть задуманное получится с первого раза.', 'Добрых соседей и верных друзей.', 'Детям пятёрок, взрослым выходных.', 'Пусть 2027 год приятно удивит.']]
    : ['title' => 'Yangi 2027-yil muborak!', 'h' => ['Yangi', '2027', 'yil muborak!'], 'p' => 'Yangi yil xonadoningizga omad, sog‘liq va xursandchilik olib kelsin.',
       'left' => 'Yangi yilgacha', 'u' => ['kun', 'soat', 'daqiqa', 'soniya'], 'done' => '2027-yil keldi. Bayramingiz muborak!', 'fire' => 'Mushak otish',
       'other' => 'Русский', 'href' => '/ru/', 'tree' => 'Yangi yil archasi, uni barmoq yoki sichqoncha bilan aylantirish mumkin',
       'down' => 'O‘yin o‘ynash', 'gh' => 'Sovg‘alarni tuting', 'gp' => 'Qopni barmoq, sichqoncha yoki strelkalar bilan suring. Sovg‘a 1 ochko, yulduz 5 ochko, ko‘mir esa 3 ochkoni olib tashlaydi.', 'start' => 'O‘yinni boshlash', 'again' => 'Yana o‘ynash', 'score' => 'Ochko', 'time' => 'Soniya', 'best' => 'Rekord', 'end' => 'Natijangiz: {n}', 'record' => 'Yangi rekord: {n}!', 'arena' => 'O‘yin maydoni',
       'wh' => 'Sovg‘ani oching', 'wp' => 'Har bir qutida 2027-yil uchun tilak bor.', 'box' => 'Sovg‘ani ochish', 'more' => 'Yana bitta sovg‘a', 'bye' => 'Yangi yil bilan!',
       'wishes' => ['Uyingizdan osh hidi va bayram kayfiyati arimasin.', 'O‘zingizga va ota-onangizga mustahkam sog‘liq.', 'Ishingiz o‘ssin, mijozlaringiz qayta-qayta kelsin.', 'Ko‘pdan orzu qilgan joyingizda dam oling.', 'Eng yaqinlaringiz doim yoningizda bo‘lsin.', 'Daromad ko‘p, tashvish kam bo‘lsin.', 'Rejalaringiz birinchi urinishdayoq amalga oshsin.', 'Yaxshi qo‘shnilar va sodiq do‘stlar nasib etsin.', 'Bolalarga besh baho, kattalarga dam olish kunlari.', '2027-yil sizni xursand qiladigan yangiliklar olib kelsin.']];
?><!DOCTYPE html>
<html lang="<?= $lang ?>" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= h($T['title']) ?></title>
<meta name="description" content="<?= h($T['p']) ?>">
<meta name="theme-color" content="#060d26">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/cormorant-<?= $lang === 'ru' ? 'cyrillic' : 'latin' ?>.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= asset('newyear.css') ?>">
</head>
<body>
<div class="snowfall" aria-hidden="true"><i></i><i></i></div>
<div class="garland" aria-hidden="true"><?php for ($i = 0; $i < 48; $i++): ?><i style="--i:<?= $i ?>"></i><?php endfor; ?></div>
<a class="lang" href="<?= $T['href'] ?>" hreflang="<?= $lang === 'ru' ? 'uz' : 'ru' ?>"><?= h($T['other']) ?></a>
<main>
<div class="hero">
  <canvas id="sky" aria-hidden="true"></canvas>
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
    <p class="acts"><button type="button" id="fire" class="btn"><?= h($T['fire']) ?></button> <a class="btn ghost" href="#game"><?= h($T['down']) ?></a></p>
  </div>
</div>

<section id="game" class="game">
  <h2><?= h($T['gh']) ?></h2>
  <p class="sub"><?= h($T['gp']) ?></p>
  <dl class="hud"><div><dt><?= h($T['score']) ?></dt><dd id="g-score">0</dd></div><div><dt><?= h($T['time']) ?></dt><dd id="g-time">30</dd></div><div><dt><?= h($T['best']) ?></dt><dd id="g-best">0</dd></div></dl>
  <div class="arena">
    <canvas id="play" tabindex="0" aria-label="<?= h($T['arena']) ?>"></canvas>
    <div class="over" id="g-over"><p id="g-msg" role="status" data-end="<?= h($T['end']) ?>" data-record="<?= h($T['record']) ?>"></p><button type="button" class="btn" id="g-start" data-again="<?= h($T['again']) ?>"><?= h($T['start']) ?></button></div>
  </div>
</section>

<section class="wishes">
  <h2><?= h($T['wh']) ?></h2>
  <p class="sub"><?= h($T['wp']) ?></p>
  <div class="boxes"><?php foreach (['r', 'b', 'g'] as $c): ?><button type="button" class="box box--<?= $c ?>" aria-label="<?= h($T['box']) ?>"><i class="lid"></i><i class="bow"></i><i class="body"></i></button><?php endforeach; ?></div>
  <p class="wish" id="wish" role="status" data-list="<?= h(implode('|', $T['wishes'])) ?>"></p>
  <button type="button" class="btn ghost" id="w-more" hidden><?= h($T['more']) ?></button>
</section>
</main>

<footer class="town">
  <p><?= h($T['bye']) ?></p>
  <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="1010" cy="92" r="30" fill="#ffe9b0"/><circle cx="998" cy="84" r="27" fill="#060d26"/>
    <?php foreach ([[20, 120, 90], [150, 90, 70], [250, 150, 110], [400, 100, 80], [520, 130, 140], [690, 110, 75], [820, 160, 105], [1010, 100, 85], [1120, 90, 100]] as $k => [$x, $bw, $bh]): $y = 240 - $bh; ?>
    <path d="M<?= $x ?> <?= $y ?>h<?= $bw ?>V240H<?= $x ?>Z" fill="<?= $k % 2 ? '#16265c' : '#1b2f6e' ?>"/>
    <path d="M<?= $x - 10 ?> <?= $y + 4 ?>L<?= $x + $bw / 2 ?> <?= $y - 46 ?>L<?= $x + $bw + 10 ?> <?= $y + 4 ?>Z" fill="#eef4ff"/>
    <?php for ($wx = $x + 14; $wx + 18 <= $x + $bw - 8; $wx += 30): ?><rect class="win" style="--i:<?= ($k * 3 + $wx) % 7 ?>" x="<?= $wx ?>" y="<?= $y + 22 ?>" width="16" height="20" rx="3"/><?php endfor; endforeach; ?>
    <path d="M0 232Q150 214 320 234T700 230T1000 236T1200 226V260H0Z" fill="#eef4ff"/>
  </svg>
</footer>
<div class="cursor" aria-hidden="true"><svg viewBox="-12 -12 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><?php for ($a = 0; $a < 6; $a++): ?><path d="M0 0V-10M0 -6L-3 -9M0 -6L3 -9" transform="rotate(<?= $a * 60 ?>)"/><?php endfor; ?></g></svg></div>
<script src="<?= asset('newyear.js') ?>" defer></script>
<script src="<?= asset('newyear-game.js') ?>" defer></script>
</body>
</html>
