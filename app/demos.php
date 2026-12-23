<?php
/** Live sample sites for "what your site can look like": ten invented businesses, each with its own type, colours and effect.
 *  1em = 1% of the screen width. The same markup is the wide site and, inside .tall, the phone site (app.js clones it into the phone).
 *  3D parts: src/pictures/juicy.py -> assets/img/demo. Texts: i18n 'dm' = [tab, brand, three menu items, title lines, text, button, sticker]. */

function demo_img(string $n, int $w, int $h, string $attr = ''): string {
    return '<img src="' . asset("img/demo/$n.webp") . '" width="' . $w . '" height="' . $h . '" alt="" loading="lazy" ' . $attr . '>';
}

/** Towers for the housing site: windows light up in three waves. */
function towers(): string {
    mt_srand(7); $o = '';
    foreach ([[24, 292, 8, '#2a3566'], [176, 268, 7, '#33407a'], [316, 104, 8, '#1d2750'], [460, 200, 6, '#33407a'], [574, 160, 6, '#222d5c']] as [$x, $y, $n, $c]) {
        $w = $n * 15 + 13; $o .= "<rect x='$x' y='$y' width='$w' height='" . (420 - $y) . "' rx='5' fill='$c'/>"; $lit = ['', '', ''];
        for ($r = $y + 14; $r < 400; $r += 19) for ($k = 0; $k < $n; $k++) {
            $p = 'M' . ($x + 9 + $k * 15) . " {$r}h9v11h-9z"; $z = mt_rand(0, 5);
            if ($z < 3) $lit[$z] .= $p; else $lit['d'] = ($lit['d'] ?? '') . $p;
        }
        $o .= "<path fill='#0006' d='" . implode('', $lit) . "'/>";
        for ($z = 0; $z < 3; $z++) $o .= "<path class='lit' style='--z:$z' fill='#ffd36b' d='{$lit[$z]}'/>";
    }
    return $o;
}

/** Registan-like square: portals, ribbed turquoise domes, minarets. */
function registan(): string {
    $portal = fn(int $x, int $w, int $h) => "<g transform='translate($x " . (330 - $h) . ")'><rect width='$w' height='$h' fill='#e9a850'/><rect x='7' y='7' width='" . ($w - 14) . "' height='$h' fill='#1a7fb0'/><path d='M" . ($w * .2) . " {$h}V" . ($h * .48) . "Q" . ($w * .22) . ' ' . ($h * .27) . ' ' . ($w * .5) . ' ' . ($h * .15) . 'Q' . ($w * .78) . ' ' . ($h * .27) . ' ' . ($w * .8) . ' ' . ($h * .48) . "V{$h}Z' fill='#f6cf86'/><path d='M" . ($w * .36) . " {$h}V" . ($h * .66) . 'Q' . ($w * .5) . ' ' . ($h * .45) . ' ' . ($w * .64) . ' ' . ($h * .66) . "V{$h}Z' fill='#6b3a1c'/></g>";
    $dome = function (int $x, int $y, int $r) { $o = "<g transform='translate($x $y)'><rect x='" . (-$r * .8) . "' y='0' width='" . ($r * 1.6) . "' height='" . ($r * .9) . "' fill='#d9963f'/><path d='M" . -$r . ' 0C' . (-$r * 1.18) . ' ' . (-$r * .8) . ' ' . (-$r * .3) . ' ' . (-$r * 1.05) . ' 0 ' . (-$r * 1.5) . 'C' . ($r * .3) . ' ' . (-$r * 1.05) . ' ' . ($r * 1.18) . ' ' . (-$r * .8) . " $r 0Z' fill='#12b5c4'/>";
        foreach ([-.6, -.3, 0, .3, .6] as $k) $o .= "<path d='M" . ($k * $r) . ' 0Q' . ($k * $r * 1.25) . ' ' . (-$r * .8) . ' 0 ' . (-$r * 1.42) . "' stroke='#0a8fa3' stroke-width='2.500' fill='none'/>"; return $o . '</g>'; };
    $min = fn(int $x, int $h) => "<g transform='translate($x " . (330 - $h) . ")'><path d='M0 0H22L25 {$h}H-3Z' fill='#e2a04a'/><path d='M-4 0H26V-12H-4Z' fill='#12b5c4'/><g fill='#1a7fb0'>" . implode('', array_map(fn($k) => "<path d='M0 " . (14 + $k * 26) . "H22V" . (22 + $k * 26) . "H0Z'/>", range(0, (int) ($h / 26) - 1))) . '</g></g>';
    return $dome(155, 215, 34) . $dome(470, 215, 34) . "<rect x='60' y='240' width='520' height='90' fill='#dd9a45'/>" . $portal(98, 92, 120) . $portal(430, 92, 120) . $dome(310, 175, 50) . $portal(238, 146, 176) . $min(44, 176) . $min(202, 200) . $min(396, 200) . $min(560, 176);
}

function demo_art(string $k, array $d): string {
    switch ($k) {
        case 'burger': $o = ''; foreach ([6 => [0, 0], 5 => [-4.4, 1], 4 => [-6.8, 2], 3 => [-8.2, 3], 2 => [-10.2, 4], 1 => [-11.4, 5]] as $n => [$y, $e]) $o .= demo_img("b$n", 750, 585, "style=\"--y:{$y}em;--e:" . ($e * -4.6 + 9) . "em;--i:$e\""); return $o;
        case 'auto': return '<u></u><u></u><u></u><u></u>' . demo_img('disc', 750, 750, 'class="ds"') . '<b class="roll">' . demo_img('wheel', 750, 750) . '</b>';
        case 'uy': return '<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMax slice"><circle class="sun" cx="470" cy="120" r="44" fill="#ffe08a"/><g class="far">' . "<path d='M0 400V300H50V250H90V310H150V270H200V320H290V240H340V300H420V260H470V310H560V250H610V290H640V400Z' fill='#0003'/>" . '</g><g class="near">' . towers() . '</g></svg><i class="night"></i>';
        case 'tour': return '<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMax slice"><circle class="p1" cx="420" cy="150" r="70" fill="#fff1b8"/><path class="p1" d="M-40 400V230L60 150 120 205 210 110 300 215 380 140 470 220 560 130 690 240V400Z" fill="#ff7d5c"/><path class="p2" d="M-40 400V270L40 215 130 275 240 200 350 275 450 210 560 280 690 220V400Z" fill="#d9466a"/><g class="p3" transform="translate(20 20)">' . registan() . '</g><path class="p4" d="M-60 400V352Q80 328 200 350T460 346T700 352V400Z" fill="#7a1f4a"/><g class="p4" fill="#3d1034"><path d="M30 400Q18 330 34 262 50 330 40 400ZM74 400Q64 350 76 300 88 350 82 400ZM590 400Q578 330 594 268 610 330 600 400ZM556 400Q548 350 558 310 568 350 564 400Z"/></g></svg>';
        case 'sport': $w = h($d[6]); $o = ''; for ($r = 0; $r < 4; $r++) $o .= '<span>' . str_repeat("$w ", 8) . '</span>'; return $o . '<b>' . demo_img('dumb', 677, 573) . '</b>';
        case 'tish': return '<i></i><i></i><i></i><i></i><b>' . demo_img('tooth', 341, 469, 'class="yl"') . demo_img('tooth', 341, 469, 'class="wt"') . '</b><svg class="st" viewBox="0 0 24 24"><path d="M12 0 14.500 9.500 24 12 14.500 14.500 12 24 9.500 14.500 0 12 9.500 9.500Z"/></svg><svg class="st" viewBox="0 0 24 24"><path d="M12 0 14.500 9.500 24 12 14.500 14.500 12 24 9.500 14.500 0 12 9.500 9.500Z"/></svg>';
        case 'kurs': $o = ''; foreach ([1, 2, 3, 4] as $n) $o .= '<b style="--i:' . $n . '">' . demo_img("l$n", 250, 224) . '</b>'; return $o;
        case 'nafis': return demo_img('care', 1200, 920) . '<i></i>';
        case 'qahva': return demo_img('coffee', 1200, 920) . '<svg class="sm1" viewBox="0 0 100 200"><path d="M50 200Q10 150 50 110T50 0"/><path d="M74 200Q40 160 74 120T70 20"/></svg>';
        default: return glass() . citrus('c1') . citrus('c2') . citrus('c3') . citrus('c4');
    }
}

function demo(string $k, array $d): string {
    $o = "<div class=\"dm dm--$k\"><div class=\"dm__a\">" . demo_art($k, $d) . '</div><p class="dm__n a"><b>' . h($d[1]) . '</b>';
    foreach ($d[2] as $x) $o .= '<span>' . h($x) . '</span>';
    $o .= '<i></i></p><div class="dm__x"><div class="dm__h">';
    foreach ($d[3] as $i => $x) $o .= '<span><em style="--i:' . $i . '">' . h($x) . '</em></span>';
    $o .= '</div><p class="a" style="--i:5">' . h($d[4]) . '</p><b class="dm__b pop" style="--i:7">' . h($d[5]) . '</b></div>';
    if ($k === 'burger') $o .= '<p class="dm__k pop" style="--i:11">' . h($d[6]) . '</p>';
    return $o . '</div>';
}
