<?php
// POST /api/login.php  { "usuario": "...", "clave": "..." }
// Inicia sesión. Devuelve los datos del usuario y el token CSRF para los pedidos que cambian datos.

require __DIR__ . '/../comun.php';

exigirMetodo('POST');

$datos  = cuerpo();
$usuario = trim((string) ($datos['usuario'] ?? ''));
$clave   = (string) ($datos['clave'] ?? '');
$ip      = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

if ($usuario === '' || $clave === '') {
    error('Completá usuario y contraseña.');
}

// --- Freno de fuerza bruta: cuántos intentos fallidos hubo desde esta IP en la ventana de tiempo ---
$ventana = (int) ($CONFIG['login_ventana_min'] ?? 15);
$maximo  = (int) ($CONFIG['login_max_intentos'] ?? 8);

$stmt = db()->prepare(
    'SELECT COUNT(*) FROM login_intentos WHERE ip = ? AND cuando > (NOW() - INTERVAL ? MINUTE)'
);
$stmt->execute([$ip, $ventana]);
if ((int) $stmt->fetchColumn() >= $maximo) {
    error("Demasiados intentos fallidos. Esperá $ventana minutos y probá de nuevo.", 429);
}

// --- Verificación del usuario y la contraseña ---
$stmt = db()->prepare('SELECT id, usuario, password_hash, nombre, rol, activo FROM usuarios WHERE usuario = ?');
$stmt->execute([$usuario]);
$fila = $stmt->fetch();

$ok = $fila && (int) $fila['activo'] === 1 && password_verify($clave, $fila['password_hash']);

if (!$ok) {
    // Registrar el intento fallido (mismo mensaje para usuario inexistente o clave incorrecta: no da pistas).
    db()->prepare('INSERT INTO login_intentos (ip) VALUES (?)')->execute([$ip]);
    error('Usuario o contraseña incorrectos.', 401);
}

// --- Login correcto ---
// Limpiar intentos de esta IP y renovar el id de sesión (evita el "robo de sesión fijada").
db()->prepare('DELETE FROM login_intentos WHERE ip = ?')->execute([$ip]);
session_regenerate_id(true);

$_SESSION['usuario'] = [
    'id'      => (int) $fila['id'],
    'usuario' => $fila['usuario'],
    'nombre'  => $fila['nombre'],
    'rol'     => $fila['rol'],
];

db()->prepare('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?')->execute([(int) $fila['id']]);

responder([
    'usuario' => $_SESSION['usuario'],
    'csrf'    => tokenCsrf(),
]);
