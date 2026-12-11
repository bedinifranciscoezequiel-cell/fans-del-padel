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
- Se incorpora carga de una foto por publicación del muro de Comunidad (no en comentarios ni en publicaciones editoriales todavía). El usuario puede publicar texto, foto o ambos. Las imágenes se comprimen en el teléfono, se limitan a 5 MB antes de procesar y se guardan con reglas privadas de escritura y lectura pública para mostrarlas en el muro.
- IMPORTANTE SOBRE COSTOS: Firebase Cloud Storage requiere que el proyecto esté en el plan Blaze con una cuenta de facturación vinculada (aunque puede existir uso sin cargo dentro de cuotas). No activar Blaze ni agregar tarjeta sin revisar antes los costos y límites. Si el proyecto permanece en Spark, la carga de fotos no funcionará. Ver documentación oficial: https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
- El ZIP fue revisado en estructura y sintaxis JavaScript; las operaciones reales de Firebase deben verificarse en el sitio una vez publicadas las reglas.


ACTIVACIÓN DE FOTOS (PASO ADICIONAL EN FIREBASE)
1. Esta versión ya trae el código y el archivo storage.rules.
2. En Firebase Console > Databases & Storage > Storage, comprobá si ya existe el bucket.
3. Si Firebase solicita cambiar al plan Blaze o vincular facturación, DETENETE: eso puede habilitar cargos. No confirmes sin revisar el método de pago y los presupuestos.
4. Si el bucket ya está disponible y tenés decidido habilitar Storage, publicá storage.rules desde la pestaña Rules.
5. Las fotos se pueden publicar desde Inicio/Comunidad con el botón “Agregar foto”. La app limita el archivo a 5 MB, lo convierte a JPEG optimizado y muestra una vista previa.
