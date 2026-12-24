<?php
declare(strict_types=1);

function h(?string $s): string { return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** Asset URL with ?v=mtime: /assets/ is cached for a year on the server. */
function asset(string $f): string { return '/assets/' . $f . '?v=' . filemtime(__DIR__ . '/../assets/' . $f); }
