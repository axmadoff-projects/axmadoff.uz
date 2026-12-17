<?php
return [
    'url'      => 'https://axmadoff.uz',
    'storage'  => __DIR__ . '/../storage',
    'telegram' => '', // TODO: Sherzod's Telegram link (t.me/...)
    'price'    => 599999,
    'days'     => 3,
    // Pre-launch curtain: PIN 1212 (sha256). shortcut: a 4-digit PIN is a curtain, not security; set to '' to open the site at launch.
    'gate_pin' => 'cbfad02f9ed2a8d1e08d8f74f5303e9eb93637d47f82ab6f1c15871cf8dd0481',
];
