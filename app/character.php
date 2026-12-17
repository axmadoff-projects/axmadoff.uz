<?php
/** Axmadoff character: flat-3D illustration drawn after the owner's photo (dark hair, navy suit, white shirt). Inline SVG so CSS can animate it. */
function ax_character(string $cls = 'char'): string {
    return <<<SVG
<svg class="$cls" viewBox="0 0 400 460" role="img" aria-label="Axmadoff">
  <defs>
    <linearGradient id="axSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cfae"/><stop offset="1" stop-color="#e8b08b"/></linearGradient>
    <linearGradient id="axSkinS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9976f"/><stop offset="1" stop-color="#e5a985"/></linearGradient>
    <linearGradient id="axHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#17100d"/></linearGradient>
    <linearGradient id="axSuit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3a78"/><stop offset=".55" stop-color="#1b2550"/><stop offset="1" stop-color="#121a3a"/></linearGradient>
    <linearGradient id="axLapel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34458c"/><stop offset="1" stop-color="#1d2858"/></linearGradient>
    <linearGradient id="axRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7167f2" stop-opacity=".0"/><stop offset="1" stop-color="#00c9d6" stop-opacity=".55"/></linearGradient>
  </defs>
  <g class="char__body">
    <!-- suit -->
    <path d="M38 460c4-62 26-104 74-122 22-8 48-14 62-20h52c14 6 40 12 62 20 48 18 70 60 74 122z" fill="url(#axSuit)"/>
    <path d="M362 460c-4-62-26-104-74-122-10-4-20-7-30-10l40 132z" fill="url(#axRim)"/>
    <!-- shirt -->
    <path d="M168 318h64l-6 30-26 112-26-112z" fill="#f4f7fc"/>
    <path d="M200 372l-9 88h18z" fill="#dfe6f2"/>
    <!-- collar -->
    <path d="M170 312l30 34-20 24-22-40z" fill="#fff"/>
    <path d="M230 312l-30 34 20 24 22-40z" fill="#eef2f9"/>
    <!-- lapels -->
    <path d="M160 322l20 50-16 8 36 80H112c10-48 26-104 48-138z" fill="url(#axLapel)"/>
    <path d="M240 322l-20 50 16 8-36 80h88c-10-48-26-104-48-138z" fill="url(#axLapel)"/>
    <path d="M150 330l-10 30 14 4" fill="none" stroke="#0f1633" stroke-opacity=".35" stroke-width="2"/>
    <rect x="262" y="392" width="30" height="5" rx="2.5" fill="#0f1633" opacity=".35"/>
    <!-- neck -->
    <path d="M166 262h68v46c0 14-16 26-34 26s-34-12-34-26z" fill="url(#axSkinS)"/>
  </g>
  <g class="char__holo">
    <rect x="96" y="362" width="208" height="98" rx="16" fill="#ffffff" fill-opacity=".16" stroke="#ffffff" stroke-opacity=".55"/>
    <rect x="112" y="378" width="40" height="8" rx="4" fill="#00e2ee"/>
    <rect x="158" y="378" width="70" height="8" rx="4" fill="#ffffff" fill-opacity=".7"/>
    <rect class="char__code" x="124" y="396" width="96" height="8" rx="4" fill="#ffffff" fill-opacity=".5"/>
    <rect class="char__code" x="124" y="414" width="130" height="8" rx="4" fill="#b9b4ff" fill-opacity=".9"/>
    <rect class="char__code" x="112" y="432" width="60" height="8" rx="4" fill="#ffffff" fill-opacity=".5"/>
    <rect x="232" y="378" width="56" height="44" rx="10" fill="#7167f2" fill-opacity=".55"/>
    <path d="M244 408l10-10 8 6 14-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g class="char__head">
    <!-- ears -->
    <ellipse cx="116" cy="196" rx="15" ry="24" fill="url(#axSkinS)"/>
    <ellipse cx="284" cy="196" rx="15" ry="24" fill="url(#axSkinS)"/>
    <!-- face: round, full cheeks -->
    <path d="M200 92c-50 0-86 36-86 92 0 30 6 54 18 72 16 24 40 40 68 40s52-16 68-40c12-18 18-42 18-72 0-56-36-92-86-92z" fill="url(#axSkin)"/>
    <path d="M132 256c16 24 40 40 68 40s52-16 68-40c-14 12-38 22-68 22s-54-10-68-22z" fill="#d9976f" opacity=".35"/>
    <!-- hair: short sides, textured top swept up and to the side -->
    <path d="M116 192c-4-26-2-52 8-74 16-34 50-52 92-52 30 0 54 8 70 26 14 16 20 40 18 66l-4 34c-4-20-10-34-18-44-6-8-14-12-24-14-26 8-62 8-92-2-16 4-28 12-36 24-6 10-10 22-14 36z" fill="url(#axHair)"/>
    <path d="M150 84c26-22 70-26 104-8 14 8 24 20 28 34-16-18-40-28-68-28-24 0-46 6-64 2z" fill="#5a4234" opacity=".55"/>
    <path d="M168 76c20-6 44-6 66 2" stroke="#6b4f3e" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>
    <path d="M136 140c18-22 44-32 74-30-26 6-44 16-58 34z" fill="#17100d"/>
    <!-- face shading and light stubble -->
    <path d="M268 150c10 20 14 44 10 72-4 20-12 36-24 50 20-30 26-74 14-122z" fill="#d9976f" opacity=".28"/>
    <path d="M150 250c14 26 32 38 50 38s36-12 50-38c-6 26-26 46-50 46s-44-20-50-46z" fill="#7a5a4a" opacity=".12"/>
    <!-- brows -->
    <path d="M144 170c12-9 30-11 44-6" stroke="#22160f" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M256 170c-12-9-30-11-44-6" stroke="#22160f" stroke-width="8" stroke-linecap="round" fill="none"/>
    <!-- eyes -->
    <g class="char__eyes">
      <ellipse cx="166" cy="194" rx="15" ry="9" fill="#fff"/>
      <ellipse cx="234" cy="194" rx="15" ry="9" fill="#fff"/>
      <circle class="char__pupil" cx="168" cy="194" r="7.5" fill="#2a1a12"/>
      <circle class="char__pupil" cx="236" cy="194" r="7.5" fill="#2a1a12"/>
      <circle cx="171" cy="191" r="2.4" fill="#fff"/>
      <circle cx="239" cy="191" r="2.4" fill="#fff"/>
      <path class="char__lid" d="M150 190c8-8 24-9 32 0v-8h-32z" fill="url(#axSkin)"/>
      <path class="char__lid" d="M218 190c8-8 24-9 32 0v-8h-32z" fill="url(#axSkin)"/>
    </g>
    <!-- nose -->
    <path d="M200 200c-2 16-8 30-12 36 6 4 18 4 24 0" fill="none" stroke="#c98763" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- confident half smile -->
    <path d="M176 256c14 8 34 8 50-4" fill="none" stroke="#9d5a45" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="146" cy="238" rx="14" ry="8" fill="#f08f7e" opacity=".22"/>
    <ellipse cx="254" cy="238" rx="14" ry="8" fill="#f08f7e" opacity=".22"/>
  </g>
</svg>
SVG;
}
