# Backend del panel de administración — Legislación Municipal

API en PHP + MySQL para administrar las normas desde el panel web (`/admin`). Login con usuario y
contraseña, contraseñas cifradas, sesión por cookie y protección contra CSRF y fuerza bruta.

Esta carpeta la instala y configura **el área de sistemas** en el servidor; no se sube con el método de
copiar archivos del sitio público.

## Requisitos

- PHP 7.4 o superior (probado en PHP 8.2) con las extensiones **pdo_mysql** y **json**.
- MySQL o MariaDB.

## Instalación (una sola vez)

1. **Subir** esta carpeta `backend/` al servidor, dentro de la carpeta del sitio
   (ej. `/apps/legislacion/backend/`).

2. **Crear la base de datos** e importar las tablas:

   ```
   mysql -u USUARIO -p NOMBRE_BASE < schema.sql
   ```
   (o desde phpMyAdmin: crear la base y usar la pestaña *Importar* con `schema.sql`).

   Luego cargar los datos iniciales (las normas y los boletines que ya tiene el sitio), que están en
   `datos/`. Importar **después** de `schema.sql` y con `--default-character-set=utf8mb4` para que los
   acentos entren bien:

   ```
   mysql -u USUARIO -p NOMBRE_BASE --default-character-set=utf8mb4 < datos/datos-normas.sql
   mysql -u USUARIO -p NOMBRE_BASE --default-character-set=utf8mb4 < datos/datos-boletines.sql
   ```
   Son 231 normas, 42 volúmenes del Digesto y 801 Boletines Oficiales. Se pueden volver a importar sin
   duplicar (actualizan lo que ya exista). En phpMyAdmin: pestaña *Importar*, un archivo por vez.

3. **Configurar** la conexión: copiar `config.example.php` como `config.php` y completar el nombre de la
   base, el usuario y la contraseña de MySQL. En `origenes_permitidos` dejar la dirección real del sitio.
   `config.php` **no** está en el repositorio (tiene la contraseña).

4. **Crear el primer usuario** administrador desde la línea de comandos del servidor:

   ```
   php crear-usuario.php
   ```
   Pide usuario, contraseña (mínimo 8 caracteres) y rol. Para el primero, elegir rol **admin**
   (puede borrar normas y, más adelante, crear otros usuarios).

5. **Probar**: entrar a `https://.../apps/legislacion/admin` e iniciar sesión.

## Configuración del servidor web

El contenido sensible ya está protegido para **Apache** por el `.htaccess` de esta carpeta.

Para **nginx** (el servidor actual de www2), agregar algo así dentro del `server { }` del sitio, ajustando
la ruta del socket de PHP-FPM a la del servidor:

```nginx
# Los .php del backend los procesa PHP-FPM
location ~ ^/apps/legislacion/backend/.*\.php$ {
    include fastcgi_params;
    fastcgi_pass unix:/run/php/php-fpm.sock;   # ajustar a la versión instalada
    fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
}

# Nunca servir por web la configuración, el esquema ni los scripts de consola
location ~ ^/apps/legislacion/backend/(config.*\.php|schema\.sql|crear-usuario\.php|README\.md)$ {
    deny all;
}
```

> La regla que manda "cualquier otra ruta a `index.html`" (la del sitio React) tiene que ir **después**
> de estas, para que no se trague los pedidos a `/backend/`.

## Seguridad — resumen

- Contraseñas cifradas con `password_hash()` (nunca en texto).
- Consultas con sentencias preparadas (PDO): sin inyección SQL.
- Cookie de sesión `HttpOnly` + `SameSite=Lax`, y `Secure` en HTTPS.
- Token anti-CSRF obligatorio en todo lo que cambia datos (crear, editar, borrar).
- Bloqueo temporal por IP tras varios intentos de login fallidos.
- CORS restringido a los dominios de `config.php`.

Igual conviene que sistemas revise la instalación antes de dejarlo público, por tratarse de un sitio del
Municipio.

## Endpoints

| Método | Ruta | Para qué | Requiere |
|--------|------|----------|----------|
| POST | `/api/login.php` | Iniciar sesión | — |
| POST | `/api/logout.php` | Cerrar sesión | sesión |
| GET | `/api/sesion.php` | ¿Hay sesión abierta? | — |
| GET | `/api/normas.php` | Listar (filtros: `q`, `tipo`, `tema`, `anio`, `estado`) | — |
| GET | `/api/normas.php?id=SLUG` | Ver una norma | — |
| POST | `/api/normas.php` | Crear | sesión + CSRF |
| PUT | `/api/normas.php?id=SLUG` | Editar | sesión + CSRF |
| DELETE | `/api/normas.php?id=SLUG` | Borrar | sesión + CSRF + rol admin |
| GET | `/api/boletines.php?clase=digesto\|oficial` | Listar (filtro: `q`) | — |
| GET | `/api/boletines.php?clase=...&id=CLAVE` | Ver uno | — |
| POST | `/api/boletines.php?clase=...` | Crear | sesión + CSRF |
| PUT | `/api/boletines.php?clase=...&id=CLAVE` | Editar | sesión + CSRF |
| DELETE | `/api/boletines.php?clase=...&id=CLAVE` | Borrar | sesión + CSRF + rol admin |

> `clase=digesto` administra los volúmenes del Digesto (clave: el número de volumen); `clase=oficial`
> administra los Boletines Oficiales (clave: su identificador).
