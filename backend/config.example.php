<?php
/*
 * Copiá este archivo como "config.php" (en la misma carpeta) y completá los datos reales.
 * config.php NO se sube al repositorio (está en .gitignore): contiene la clave de la base de datos.
 *
 * Sistemas te tiene que dar: nombre de la base, usuario y contraseña de MySQL/MariaDB.
 */

return [
    // --- Base de datos ---
    'db_host' => 'localhost',
    'db_name' => 'legislacion',
    'db_user' => 'CAMBIAR',
    'db_pass' => 'CAMBIAR',

    // --- Seguridad ---
    // Dominios desde los que el navegador puede llamar a la API (el sitio público).
    // Dejar solo los que correspondan. Sin "/" al final.
    'origenes_permitidos' => [
        'https://www2.malvinasargentinas.gob.ar',
        'https://www.malvinasargentinas.gob.ar',
    ],

    // true en producción (HTTPS). Hace que la cookie de sesión viaje solo por HTTPS.
    'cookie_segura' => true,

    // Intentos de login fallidos permitidos por IP antes de bloquear un rato, y los minutos que dura el bloqueo.
    'login_max_intentos' => 8,
    'login_ventana_min'  => 15,
];
