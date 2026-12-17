<?php
/** /about/ and /privacy/ pages. */
$INFO = [
    'uz' => [
        'about' => ['Axmadoff haqida', 'Axmadoff 2016 yildan beri IT’da: AI yordamida saytlar, CRM, Telegram-botlar va mobil ilovalar.', 'Axmadoff haqida', [
            'Axmadoff 2016 yildan beri IT sohasida ishlaydi: saytlar, tizimlar va Telegram-botlar.',
            'Bugun ishning bir qismini sun’iy intellekt bajaradi: kod, matn va tekshiruv tezlashadi. Vazifa, sifat va ishga tushirish uchun Axmadoff javob beradi.',
            'Ishlar: kurstoday.uz — banklardagi valyuta kursini solishtiruvchi sayt, Telegram-kanalga avtopost va yordam chati bilan; arzonbek.uz — texnika narxlarini solishtiruvchi AI yordamchi (tez kunda).',
        ]],
        'privacy' => ['Maxfiylik siyosati — Axmadoff', 'axmadoff.uz qanday ma’lumot to‘playdi: cookie yo‘q, shakllar yo‘q, faqat server jurnallari.', 'Maxfiylik siyosati', [
            'Sayt cookie fayllaridan foydalanmaydi va shaxsiy ma’lumotlarni so‘ramaydi.',
            'Server texnik jurnallarni (IP manzil, sana, so‘ralgan sahifa) xavfsizlik uchun qisqa muddat saqlaydi.',
            'Siz Telegram orqali yozsangiz, xabaringiz faqat buyurtma bo‘yicha javob berish uchun ishlatiladi va uchinchi shaxslarga berilmaydi.',
        ]],
    ],
    'ru' => [
        'about' => ['Об Axmadoff', 'Axmadoff в IT с 2016 года: сайты, CRM, Telegram-боты и мобильные приложения с помощью AI.', 'Об Axmadoff', [
            'Axmadoff работает в IT с 2016 года: сайты, системы и Telegram-боты.',
            'Сегодня часть работы делает искусственный интеллект: код, тексты и проверки ускоряются. За задачу, качество и запуск отвечает Axmadoff.',
            'Работы: kurstoday.uz — сайт сравнения курсов валют в банках с автопостингом в Telegram-канал и чатом поддержки; arzonbek.uz — AI-помощник для сравнения цен на технику (скоро запуск).',
        ]],
        'privacy' => ['Политика конфиденциальности — Axmadoff', 'Какие данные собирает axmadoff.uz: без cookie и форм, только журналы сервера.', 'Политика конфиденциальности', [
            'Сайт не использует cookie и не запрашивает персональные данные.',
            'Сервер недолго хранит технические журналы (IP-адрес, дата, запрошенная страница) для безопасности.',
            'Если вы пишете в Telegram, сообщение используется только для ответа по заказу и не передаётся третьим лицам.',
        ]],
    ],
];
[$title, $desc, $h, $paras] = $INFO[$lang][$page];
page_head($title, $desc, $page . '/');
?>
<main class="sec info">
  <div class="wrap wrap--narrow">
    <p class="kicker"><a href="<?= page_url($lang, '') ?>"><?= h($t['home']) ?></a></p>
    <h1><?= h($h) ?></h1>
    <?php foreach ($paras as $p): ?><p><?= h($p) ?></p><?php endforeach; ?>
  </div>
</main>
<?php page_foot();
