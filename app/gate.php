<?php
/** Pre-launch PIN curtain: every HTML page shows it until the right PIN sets a cookie. */
function gate(array $config, string $lang): void {
    $token = hash_hmac('sha256', 'axmadoff-gate', $config['gate_pin']);
    if (hash_equals($token, (string) ($_COOKIE['ax_gate'] ?? ''))) return;

    $error = false;
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        // Max 10 wrong PINs per IP per 15 minutes (4 digits = 10 000 combinations).
        $dir = $config['storage'] . '/gate';
        @mkdir($dir, 0700, true);
        $f = $dir . '/' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '') . '.json';
        $tries = array_filter((array) json_decode((string) @file_get_contents($f), true), fn($t) => $t > time() - 900);
        $pin = (string) ($_POST['pin'] ?? '');
        if (count($tries) < 10 && preg_match('/^\d{4}$/', $pin) && hash_equals($config['gate_pin'], hash('sha256', $pin))) {
            @unlink($f);
            setcookie('ax_gate', $token, ['expires' => time() + 30 * 86400, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
            header('Location: ' . (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), true, 303);
            exit;
        }
        $tries[] = time();
        @file_put_contents($f, json_encode(array_values($tries)), LOCK_EX);
        $error = count($tries) > 10 ? 'many' : 'wrong';
        if ($error === 'many') http_response_code(429);
    }
    header('X-Robots-Tag: noindex');
    header('Cache-Control: no-store');
    $ru = $lang === 'ru';
    $T = $ru
        ? ['t' => 'Скоро открытие', 'h' => 'Новый сайт Axmadoff скоро откроется', 'p' => 'Сайты, CRM, Telegram-боты и мобильные приложения с помощью AI.', 'l' => 'Введите PIN-код', 'wrong' => 'Неверный PIN-код', 'many' => 'Слишком много попыток. Попробуйте через 15 минут.', 'go' => 'Войти', 'other' => 'UZ']
        : ['t' => 'Tez orada', 'h' => 'Axmadoff yangi sayti tez orada ochiladi', 'p' => 'AI yordamida saytlar, CRM, Telegram-botlar va mobil ilovalar.', 'l' => 'PIN-kodni kiriting', 'wrong' => 'PIN-kod noto‘g‘ri', 'many' => 'Urinishlar juda ko‘p. 15 daqiqadan so‘ng urinib ko‘ring.', 'go' => 'Kirish', 'other' => 'RU'];
    ?><!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?= h($T['t']) ?> | Axmadoff</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="<?= asset('gate.css') ?>">
</head>
<body>
<div class="g-bg" aria-hidden="true"><i class="g-b g-b1"></i><i class="g-b g-b2"></i><i class="g-b g-b3"></i><i class="g-grid"></i></div>
<a class="g-lang" href="<?= $ru ? '/' : '/ru/' ?>"><?= $T['other'] ?></a>
<main class="g">
  <div class="g-logo"><span><svg viewBox="0 0 24 24" width="62%" height="62%" aria-hidden="true"><path d="M5.6 19.4 11.2 4.6" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M11.2 4.6l5.4 14.8" fill="none" stroke="#fff" stroke-width="3.3" stroke-linecap="round"/><rect x="8.3" y="13" width="5.4" height="2.4" rx="1.2" fill="#fff"/><path d="M19 2.6l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9z" fill="#fff"/></svg></span>axmadoff</div>
  <p class="g-kick"><i></i><?= h($T['t']) ?></p>
  <h1><?= h($T['h']) ?></h1>
  <p class="g-p"><?= h($T['p']) ?></p>
  <form class="g-form<?= $error ? ' is-err' : '' ?>" method="post" autocomplete="off">
    <label for="pin"><?= h($T['l']) ?></label>
    <div class="g-pin" aria-hidden="true"><b></b><b></b><b></b><b></b></div>
    <input id="pin" name="pin" type="password" inputmode="numeric" pattern="\d{4}" maxlength="4" required autofocus>
    <?php if ($error): ?><p class="g-err" role="alert"><?= h($T[$error]) ?></p><?php endif; ?>
    <button type="submit"><?= h($T['go']) ?> <span aria-hidden="true">→</span></button>
  </form>
</main>
<script src="<?= asset('gate.js') ?>" defer></script>
</body>
</html>
<?php
    exit;
}
