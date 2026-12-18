<?php
/** /about/ and /privacy/ pages: hero band, then content cards, then a CTA to the brief. */
require_once __DIR__ . '/character.php';
$INFO = [
    'uz' => [
        'about' => ['Axmadoff haqida', 'Axmadoff 2016 yildan beri IT’da: AI yordamida saytlar, CRM, Telegram-botlar va mobil ilovalar.', 'Axmadoff haqida',
            'Biz 2016 yildan beri saytlar, tizimlar va Telegram-botlar yaratamiz. Bugun sun’iy intellekt bilan buni bir necha barobar tezroq qilamiz.', [
            ['stats', 'Tajriba', 'IT sohasida {years} yildan ortiq: saytlar, CRM tizimlar, Telegram-botlar va avtopost. Har bir loyiha uchun shaxsan javob beramiz.'],
            ['speed', 'AI bilan tezlik', 'Kod, dizayn, matn va tekshiruvning katta qismini AI bajaradi. Vazifani tushunish, sifat va ishga tushirish esa tajribali qo‘llarda qoladi.'],
            ['key', 'Kalit topshirish', 'Domendan to topshirishgacha hammasini o‘zimiz qilamiz. Siz faqat ma’qullaysiz va to‘laysiz, birinchi yil himoya va yordam bizdan.'],
            ['site', 'Real ishlar', 'kurstoday.uz: banklardagi valyuta kurslarini solishtiradigan sayt, Telegram-kanalga avtopost va yordam chati bilan. arzonbek.uz: texnika narxlarini solishtiradigan AI-yordamchi, tez orada.'],
        ]],
        'privacy' => ['Maxfiylik siyosati | Axmadoff', 'axmadoff.uz qanday ma’lumot to‘playdi: faqat ariza shakllaridagi ism, telefon va brif javoblari.', 'Maxfiylik siyosati',
            'Qisqasi: biz faqat siz bilan bog‘lanish uchun kerak bo‘lgan ma’lumotni olamiz va uni hech kimga bermaymiz.', [
            ['shield', 'Cookie', 'Sayt reklama va kuzatuv cookie fayllaridan foydalanmaydi. Ishga tushgunga qadar faqat kirish kodi uchun texnik cookie saqlanadi.'],
            ['lead', 'Arizalar', 'Ariza qoldirsangiz, ismingiz, telefon raqamingiz va brif javoblaringiz serverda saqlanadi va Telegram orqali bizga yuboriladi. Ular faqat siz bilan bog‘lanish va buyurtma bo‘yicha ishlash uchun ishlatiladi, uchinchi shaxslarga berilmaydi.'],
            ['server', 'Server jurnallari', 'Server texnik jurnallarni (IP manzil, sana, so‘ralgan sahifa) xavfsizlik uchun qisqa muddat saqlaydi.'],
            ['support', 'O‘chirish', 'Ma’lumotlaringizni o‘chirishni xohlasangiz, biz bilan bog‘laning: hammasini o‘chirib tashlaymiz.'],
        ]],
    ],
    'ru' => [
        'about' => ['Об Axmadoff', 'Axmadoff в IT с 2016 года: сайты, CRM, Telegram-боты и мобильные приложения с помощью AI.', 'Об Axmadoff',
            'С 2016 года мы создаём сайты, системы и Telegram-ботов. Сегодня делаем это с искусственным интеллектом и в разы быстрее.', [
            ['stats', 'Опыт', 'Больше {years} лет в IT: сайты, CRM-системы, Telegram-боты и автопостинг. За каждый проект отвечаем лично.'],
            ['speed', 'Скорость с AI', 'Большую часть кода, дизайна, текстов и проверок делает AI. Понимание задачи, качество и запуск остаются в опытных руках.'],
            ['key', 'Под ключ', 'От домена до сдачи всё делаем сами. Вы только одобряете и оплачиваете, а первый год защиты и поддержки на нас.'],
            ['site', 'Реальные работы', 'kurstoday.uz: сайт сравнения курсов валют в банках с автопостингом в Telegram-канал и чатом поддержки. arzonbek.uz: AI-помощник для сравнения цен на технику, скоро запуск.'],
        ]],
        'privacy' => ['Политика конфиденциальности | Axmadoff', 'Какие данные собирает axmadoff.uz: только имя, телефон и ответы брифа из форм заявок.', 'Политика конфиденциальности',
            'Коротко: берём только то, что нужно, чтобы связаться с вами, и никому это не передаём.', [
            ['shield', 'Cookie', 'Сайт не использует рекламные и отслеживающие cookie. До запуска сохраняется только технический cookie для кода доступа.'],
            ['lead', 'Заявки', 'Если вы оставляете заявку, имя, номер телефона и ответы брифа хранятся на сервере и приходят нам в Telegram. Они используются только для связи с вами и работы по заказу и не передаются третьим лицам.'],
            ['server', 'Журналы сервера', 'Сервер недолго хранит технические журналы (IP-адрес, дата, запрошенная страница) для безопасности.'],
            ['support', 'Удаление', 'Чтобы удалить ваши данные, свяжитесь с нами: удалим всё.'],
        ]],
    ],
];
[$title, $desc, $h1, $lead, $items] = $INFO[$lang][$page];
$ic = [
    'stats' => '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', 'speed' => '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'key' => '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>', 'site' => '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>',
    'shield' => '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    'lead' => '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    'server' => '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    'support' => '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
];
page_head($title, $desc, $page . '/');
?>
<main class="pg pg--<?= $page ?>">
  <section class="pg__hero">
    <div class="wrap pg__in">
      <div class="pg__txt">
        <nav class="crumbs" aria-label="breadcrumb"><a href="<?= page_url($lang, '') ?>"><?= h($t['home']) ?></a><span aria-hidden="true">/</span><span><?= h($h1) ?></span></nav>
        <h1 data-in="2"><?= h($h1) ?></h1>
        <p class="pg__lead" data-in="3"><?= h(tx($lead)) ?></p>
        <?php if ($page === 'about'): ?>
        <ul class="hero__stats" data-in="4"><?php foreach ($t['stats'] as $i => [$n, $l]): ?><li><b><?= h(tx($n)) ?></b><span><?= h(tx($l)) ?></span></li><?php endforeach; ?></ul>
        <?php endif; ?>
      </div>
      <?php if ($page === 'about'): ?><div class="pg__art" data-in="3"><div class="blob"></div><?= ax_character() ?></div>
      <?php else: ?><div class="pg__seal" data-in="3" aria-hidden="true"><svg viewBox="0 0 24 24"><?= $ic['shield'] ?></svg></div><?php endif; ?>
    </div>
  </section>
  <section class="sec pg__body">
    <div class="wrap">
      <ol class="pg__cards">
        <?php foreach ($items as $k => [$key, $head, $text]): ?>
        <li class="pg__card reveal" style="--i:<?= $k % 2 ?>"><span class="pg__ic"><svg viewBox="0 0 24 24" aria-hidden="true"><?= $ic[$key] ?></svg></span><span class="pg__no"><?= sprintf('%02d', $k + 1) ?></span><h2><?= h($head) ?></h2><p><?= h(tx($text)) ?></p></li>
        <?php endforeach; ?>
      </ol>
    </div>
  </section>
</main>
<?php page_foot();
