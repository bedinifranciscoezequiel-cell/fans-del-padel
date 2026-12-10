FANS DEL PÁDEL — PAQUETE LISTO PARA FIREBASE

Proyecto Firebase ya configurado:
- ID: fan-del-padel
- Authentication: correo y contraseña (debe estar habilitado)
- Firestore: colección posts
- Región informada del proyecto: southamerica-west1 (Santiago)

CONTENIDO
- index.html: interfaz adaptable a celular y computadora.
- app.js: registro, ingreso, cierre de sesión y muro en tiempo real.
- firebase-config.js: configuración de la aplicación web ya completada.
- firestore.rules: reglas para lectura pública y publicación autenticada.
- firebase.json / .firebaserc: configuración de Firebase Hosting.

IMPORTANTE
Este paquete ya está conectado al proyecto Firebase indicado. No es todavía una web pública: falta desplegar Hosting desde una computadora con Firebase CLI y publicar las reglas si aún no están publicadas.

PASOS DE PUBLICACIÓN (una sola vez)
1. Instalar Node.js desde https://nodejs.org/
2. Abrir Terminal / Símbolo del sistema.
3. Ejecutar: npm install -g firebase-tools
4. Ejecutar: firebase login
   Iniciar sesión con la misma cuenta Google que administra fan-del-padel.
5. Descomprimir este ZIP y abrir la terminal dentro de la carpeta fans_del_padel_app.
6. Ejecutar: firebase deploy --only firestore:rules,hosting
7. Firebase mostrará la dirección pública de la aplicación.

ANTES DE PUBLICAR
- En Firebase Console > Authentication > Sign-in method, confirmar Email/Password habilitado.
- En Firestore > Rules, revisar y publicar firestore.rules.
- No habilitar Storage por ahora: el proyecto previo indicó que exige pasar al plan Blaze y agregar facturación. Esta primera versión no necesita Storage porque todavía no permite subir fotos.

ALCANCE DE ESTA VERSIÓN
- Cuentas de usuarios con correo y contraseña.
- Muro comunitario en tiempo real.
- Publicaciones de hasta 2.000 caracteres.
- Lectura pública; publicar requiere iniciar sesión.
- Navegación por Noticias, Torneos, Rankings y Comunidad.

PENDIENTE PARA UNA SEGUNDA ETAPA
- Fotos y videos (requiere Storage o un servicio de medios).
- Comentarios, reacciones y perfiles completos.
- Herramientas de moderación y panel privado de administrador.
- Cargar noticias, calendario y rankings desde fuentes verificadas.

La API key de Firebase para aplicaciones web no es una contraseña. La seguridad real se aplica con Authentication y reglas de Firestore.
