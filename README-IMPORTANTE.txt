FANS DEL PÁDEL — PAQUETE AMPLIADO

Incluye:
- Registro e inicio de sesión con correo y contraseña.
- Perfil público básico (nombre/apodo, ciudad y jugador/a favorito/a).
- Muro de publicaciones conectado a Firestore en tiempo real.
- Reacciones "Me gusta" y comentarios guardados en Firestore.
- Secciones de noticias, torneos y rankings, editables desde Administración.
- Panel de administración protegido por correo autorizado.
- Logo dorado original incorporado.
- Reglas de Firestore con permisos diferenciados.

PROYECTO:
fan-del-padel
Hosting actual (GitHub Pages): https://bedinifranciscoezequiel-cell.github.io/fans-del-padel/

ANTES DE PUBLICAR — PASO DE SEGURIDAD OBLIGATORIO:
La cuenta administradora quedó configurada con: bedinifranciscoezequiel@gmail.com.
El mismo correo ya está colocado en firebase-config.js y firestore.rules. No hace falta editar esos archivos.

IMPORTANTE SOBRE ADMIN:
El administrador es el usuario que ingresa con ese correo exacto. No compartas tu contraseña.
Sin completar el correo, el panel no se habilitará y las reglas no permitirán publicar noticias/torneos/rankings.

CÓMO ACTUALIZAR EN GITHUB DESDE EL TELÉFONO (Safari):
1) Descargá el ZIP y abrí la app Archivos del iPhone. Tocá el ZIP para descomprimirlo.
2) En Safari, entrá al repositorio GitHub bedinifranciscoezequiel-cell/fans-del-padel.
3) Tocá Code > Add file > Upload files (si no ves Add file, abrí el menú de tres puntos).
4) Seleccioná los archivos descomprimidos, no el ZIP. Subí index.html, app.js, firebase-config.js, firestore.rules, firebase.json, .firebaserc, README-IMPORTANTE.txt y el logo.
5) Bajá hasta Commit changes y confirmá. Si GitHub pregunta si querés reemplazar archivos existentes, confirmá.

CÓMO ACTUALIZAR EN GITHUB DESDE UNA COMPUTADORA:
1) Descomprimí este ZIP.
2) Entrá al repositorio GitHub bedinifranciscoezequiel-cell/fans-del-padel.
3) Tocá Add file > Upload files.
4) Arrastrá TODOS los archivos de esta carpeta a la raíz del repositorio (no subas la carpeta contenedora ni el ZIP).
5) Si GitHub pregunta si querés reemplazar archivos existentes, confirmá para index.html, app.js, firebase-config.js, firestore.rules, firebase.json y .firebaserc. Conservá el logo.
6) Bajá y tocá Commit changes.

CÓMO ACTIVAR LAS REGLAS DE FIRESTORE:
GitHub Pages solo publica la web estática; NO publica las reglas de Firebase.
En Firebase Console > proyecto fan-del-padel > Firestore Database > Rules:
- Pegá el contenido de firestore.rules (con el correo ya reemplazado).
- Tocá Publish.

NOTAS:
- Esta versión no incluye carga de fotos de usuarios/publicaciones porque Firebase Storage no está habilitado en el proyecto.
- No trae noticias ni rankings profesionales inventados: el administrador debe cargar información verificada.
- Los datos actuales de la colección posts se mantienen si se publican estas reglas sobre la misma base.
- La cuenta administradora debe estar creada en Firebase Authentication con el correo indicado. Si todavía no existe, registrate primero en la web con ese correo.
