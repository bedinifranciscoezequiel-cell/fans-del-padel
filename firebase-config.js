// Configuración pública de la aplicación web Firebase fan-del-padel.
// No coloques contraseñas ni claves privadas en este archivo.
export const firebaseConfig = {
  apiKey: "AIzaSyDlVHPibWT8Ns3hO4ygs141-sbeXJH6LIc",
  authDomain: "fan-del-padel.firebaseapp.com",
  projectId: "fan-del-padel",
  storageBucket: "fan-del-padel.firebasestorage.app",
  messagingSenderId: "629310111365",
  appId: "1:629310111365:web:ddb16e2e46ebc1d578b3ec"
};

// IMPORTANTE: reemplazá este texto por el correo exacto con el que ingresás.
// El mismo correo debe figurar en firestore.rules, en ADMIN_EMAIL.
export const ADMIN_EMAIL = "bedinifranciscoezequiel@gmail.com";

// Cloudinary: completar con el nombre de nube y el preset unsigned del plan gratuito.
export const CLOUDINARY_CLOUD_NAME = "j5eul3dn";
export const CLOUDINARY_UPLOAD_PRESET = "fansdelpadel_unsigned_2026";
