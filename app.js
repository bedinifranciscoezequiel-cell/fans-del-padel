import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const postsRef = collection(db, "posts");
let currentUser = null, authMode = "login", stopFeed = null;

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const niceDate = ts => { try { return ts?.toDate ? ts.toDate().toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short"}) : "recién"; } catch { return "recién"; } };

function showAuth(mode) {
  authMode = mode;
  $("authTitle").textContent = mode === "signup" ? "Crear cuenta" : "Ingresar";
  $("authSubmit").textContent = mode === "signup" ? "Crear mi cuenta" : "Ingresar";
  $("authName").classList.toggle("hidden", mode !== "signup");
  $("authPassword").autocomplete = mode === "signup" ? "new-password" : "current-password";
  $("authError").textContent = "";
  $("authModal").classList.remove("hidden");
}
function closeAuth(){ $("authModal").classList.add("hidden"); }
$("loginBtn").onclick = () => showAuth("login");
$("signupBtn").onclick = () => showAuth("signup");
$("communitySignup").onclick = () => showAuth("signup");
$("authCancel").onclick = closeAuth;
$("logoutBtn").onclick = () => signOut(auth);
$("authSubmit").onclick = async () => {
  const email = $("authEmail").value.trim(), password = $("authPassword").value;
  $("authError").textContent = "";
  try {
    if (authMode === "signup") {
      const name = $("authName").value.trim();
      if (!name) throw new Error("Ingresá el nombre que verá la comunidad.");
      const cred = await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(cred.user,{displayName:name});
    } else {
      await signInWithEmailAndPassword(auth,email,password);
    }
    closeAuth();
  } catch (e) {
    const messages = {
      "auth/email-already-in-use":"Ese correo ya tiene una cuenta.",
      "auth/invalid-email":"El correo no parece válido.",
      "auth/weak-password":"La contraseña debe tener al menos 6 caracteres.",
      "auth/invalid-credential":"Correo o contraseña incorrectos.",
      "auth/network-request-failed":"No se pudo conectar. Revisá tu conexión."
    };
    $("authError").textContent = messages[e.code] || e.message || "No se pudo completar la operación.";
  }
};

onAuthStateChanged(auth, user => {
  currentUser = user;
  $("status").textContent = user ? `Hola, ${user.displayName || user.email}` : "Entrá para publicar";
  $("loginBtn").classList.toggle("hidden",!!user);
  $("signupBtn").classList.toggle("hidden",!!user);
  $("logoutBtn").classList.toggle("hidden",!user);
  $("publishBtn").disabled = !user;
  $("publishHint").textContent = user ? "Tu publicación será visible para toda la comunidad." : "Para publicar necesitás ingresar con tu cuenta.";
});

$("publishBtn").onclick = async () => {
  if (!currentUser) return showAuth("login");
  const text = $("postText").value.trim();
  const tag = $("postTag").value.trim();
  if (!text) return alert("Escribí algo antes de publicar.");
  $("publishBtn").disabled = true;
  try {
    await addDoc(postsRef, {
      uid: currentUser.uid,
      email: currentUser.email || "",
      text,
      timestamp: serverTimestamp()
    });
    $("postText").value = "";
    $("postTag").value = "";
    if (tag) $("publishHint").textContent = `Publicado. Tema sugerido: ${tag} (la etiqueta se incorporará en la siguiente actualización).`;
    else $("publishHint").textContent = "¡Tu publicación ya está en la comunidad!";
  } catch (e) {
    alert("No se pudo publicar: " + (e.message || "error de conexión"));
  } finally { $("publishBtn").disabled = !currentUser; }
};

function renderPosts(docs) {
  $("postCount").textContent = docs.length;
  if (!docs.length) {
    $("feed").innerHTML = `<div class="card muted">Todavía no hay publicaciones. ¡Animate a abrir la conversación!</div>`;
    return;
  }
  $("feed").innerHTML = docs.map(doc => {
    const p = doc.data();
    const display = p.email ? p.email.split("@")[0] : "Fan del Pádel";
    return `<article class="card post"><div class="posthead"><div class="avatar">${escapeHtml(display.slice(0,1).toUpperCase())}</div><div><div class="name">${escapeHtml(display)}</div><div class="time">${escapeHtml(niceDate(p.timestamp))}</div></div></div><p>${escapeHtml(p.text)}</p><span class="tag">PÁDEL</span></article>`;
  }).join("");
}
function startFeed() {
  if (stopFeed) stopFeed();
  const q = query(postsRef,orderBy("timestamp","desc"),limit(60));
  stopFeed = onSnapshot(q, snap => renderPosts(snap.docs), err => {
    $("feed").innerHTML = `<div class="card muted">No se pudo cargar el muro. Revisá que las reglas de Firestore estén publicadas y que exista la colección <b>posts</b>.<br>${escapeHtml(err.message)}</div>`;
  });
}
startFeed();

document.querySelectorAll("nav button").forEach(btn => btn.onclick = () => {
  document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".view").forEach(v => v.classList.remove("show"));
  $(btn.dataset.view).classList.add("show");
});
