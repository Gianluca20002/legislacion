<?php
/*
 * API de boletines. El parámetro "clase" elige la tabla:
 *   clase=digesto -> volúmenes del Digesto (clave: vol)
 *   clase=oficial -> Boletines Oficiales   (clave: id)
 *
 *   GET    /api/boletines.php?clase=...            -> lista
 *   GET    /api/boletines.php?clase=...&id=CLAVE   -> uno
 *   POST   /api/boletines.php?clase=...            -> crear   (login + CSRF)
 *   PUT    /api/boletines.php?clase=...&id=CLAVE   -> editar  (login + CSRF)
 *   DELETE /api/boletines.php?clase=...&id=CLAVE   -> borrar  (login + CSRF, solo admin)
 */

require __DIR__ . '/../comun.php';

$metodo = exigirMetodo('GET', 'POST', 'PUT', 'DELETE');
$clase  = $_GET['clase'] ?? '';
$id     = isset($_GET['id']) ? trim((string) $_GET['id']) : '';

if (!in_array($clase, ['digesto', 'oficial'], true)) {
    error('Falta o es inválido el parámetro "clase" (digesto u oficial).');
}
$esDigesto = $clase === 'digesto';
$tabla     = $esDigesto ? 'digesto_volumenes' : 'boletines_oficiales';
$clave     = $esDigesto ? 'vol' : 'id';

// Convierte una fila de la base al objeto que espera el panel.
function salida(array $f, bool $esDigesto): array
{
    if ($esDigesto) {
        $f['contenido'] = $f['contenido'] ? json_decode($f['contenido'], true) : [];
        $f['orden'] = (int) $f['orden'];
    } else {
        $f['sin_pdf'] = (int) $f['sin_pdf'] === 1;
        $f['anio'] = $f['anio'] !== null ? (int) $f['anio'] : null;
    }
    return $f;
}

if ($metodo === 'GET') {
    if ($id !== '') {
        $stmt = db()->prepare("SELECT * FROM $tabla WHERE $clave = ?");
        $stmt->execute([$id]);
        $fila = $stmt->fetch();
        if (!$fila) {
            error('No se encontró el boletín.', 404);
        }
        responder(salida($fila, $esDigesto));
    }

    $q = trim((string) ($_GET['q'] ?? ''));
    if ($esDigesto) {
        $sql = 'SELECT * FROM digesto_volumenes';
        $params = [];
        if ($q !== '') {
            $sql .= ' WHERE nombre LIKE ? OR vol LIKE ? OR descripcion LIKE ?';
            $like = "%$q%";
            $params = [$like, $like, $like];
        }
        $sql .= ' ORDER BY orden, vol';
    } else {
        $sql = 'SELECT * FROM boletines_oficiales';
        $params = [];
        if ($q !== '') {
            $sql .= ' WHERE tipo LIKE ? OR numero LIKE ? OR periodo LIKE ? OR anio LIKE ?';
            $like = "%$q%";
            $params = [$like, $like, $like, $like];
        }
        $sql .= ' ORDER BY (anio IS NULL), anio DESC, CAST(id AS UNSIGNED) DESC';
    }
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $filas = array_map(fn($f) => salida($f, $esDigesto), $stmt->fetchAll());
    responder(['boletines' => $filas, 'total' => count($filas)]);
}

// --- Cambios: login + CSRF ---
$usuario = exigirLogin();
exigirCsrf();

// Toma y valida los campos del cuerpo según la clase.
function camposDigesto(array $d): array
{
    if (trim((string) ($d['nombre'] ?? '')) === '') {
        error('El nombre del volumen es obligatorio.');
    }
    $actualizado = trim((string) ($d['actualizado'] ?? ''));
    if ($actualizado !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $actualizado)) {
        error('La fecha debe tener el formato AAAA-MM-DD.');
    }
    $contenido = $d['contenido'] ?? null;
    return [
        'orden'       => (int) ($d['orden'] ?? 0),
        'nombre'      => trim((string) $d['nombre']),
        'actualizado' => $actualizado !== '' ? $actualizado : null,
        'tapa'        => trim((string) ($d['tapa'] ?? '')),
        'pdf'         => trim((string) ($d['pdf'] ?? '')),
        'descripcion' => ($d['descripcion'] ?? '') !== '' ? (string) $d['descripcion'] : null,
        'contenido'   => (is_array($contenido) && count($contenido)) ? json_encode($contenido, JSON_UNESCAPED_UNICODE) : null,
    ];
}

function camposOficial(array $d): array
{
    $tipo = trim((string) ($d['tipo'] ?? 'Boletín'));
    if (!in_array($tipo, ['Boletín', 'Suplemento', 'Digesto'], true)) {
        error('Tipo inválido (Boletín, Suplemento o Digesto).');
    }
    $anio = $d['anio'] ?? null;
    return [
        'tipo'    => $tipo,
        'numero'  => trim((string) ($d['numero'] ?? '')),
        'periodo' => trim((string) ($d['periodo'] ?? '')),
        'anio'    => ($anio === null || $anio === '') ? null : (int) $anio,
        'sin_pdf' => !empty($d['sin_pdf']) ? 1 : 0,
    ];
}

if ($metodo === 'POST') {
    $d = cuerpo();
    $nuevaClave = trim((string) ($d[$clave] ?? ''));
    if ($nuevaClave === '') {
        error($esDigesto ? 'Falta el número de volumen.' : 'Falta el identificador.');
    }
    $existe = db()->prepare("SELECT 1 FROM $tabla WHERE $clave = ?");
    $existe->execute([$nuevaClave]);
    if ($existe->fetch()) {
        error('Ya existe un boletín con esa clave.', 409);
    }
    $campos = $esDigesto ? camposDigesto($d) : camposOficial($d);
    $campos = [$clave => $nuevaClave] + $campos;
    $cols = array_keys($campos);
    $sql = "INSERT INTO $tabla (" . implode(',', $cols) . ') VALUES (' .
        implode(',', array_fill(0, count($cols), '?')) . ')';
    db()->prepare($sql)->execute(array_values($campos));

    $stmt = db()->prepare("SELECT * FROM $tabla WHERE $clave = ?");
    $stmt->execute([$nuevaClave]);
    responder(salida($stmt->fetch(), $esDigesto), 201);
}

if ($metodo === 'PUT') {
    if ($id === '') {
        error('Falta la clave del boletín a editar.');
    }
    $existe = db()->prepare("SELECT 1 FROM $tabla WHERE $clave = ?");
    $existe->execute([$id]);
    if (!$existe->fetch()) {
        error('No se encontró el boletín.', 404);
    }
    $campos = $esDigesto ? camposDigesto(cuerpo()) : camposOficial(cuerpo());
    $sets = implode(', ', array_map(fn($c) => "$c = ?", array_keys($campos)));
    db()->prepare("UPDATE $tabla SET $sets WHERE $clave = ?")->execute([...array_values($campos), $id]);

    $stmt = db()->prepare("SELECT * FROM $tabla WHERE $clave = ?");
    $stmt->execute([$id]);
    responder(salida($stmt->fetch(), $esDigesto));
}

if ($metodo === 'DELETE') {
    if (($usuario['rol'] ?? '') !== 'admin') {
        error('Solo un administrador puede borrar.', 403);
    }
    if ($id === '') {
        error('Falta la clave del boletín a borrar.');
    }
    $stmt = db()->prepare("DELETE FROM $tabla WHERE $clave = ?");
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) {
        error('No se encontró el boletín.', 404);
    }
    responder(['ok' => true]);
}
