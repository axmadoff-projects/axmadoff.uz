<?php
/** /about/ and /privacy/ pages. */
$INFO = [
    'uz' => [
        'about' => ['Axmadoff haqida', 'Axmadoff 2016 yildan beri IT’da: AI yordamida saytlar, CRM, Telegram-botlar va mobil ilovalar.', 'Axmadoff haqida', [
            'Axmadoff 2016 yildan beri IT sohasida ishlaydi: saytlar, tizimlar va Telegram-botlar.',
            'Bugun ishning bir qismini sun’iy intellekt bajaradi: kod, matn va tekshiruv tezlashadi. Vazifa, sifat va ishga tushirish uchun Axmadoff javob beradi.',
            'Ishlar: kurstoday.uz — banklardagi valyuta kursini solishtiruvchi sayt, Telegram-kanalga avtopost va yordam chati bilan; arzonbek.uz — texnika narxlarini solishtiruvchi AI yordamchi (tez kunda).',
        ]],
        'privacy' => ['Maxfiylik siyosati — Axmadoff', 'axmadoff.uz qanday ma’lumot to‘playdi: faqat ariza shakllaridagi ism va telefon.', 'Maxfiylik siyosati', [
            'Sayt reklama va kuzatuv cookie fayllaridan foydalanmaydi.',
            'Ariza qoldirsangiz, ismingiz, telefon raqamingiz va brif javoblaringiz serverda saqlanadi va Telegram orqali bizga yuboriladi. Ular faqat siz bilan bog‘lanish va buyurtma bo‘yicha ishlash uchun ishlatiladi, uchinchi shaxslarga berilmaydi.',
            'Server texnik jurnallarni (IP manzil, sana, so‘ralgan sahifa) xavfsizlik uchun qisqa muddat saqlaydi.',
            'Ma’lumotlaringizni o‘chirishni xohlasangiz, biz bilan bog‘laning.',
        ]],
    ],
    'ru' => [
        'about' => ['Об Axmadoff', 'Axmadoff в IT с 2016 года: сайты, CRM, Telegram-боты и мобильные приложения с помощью AI.', 'Об Axmadoff', [
            'Axmadoff работает в IT с 2016 года: сайты, системы и Telegram-боты.',
            'Сегодня часть работы делает искусственный интеллект: код, тексты и проверки ускоряются. За задачу, качество и запуск отвечает Axmadoff.',
            'Работы: kurstoday.uz — сайт сравнения курсов валют в банках с автопостингом в Telegram-канал и чатом поддержки; arzonbek.uz — AI-помощник для сравнения цен на технику (скоро запуск).',
        ]],
        'privacy' => ['Политика конфиденциальности — Axmadoff', 'Какие данные собирает axmadoff.uz: только имя и телефон из форм заявок.', 'Политика конфиденциальности', [
            'Сайт не использует рекламные и отслеживающие cookie.',
            'Если вы оставляете заявку, имя, номер телефона и ответы брифа хранятся на сервере и приходят нам в Telegram. Они используются только для связи с вами и работы по заказу и не передаются третьим лицам.',
            'Сервер недолго хранит технические журналы (IP-адрес, дата, запрошенная страница) для безопасности.',
            'Чтобы удалить ваши данные, свяжитесь с нами.',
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
