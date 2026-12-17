<?php
/*
 * API de normas.
 *   GET    /api/normas.php            -> lista (filtros opcionales: q, tipo, tema, anio, estado)
 *   GET    /api/normas.php?id=SLUG    -> una norma
 *   POST   /api/normas.php            -> crear   (requiere login + CSRF)
 *   PUT    /api/normas.php?id=SLUG    -> editar  (requiere login + CSRF)
 *   DELETE /api/normas.php?id=SLUG    -> borrar  (requiere login + CSRF, solo rol admin)
 */

require __DIR__ . '/../comun.php';

const TIPOS   = ['ordenanza', 'decreto', 'resolucion', 'disposicion', 'ley', 'decreto-ley'];
const ESTADOS = ['vigente', 'modificada', 'derogada', 'historica', 'sin-verificar'];

// Columnas que se guardan como JSON.
const COLS_JSON = ['considerando', 'articulos', 'publicacion', 'por'];

$metodo = exigirMetodo('GET', 'POST', 'PUT', 'DELETE');
$id     = isset($_GET['id']) ? trim((string) $_GET['id']) : '';

// Convierte una fila de la base (con columnas JSON como texto) al objeto que espera el panel.
function salida(array $fila): array
{
    foreach (COLS_JSON as $c) {
        $fila[$c] = $fila[$c] !== null && $fila[$c] !== '' ? json_decode($fila[$c], true) : null;
    }
    $fila['anio'] = $fila['anio'] !== null ? (int) $fila['anio'] : null;
    return $fila;
}

if ($metodo === 'GET') {
    if ($id !== '') {
        $stmt = db()->prepare('SELECT * FROM normas WHERE id = ?');
        $stmt->execute([$id]);
        $fila = $stmt->fetch();
        if (!$fila) {
            error('No se encontró la norma.', 404);
        }
        responder(salida($fila));
    }

    // Lista con filtros opcionales.
    $where  = [];
    $params = [];
    if (($q = trim((string) ($_GET['q'] ?? ''))) !== '') {
        $where[] = '(titulo LIKE ? OR numero LIKE ? OR resumen LIKE ? OR id LIKE ?)';
        $like = '%' . $q . '%';
        array_push($params, $like, $like, $like, $like);
    }
    foreach (['tipo' => TIPOS, 'estado' => ESTADOS] as $campo => $validos) {
        if (($v = trim((string) ($_GET[$campo] ?? ''))) !== '' && in_array($v, $validos, true)) {
            $where[] = "$campo = ?";
            $params[] = $v;
        }
    }
    if (($tema = trim((string) ($_GET['tema'] ?? ''))) !== '') {
        $where[] = 'tema = ?';
        $params[] = $tema;
    }
    if (($anio = trim((string) ($_GET['anio'] ?? ''))) !== '' && ctype_digit($anio)) {
        $where[] = 'anio = ?';
        $params[] = (int) $anio;
    }
    $sql = 'SELECT id, tipo, numero, anio, titulo, fecha, estado, tema, actualizado FROM normas';
    if ($where) {
        $sql .= ' WHERE ' . implode(' AND ', $where);
    }
    $sql .= ' ORDER BY (fecha IS NULL), fecha DESC, anio DESC, numero DESC LIMIT 1000';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $filas = array_map(fn($f) => ['anio' => $f['anio'] !== null ? (int) $f['anio'] : null] + $f, $stmt->fetchAll());
    responder(['normas' => $filas, 'total' => count($filas)]);
}

// --- A partir de acá, todo cambia datos: exige login y token CSRF ---
$usuario = exigirLogin();
exigirCsrf();

// Toma y valida los campos del cuerpo. Devuelve [columna => valor] listo para la base.
function camposDesdeCuerpo(array $d, bool $creando): array
{
    $tipo = trim((string) ($d['tipo'] ?? ''));
    if (!in_array($tipo, TIPOS, true)) {
        error('Tipo de norma inválido.');
    }
    $estado = trim((string) ($d['estado'] ?? 'sin-verificar'));
    if (!in_array($estado, ESTADOS, true)) {
        error('Estado inválido.');
    }
    if (trim((string) ($d['titulo'] ?? '')) === '') {
        error('El título es obligatorio.');
    }

    $fecha = trim((string) ($d['fecha'] ?? ''));
    if ($fecha !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
        error('La fecha debe tener el formato AAAA-MM-DD.');
    }

    $anio = $d['anio'] ?? null;
    $anio = ($anio === null || $anio === '') ? null : (int) $anio;

    // Normaliza una columna JSON: si viene null/''/[] se guarda NULL; si no, como texto JSON.
    $json = function ($v) {
        if ($v === null || $v === '' || (is_array($v) && count($v) === 0)) {
            return null;
        }
        return json_encode($v, JSON_UNESCAPED_UNICODE);
    };

    return [
        'tipo'         => $tipo,
        'numero'       => trim((string) ($d['numero'] ?? '')),
        'anio'         => $anio,
        'titulo'       => trim((string) ($d['titulo'] ?? '')),
        'fecha'        => $fecha !== '' ? $fecha : null,
        'estado'       => $estado,
        'tema'         => trim((string) ($d['tema'] ?? '')),
        'resumen'      => ($d['resumen'] ?? '') !== '' ? (string) $d['resumen'] : null,
        'visto'        => ($d['visto'] ?? '') !== '' ? (string) $d['visto'] : null,
        'considerando' => $json($d['considerando'] ?? null),
        'articulos'    => $json($d['articulos'] ?? null),
        'expediente'   => trim((string) ($d['expediente'] ?? '')),
        'origen'       => trim((string) ($d['origen'] ?? '')),
        'publicacion'  => $json($d['publicacion'] ?? null),
        'por'          => $json($d['por'] ?? null),
        'nota'         => ($d['nota'] ?? '') !== '' ? (string) $d['nota'] : null,
    ];
}

if ($metodo === 'POST') {
    $d = cuerpo();
    $slug = trim((string) ($d['id'] ?? ''));
    if (!preg_match('/^[a-z0-9-]+$/', $slug)) {
        error('El identificador (id) solo puede tener minúsculas, números y guiones. Ej: ordenanza-1005-2008.');
    }
    $existe = db()->prepare('SELECT 1 FROM normas WHERE id = ?');
    $existe->execute([$slug]);
    if ($existe->fetch()) {
        error('Ya existe una norma con ese identificador.', 409);
    }

    $campos = camposDesdeCuerpo($d, true);
    $campos = ['id' => $slug] + $campos;
    $cols   = array_keys($campos);
    $sql = 'INSERT INTO normas (' . implode(',', $cols) . ') VALUES (' .
        implode(',', array_fill(0, count($cols), '?')) . ')';
    db()->prepare($sql)->execute(array_values($campos));

    $stmt = db()->prepare('SELECT * FROM normas WHERE id = ?');
    $stmt->execute([$slug]);
    responder(salida($stmt->fetch()), 201);
}

if ($metodo === 'PUT') {
    if ($id === '') {
        error('Falta el id de la norma a editar.');
    }
    $existe = db()->prepare('SELECT 1 FROM normas WHERE id = ?');
    $existe->execute([$id]);
    if (!$existe->fetch()) {
        error('No se encontró la norma.', 404);
    }

    $campos = camposDesdeCuerpo(cuerpo(), false);
    $sets   = implode(', ', array_map(fn($c) => "$c = ?", array_keys($campos)));
    $sql    = "UPDATE normas SET $sets WHERE id = ?";
    db()->prepare($sql)->execute([...array_values($campos), $id]);

    $stmt = db()->prepare('SELECT * FROM normas WHERE id = ?');
    $stmt->execute([$id]);
    responder(salida($stmt->fetch()));
}

if ($metodo === 'DELETE') {
    if (($usuario['rol'] ?? '') !== 'admin') {
        error('Solo un administrador puede borrar normas.', 403);
    }
    if ($id === '') {
        error('Falta el id de la norma a borrar.');
    }
    $stmt = db()->prepare('DELETE FROM normas WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) {
        error('No se encontró la norma.', 404);
    }
    responder(['ok' => true]);
}
