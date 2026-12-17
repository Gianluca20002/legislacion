<?php
// GET /api/sesion.php — ¿hay alguien con sesión iniciada? Lo usa el panel al cargar.
require __DIR__ . '/../comun.php';

exigirMetodo('GET');

$u = usuarioActual();
if ($u === null) {
    responder(['usuario' => null]);
}
responder(['usuario' => $u, 'csrf' => tokenCsrf()]);
