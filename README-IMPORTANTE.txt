FANS DEL PÁDEL — ACTUALIZACIÓN CON PARTICIPACIÓN

Esta versión conserva las funciones existentes y agrega cuatro espacios interactivos:
- Encuestas: administración publica una pregunta y opciones; cada cuenta puede votar una sola vez y luego ve los resultados.
- Pronósticos: la comunidad elige entre opciones para anticipar resultados.
- Debates: administración abre un tema y las cuentas pueden comentar.
- Desafíos: administración propone una consigna y los usuarios registran su participación.

También conserva: registro e inicio de sesión, perfil básico, muro en tiempo real, Me gusta, comentarios, noticias, torneos, rankings y panel de administración.
Se conserva el archivo original logo-fans-del-padel.webp.

PROYECTO FIREBASE: fan-del-padel
WEB: https://bedinifranciscoezequiel-cell.github.io/fans-del-padel/
ADMINISTRADOR: bedinifranciscoezequiel@gmail.com

PUBLICAR EN GITHUB DESDE IPHONE
1. Descomprimí este ZIP en Archivos.
2. Entrá en Safari al repositorio bedinifranciscoezequiel-cell/fans-del-padel.
3. Elegí Add file > Upload files.
4. Subí los archivos de esta carpeta a la raíz del repositorio, reemplazando index.html, app.js, firestore.rules y README-IMPORTANTE.txt. Conservá también firebase-config.js, firebase.json y el logo existentes (este paquete incluye sus copias).
5. Confirmá con Commit changes.

PASO OBLIGATORIO EN FIREBASE (LAS REGLAS NO SE PUBLICAN DESDE GITHUB PAGES)
1. Abrí Firebase Console y seleccioná el proyecto fan-del-padel.
2. Entrá en Firestore Database > Rules.
3. Reemplazá las reglas por el contenido del archivo firestore.rules.
4. Tocá Publish.

IMPORTANTE
- Las funciones nuevas necesitan publicar las reglas actualizadas de Firestore. Si solo se actualiza GitHub, los botones nuevos pueden mostrar error de permisos.
- No se modifica ni se borra la información que ya está guardada en posts, profiles, news, tournaments o rankings.
- Las encuestas y pronósticos guardan un voto por usuario. Los votos no se pueden editar ni borrar desde la aplicación.
- No se agregan seguidores ni mensajería privada.
- No se habilita carga de fotos: Firebase Storage no está configurado en este proyecto.
- El ZIP fue revisado en estructura y sintaxis JavaScript; las operaciones reales de Firebase deben verificarse en el sitio una vez publicadas las reglas.
