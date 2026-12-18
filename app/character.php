<?php
/** Axmadoff character: an IT guy in a navy zip hoodie, drawn after the owner's photos (round face, short dark hair brushed up). Inline SVG so CSS can animate it. */
function ax_character(string $cls = 'char'): string {
    static $n = 0;
    $p = 'ax' . ++$n; // unique gradient ids when the character is drawn twice on a page
    return <<<SVG
<svg class="$cls" viewBox="0 0 400 460" role="img" aria-label="Axmadoff">
  <defs>
    <linearGradient id="{$p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c9a6"/><stop offset="1" stop-color="#e2a57f"/></linearGradient>
    <linearGradient id="{$p}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf8d68"/><stop offset="1" stop-color="#dda07b"/></linearGradient>
    <linearGradient id="{$p}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2a20"/><stop offset="1" stop-color="#140d0a"/></linearGradient>
    <linearGradient id="{$p}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c3d7a"/><stop offset=".6" stop-color="#1c2856"/><stop offset="1" stop-color="#131b3d"/></linearGradient>
    <linearGradient id="{$p}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243267"/><stop offset="1" stop-color="#18224a"/></linearGradient>
    <linearGradient id="{$p}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9eef7"/><stop offset="1" stop-color="#c5cfe0"/></linearGradient>
    <linearGradient id="{$p}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7167f2"/><stop offset="1" stop-color="#00c9d6"/></linearGradient>
  </defs>
  <g class="char__body">
    <!-- hoodie body -->
    <path d="M34 460c2-60 22-102 66-122 26-12 56-18 74-24h52c18 6 48 12 74 24 44 20 64 62 66 122z" fill="url(#{$p}c)"/>
    <!-- hood lying around the neck -->
    <path d="M128 318c8-22 36-36 72-36s64 14 72 36c4 14-2 28-14 34-16-14-36-20-58-20s-42 6-58 20c-12-6-18-20-14-34z" fill="url(#{$p}k)"/>
    <!-- shirt collar (light blue, like the photo) -->
    <path d="M172 312l28 30 28-30 6 22-34 28-34-28z" fill="#a9c3ec"/>
    <path d="M186 330l14 14 14-14v20l-14 12-14-12z" fill="#dbe7fb"/>
    <!-- zip and drawstrings -->
    <path d="M200 362v98" stroke="#0e1530" stroke-width="3"/>
    <rect x="195" y="372" width="10" height="16" rx="3" fill="#c9d2e4"/>
    <path class="char__str" d="M176 350c-4 26-2 50 2 70" stroke="#e8edf6" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path class="char__str" d="M224 350c4 26 2 50-2 70" stroke="#e8edf6" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="178" cy="422" r="3.5" fill="#e8edf6"/><circle cx="222" cy="422" r="3.5" fill="#e8edf6"/>
    <!-- pocket seam -->
    <path d="M112 430c30-8 58-10 76-8M288 430c-30-8-58-10-76-8" stroke="#0e1530" stroke-opacity=".35" stroke-width="2.5" fill="none"/>
    <!-- neck -->
    <path d="M170 262h60v42c0 14-14 24-30 24s-30-10-30-24z" fill="url(#{$p}d)"/>
  </g>
  <g class="char__head">
    <ellipse cx="114" cy="200" rx="15" ry="23" fill="url(#{$p}d)"/>
    <ellipse cx="286" cy="200" rx="15" ry="23" fill="url(#{$p}d)"/>
    <!-- round, full face -->
    <path d="M200 98c-52 0-88 34-88 92 0 34 8 58 22 76 16 22 40 36 66 36s50-14 66-36c14-18 22-42 22-76 0-58-36-92-88-92z" fill="url(#{$p}s)"/>
    <path d="M270 154c10 22 14 48 8 76-4 16-10 28-20 40 20-30 26-72 12-116z" fill="#cf8d68" opacity=".3"/>
    <path d="M140 262c16 22 38 34 60 34s44-12 60-34c-14 10-36 16-60 16s-46-6-60-16z" fill="#b97a5a" opacity=".25"/>
    <!-- short dark hair, faded sides, front brushed up and to the side -->
    <path d="M114 186c-4-30 0-60 16-82 18-26 46-38 76-38 34 0 60 12 74 34 12 18 16 44 12 76l-4 12c-2-20-8-36-16-46-18 4-36-2-48-12-14 10-40 16-70 14-16 6-28 18-34 34z" fill="url(#{$p}h)"/>
    <path d="M150 84c18-16 46-24 74-20 24 4 42 14 52 30-20-12-44-16-68-14-22 2-42 4-58 4z" fill="#5c4334" opacity=".6"/>
    <path d="M176 70c14-6 34-8 52-2M196 64c16-2 30 0 44 6" stroke="#6f5240" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/>
    <path d="M114 186c0-12 2-22 6-30l6 34zM286 186c0-12-2-22-6-30l-6 34z" fill="#3b2a20" opacity=".45"/>
    <!-- straight thick brows -->
    <path d="M146 172c12-6 28-7 40-3" stroke="#24170f" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M254 172c-12-6-28-7-40-3" stroke="#24170f" stroke-width="8" stroke-linecap="round" fill="none"/>
    <!-- calm, slightly narrow eyes -->
    <g class="char__eyes">
      <path d="M152 196c8-9 24-9 32 0-8 6-24 6-32 0z" fill="#fff"/>
      <path d="M216 196c8-9 24-9 32 0-8 6-24 6-32 0z" fill="#fff"/>
      <circle class="char__pupil" cx="169" cy="196" r="6.5" fill="#2a1a12"/>
      <circle class="char__pupil" cx="233" cy="196" r="6.5" fill="#2a1a12"/>
      <circle cx="171.5" cy="193.5" r="2" fill="#fff"/><circle cx="235.5" cy="193.5" r="2" fill="#fff"/>
      <path class="char__lid" d="M150 196c8-11 26-11 36 0v-10h-36z" fill="url(#{$p}s)"/>
      <path class="char__lid" d="M214 196c8-11 26-11 36 0v-10h-36z" fill="url(#{$p}s)"/>
      <path d="M152 196c8-9 24-9 32 0M216 196c8-9 24-9 32 0" stroke="#5b3b2c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M200 204c-2 14-6 24-10 30 6 4 16 4 22 0" fill="none" stroke="#c07d5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- small closed smile -->
    <path d="M182 258c10 5 26 5 38-2" fill="none" stroke="#92513d" stroke-width="4.5" stroke-linecap="round"/>
    <ellipse cx="148" cy="240" rx="14" ry="8" fill="#f08f7e" opacity=".18"/>
    <ellipse cx="252" cy="240" rx="14" ry="8" fill="#f08f7e" opacity=".18"/>
  </g>
  <!-- laptop held in front, lid facing the viewer -->
  <g class="char__laptop">
    <path d="M92 382h216l-8 78H100z" fill="url(#{$p}l)"/>
    <path d="M92 382h216" stroke="#fff" stroke-width="3"/>
    <circle cx="200" cy="420" r="17" fill="url(#{$p}g)" class="char__logo"/>
    <path d="M193 428l7-17 7 17M195.5 422h9" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>
</svg>
SVG;
}
