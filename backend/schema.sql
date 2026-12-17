-- Base de datos del panel de administración de Legislación Municipal.
-- Ejecutar una sola vez para crear las tablas. Sistemas puede importarlo con:
--   mysql -u USUARIO -p NOMBRE_BASE < schema.sql
-- (o desde phpMyAdmin: pestaña "Importar").
--
-- Usa utf8mb4 para soportar acentos, ñ y cualquier carácter del texto de las normas.

SET NAMES utf8mb4;

-- Usuarios que pueden entrar al panel.
CREATE TABLE IF NOT EXISTS usuarios (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario       VARCHAR(60)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,          -- generado con password_hash() de PHP; nunca la clave en texto
  nombre        VARCHAR(120) NOT NULL DEFAULT '',
  rol           ENUM('admin','editor') NOT NULL DEFAULT 'editor',
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  creado        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ultimo_acceso DATETIME     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuario (usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normas (ordenanzas, decretos, etc.). Los campos que en el sitio son listas u objetos
-- (considerando, articulos, por, publicacion) se guardan como JSON.
CREATE TABLE IF NOT EXISTS normas (
  id           VARCHAR(120) NOT NULL,            -- slug, ej. "ordenanza-1005-2008"
  tipo         VARCHAR(30)  NOT NULL,            -- ordenanza, decreto, resolucion, disposicion, ley, decreto-ley
  numero       VARCHAR(30)  NOT NULL DEFAULT '', -- ej. "1005/08"
  anio         SMALLINT     NULL,
  titulo       VARCHAR(500) NOT NULL DEFAULT '',
  fecha        DATE         NULL,                -- fecha de sanción
  estado       VARCHAR(20)  NOT NULL DEFAULT 'sin-verificar',
  tema         VARCHAR(60)  NOT NULL DEFAULT '',
  resumen      TEXT         NULL,
  visto        TEXT         NULL,
  considerando JSON         NULL,                -- ["párrafo", ...]
  articulos    JSON         NULL,                -- ["texto art. 1°", ...]
  expediente   VARCHAR(120) NOT NULL DEFAULT '',
  origen       VARCHAR(200) NOT NULL DEFAULT '',
  publicacion  JSON         NULL,                -- {"boletin":"112","fecha":"2008-06-02"}
  por          JSON         NULL,                -- ids de normas que la modifican/derogan
  nota         TEXT         NULL,
  creado       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tipo (tipo),
  KEY idx_anio (anio),
  KEY idx_tema (tema),
  KEY idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Registro de intentos de login fallidos, para frenar ataques de fuerza bruta por IP.
CREATE TABLE IF NOT EXISTS login_intentos (
  id     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip     VARCHAR(45)  NOT NULL,
  cuando DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ip_cuando (ip, cuando)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Volúmenes del Digesto Municipal (la obra encuadernada por tomos).
CREATE TABLE IF NOT EXISTS digesto_volumenes (
  vol         VARCHAR(10)  NOT NULL,            -- "1", "8a", "12b"...
  orden       INT          NOT NULL DEFAULT 0,  -- para ordenarlos (vol no siempre es numérico)
  nombre      VARCHAR(200) NOT NULL DEFAULT '',
  actualizado DATE         NULL,                -- última actualización
  tapa        VARCHAR(300) NOT NULL DEFAULT '', -- imagen de tapa
  pdf         VARCHAR(400) NOT NULL DEFAULT '', -- PDF del volumen completo
  descripcion TEXT         NULL,
  contenido   JSON         NULL,                -- ["Ord. 1005/08 ...", ...] índice del volumen
  creado      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modificado  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (vol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Boletines Oficiales, suplementos y digestos (cada publicación periódica).
CREATE TABLE IF NOT EXISTS boletines_oficiales (
  id         VARCHAR(20)  NOT NULL,             -- identificador interno
  tipo       VARCHAR(20)  NOT NULL DEFAULT 'Boletín', -- Boletín, Suplemento, Digesto
  numero     VARCHAR(20)  NOT NULL DEFAULT '',
  periodo    VARCHAR(40)  NOT NULL DEFAULT '',  -- "Noviembre 3", "Volumen 10"...
  anio       SMALLINT     NULL,
  sin_pdf    TINYINT(1)   NOT NULL DEFAULT 0,   -- 1 = no tiene PDF publicado
  creado     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modificado DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_anio (anio),
  KEY idx_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
