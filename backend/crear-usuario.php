<?php
/*
 * Crea (o actualiza la contraseña de) un usuario del panel.
 * Se ejecuta UNA vez desde la línea de comandos del servidor, no desde el navegador:
 *
 *     php crear-usuario.php
 *
 * Pide usuario y contraseña y guarda la contraseña cifrada. Para un usuario que pueda
 * borrar normas, respondé "admin" cuando pregunte el rol.
 *
 * Requiere que config.php ya esté configurado y que la base tenga las tablas (schema.sql).
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Este script solo se ejecuta desde la línea de comandos.\n");
}

$CONFIG = require __DIR__ . '/config.php';
$dsn = "mysql:host={$CONFIG['db_host']};dbname={$CONFIG['db_name']};charset=utf8mb4";
$pdo = new PDO($dsn, $CONFIG['db_user'], $CONFIG['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

function preguntar(string $texto): string
{
    echo $texto;
    return trim((string) fgets(STDIN));
}

// Lee la contraseña sin mostrarla en pantalla (en sistemas que lo permiten).
function preguntarClave(string $texto): string
{
    echo $texto;
    if (DIRECTORY_SEPARATOR !== '\\' && @shell_exec('which stty')) {
        shell_exec('stty -echo');
        $clave = trim((string) fgets(STDIN));
        shell_exec('stty echo');
        echo "\n";
        return $clave;
    }
    // Windows u otros: se lee normal (puede verse al tipear).
    return trim((string) fgets(STDIN));
}

$usuario = preguntar('Usuario: ');
if ($usuario === '') {
    exit("El usuario no puede estar vacío.\n");
}

$clave  = preguntarClave('Contraseña: ');
$clave2 = preguntarClave('Repetir contraseña: ');
if ($clave !== $clave2) {
    exit("Las contraseñas no coinciden.\n");
}
if (strlen($clave) < 8) {
    exit("La contraseña debe tener al menos 8 caracteres.\n");
}

$nombre = preguntar('Nombre a mostrar (opcional): ');
$rol    = strtolower(preguntar('Rol [admin/editor] (admin): ')) === 'editor' ? 'editor' : 'admin';

$hash = password_hash($clave, PASSWORD_DEFAULT);

// Si el usuario ya existe, actualiza su contraseña; si no, lo crea.
$stmt = $pdo->prepare(
    'INSERT INTO usuarios (usuario, password_hash, nombre, rol, activo)
     VALUES (:u, :h, :n, :r, 1)
     ON DUPLICATE KEY UPDATE password_hash = :h2, nombre = :n2, rol = :r2, activo = 1'
);
$stmt->execute([
    ':u' => $usuario, ':h' => $hash, ':n' => $nombre, ':r' => $rol,
    ':h2' => $hash, ':n2' => $nombre, ':r2' => $rol,
]);

echo "Listo. Usuario '$usuario' (rol: $rol) guardado.\n";
