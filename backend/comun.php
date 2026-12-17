<?php
/*
 * Arranque común de la API: carga la configuración, conecta a la base, inicia la sesión segura
 * y define las funciones que usan todos los endpoints (respuestas JSON, CORS, login y CSRF).
 * Cada archivo de api/ empieza con: require __DIR__ . '/../comun.php';
 */

declare(strict_types=1);

// --- Configuración ---
$rutaConfig = __DIR__ . '/config.php';
if (!is_file($rutaConfig)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Falta backend/config.php. Copiá config.example.php y completalo.']);
    exit;
}
$CONFIG = require $rutaConfig;

// --- CORS: solo los dominios de la lista pueden llamar a la API desde el navegador ---
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen !== '' && in_array($origen, $CONFIG['origenes_permitidos'], true)) {
    header('Access-Control-Allow-Origin: ' . $origen);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
}
// El navegador manda una consulta "OPTIONS" antes del pedido real: se responde vacía.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// --- Sesión con cookie segura ---
session_set_cookie_params([
    'lifetime' => 0,            // dura hasta cerrar el navegador
    'path'     => '/',
    'httponly' => true,         // el JavaScript de la página no puede leer la cookie (frena robo de sesión)
    'secure'   => (bool) ($CONFIG['cookie_segura'] ?? true),
    'samesite' => 'Lax',
]);
session_name('LEGIS_ADMIN');
session_start();

// --- Base de datos (PDO) ---
function db(): PDO
{
    global $CONFIG;
    static $pdo = null;
    if ($pdo === null) {
        $dsn = "mysql:host={$CONFIG['db_host']};dbname={$CONFIG['db_name']};charset=utf8mb4";
        try {
            $pdo = new PDO($dsn, $CONFIG['db_user'], $CONFIG['db_pass'], [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            responder(['error' => 'No se pudo conectar a la base de datos.'], 500);
        }
    }
    return $pdo;
}

// --- Respuestas ---
function responder($datos, int $codigo = 200): void
{
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function error(string $mensaje, int $codigo = 400): void
{
    responder(['error' => $mensaje], $codigo);
}

// Lee el cuerpo del pedido como JSON y lo devuelve como array.
function cuerpo(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) {
        return [];
    }
    $datos = json_decode($raw, true);
    if (!is_array($datos)) {
        error('El cuerpo del pedido no es JSON válido.');
    }
    return $datos;
}

// --- Sesión / usuario ---
function usuarioActual(): ?array
{
    return $_SESSION['usuario'] ?? null;
}

// Corta la ejecución si no hay sesión iniciada.
function exigirLogin(): array
{
    $u = usuarioActual();
    if ($u === null) {
        error('No hay sesión iniciada.', 401);
    }
    return $u;
}

// --- CSRF: en cada pedido que cambia datos (POST/PUT/DELETE) el panel manda el token en el encabezado
//     X-CSRF-Token; tiene que coincidir con el guardado en la sesión. Frena pedidos falsos desde otros sitios. ---
function tokenCsrf(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function exigirCsrf(): void
{
    $enviado = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $guardado = $_SESSION['csrf'] ?? '';
    if ($guardado === '' || !hash_equals($guardado, $enviado)) {
        error('Token de seguridad inválido. Volvé a iniciar sesión.', 419);
    }
}

// Acepta solo estos métodos HTTP en el endpoint.
function exigirMetodo(string ...$metodos): string
{
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $metodos, true)) {
        error('Método no permitido.', 405);
    }
    return $m;
}
