import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc, getDocs, query, orderBy, onSnapshot, serverTimestamp, where, deleteDoc, runTransaction } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
const $=id=>document.getElementById(id);
let user=null,isAdmin=false,authMode="login",stopPosts=null,postsCache=[];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=ts=>{try{return ts?.toDate?ts.toDate().toLocaleString("es-AR"):"Ahora"}catch{return "Ahora"}};
function showView(id){document.querySelectorAll(".view").forEach(x=>x.classList.remove("show"));$(id)?.classList.add("show");document.querySelectorAll("nav button[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===id));}
document.querySelectorAll("nav button[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
function openAuth(mode){authMode=mode;$("authTitle").textContent=mode==="signup"?"Crear cuenta":"Ingresar";$("authSubmit").textContent=mode==="signup"?"Crear cuenta":"Ingresar";$("nameWrap").classList.toggle("hidden",mode!=="signup");$("authError").textContent="";$("authModal").classList.remove("hidden");}
$("loginBtn").onclick=()=>openAuth("login");$("registerBtn").onclick=()=>openAuth("signup");$("closeAuth").onclick=()=>$("authModal").classList.add("hidden");
$("authSubmit").onclick=async()=>{const email=$("authEmail").value.trim().toLowerCase(),pass=$("authPassword").value,name=$("authName").value.trim();$("authError").textContent="";try{if(authMode==="signup"){if(!name)throw Error("Escribí tu nombre o apodo.");const cred=await createUserWithEmailAndPassword(auth,email,pass);await updateProfile(cred.user,{displayName:name});await setDoc(doc(db,"profiles",cred.user.uid),{name,city:"",favorite:"",email,createdAt:serverTimestamp()});}else await signInWithEmailAndPassword(auth,email,pass);$("authModal").classList.add("hidden");}catch(e){$("authError").textContent=humanError(e)}};
$("logoutBtn").onclick=()=>signOut(auth);
function humanError(e){const m=e?.code||e?.message||"";return m.includes("email-already")?"Ese correo ya tiene una cuenta.":m.includes("invalid-credential")||m.includes("wrong-password")?"Correo o contraseña incorrectos.":m.includes("weak-password")?"La contraseña debe tener al menos 6 caracteres.":m.includes("permission-denied")?"Firebase rechazó la operación por permisos. Revisá las reglas de Firestore.":m}
onAuthStateChanged(auth,async u=>{user=u;$("loginBtn").classList.toggle("hidden",!!u);$("registerBtn").classList.toggle("hidden",!!u);$("logoutBtn").classList.toggle("hidden",!u);$("publishBtn").disabled=!u;$("publishHint").textContent=u?`Conectado como ${u.displayName||u.email}. Tu publicación será visible para la comunidad.`:"Para publicar necesitás ingresar con tu cuenta.";isAdmin=!!u&&u.email?.toLowerCase()===ADMIN_EMAIL.toLowerCase()&&!ADMIN_EMAIL.startsWith("PONER_");$("adminNav").classList.toggle("hidden",!isAdmin);$("adminStatus").textContent=isAdmin?"Cuenta administradora habilitada.":"Panel reservado para la cuenta administradora.";if(u){const p=await getDoc(doc(db,"profiles",u.uid));if(p.exists()){const d=p.data();$("profileName").value=d.name||u.displayName||"";$("profileCity").value=d.city||"";$("profileFavorite").value=d.favorite||"";}}});
$("publishBtn").onclick=async()=>{if(!user)return openAuth("login");const text=$("postText").value.trim(),tag=$("postTag").value.trim();if(!text)return alert("Escribí algo antes de publicar.");$("publishBtn").disabled=true;try{await addDoc(collection(db,"posts"),{uid:user.uid,name:user.displayName||user.email.split("@")[0],text,tag:tag||"Pádel",createdAt:serverTimestamp()});$("postText").value="";$("postTag").value="";}catch(e){alert(humanError(e))}finally{$("publishBtn").disabled=!user}};
$("saveProfile").onclick=async()=>{if(!user)return openAuth("login");try{await setDoc(doc(db,"profiles",user.uid),{name:$("profileName").value.trim(),city:$("profileCity").value.trim(),favorite:$("profileFavorite").value.trim(),email:user.email,updatedAt:serverTimestamp()},{merge:true});$("profileMsg").textContent="Perfil guardado.";}catch(e){$("profileMsg").textContent=humanError(e)}};
function renderPosts(docs){postsCache=docs.map(x=>({id:x.id,...x.data()}));$("postCount").textContent=docs.length;$("memberCount").textContent="∞";$("feed").innerHTML=postsCache.map(p=>`<article class="card"><div class="posthead"><div class="avatar">${esc((p.name||"F").slice(0,1).toUpperCase())}</div><div><div class="postname">${esc(p.name||"Fan del Pádel")}</div><div class="meta">${fmt(p.createdAt)}</div></div></div><div class="posttext">${esc(p.text)}</div><span class="tag">${esc(p.tag||"Pádel")}</span><div class="actions"><button data-like="${p.id}">♥ Me gusta <span id="likes-${p.id}">…</span></button><button data-comment="${p.id}">💬 Comentar</button>${isAdmin?`<button data-delete="${p.id}">🗑 Eliminar</button>`:""}</div><div id="comments-${p.id}"></div><div class="row" style="margin-top:8px"><input id="commentText-${p.id}" placeholder="Escribí un comentario..." maxlength="500"><button class="btn" data-sendcomment="${p.id}" style="flex:0 0 auto">Enviar</button></div></article>`).join("")||`<div class="card muted">Todavía no hay publicaciones. ¡Inaugurá la comunidad!</div>`;
for(const p of postsCache){loadLikeCount(p.id);loadComments(p.id);}
document.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>toggleLike(b.dataset.like));
document.querySelectorAll("[data-sendcomment]").forEach(b=>b.onclick=()=>sendComment(b.dataset.sendcomment));
document.querySelectorAll("[data-comment]").forEach(b=>b.onclick=()=>{$(`commentText-${b.dataset.comment}`).focus()});
document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deletePost(b.dataset.delete));
}
function startFeed(){if(stopPosts)stopPosts();stopPosts=onSnapshot(query(collection(db,"posts"),orderBy("createdAt","desc")),snap=>renderPosts(snap.docs),e=>{$("feed").innerHTML=`<div class="card">No se pudo cargar el muro: ${esc(humanError(e))}</div>`})}
async function loadLikeCount(id){try{const s=await getDocs(collection(db,"posts",id,"likes"));$(`likes-${id}`).textContent=s.size;}catch{$(`likes-${id}`).textContent="0"}}
async function toggleLike(id){if(!user)return openAuth("login");const ref=doc(db,"posts",id,"likes",user.uid);try{await runTransaction(db,async tx=>{const s=await tx.get(ref);if(s.exists())tx.delete(ref);else tx.set(ref,{uid:user.uid,createdAt:serverTimestamp()})});loadLikeCount(id)}catch(e){alert(humanError(e))}}
async function loadComments(id){try{const s=await getDocs(query(collection(db,"posts",id,"comments"),orderBy("createdAt","asc")));$(`comments-${id}`).innerHTML=s.docs.map(d=>{const c=d.data();return `<div class="comment"><b>${esc(c.name||"Fan")}</b> <span class="meta">${fmt(c.createdAt)}</span><div>${esc(c.text)}</div></div>`}).join("")}catch{}}
async function sendComment(id){if(!user)return openAuth("login");const el=$(`commentText-${id}`),text=el.value.trim();if(!text)return;try{await addDoc(collection(db,"posts",id,"comments"),{uid:user.uid,name:user.displayName||user.email.split("@")[0],text,createdAt:serverTimestamp()});el.value="";loadComments(id)}catch(e){alert(humanError(e))}}
async function deletePost(id){if(!isAdmin||!confirm("¿Eliminar esta publicación?"))return;try{await deleteDoc(doc(db,"posts",id))}catch(e){alert(humanError(e))}}
async function loadCollection(name,container,renderer){try{const s=await getDocs(query(collection(db,name),orderBy("createdAt","desc")));$(container).innerHTML=s.docs.map(d=>renderer(d.id,d.data())).join("")||`<p class="muted">Todavía no hay contenido publicado.</p>`}catch(e){$(container).innerHTML=`<p class="muted">${esc(humanError(e))}</p>`}}
const renderNews=(id,n)=>`<div class="item"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${esc(n.source||"")}</small>${isAdmin?` <button class="btn" data-delnews="${id}">Eliminar</button>`:""}</div>`;
const renderTournament=(id,t)=>`<div class="item"><b>${esc(t.title)}</b><p>${esc(t.date||"Fecha a confirmar")} · ${esc(t.place||"Sede a confirmar")}</p><small>${esc(t.category||"")}</small></div>`;
const renderRanking=(id,r)=>`<div class="item"><b>${esc(r.title)}</b><pre style="white-space:pre-wrap;font:inherit;line-height:1.5">${esc(r.data)}</pre><small>${fmt(r.createdAt)}</small></div>`;
async function refreshEditorial(){await loadCollection("news","newsList",renderNews);await loadCollection("tournaments","tournamentList",renderTournament);await loadCollection("rankings","rankingList",renderRanking)}
async function adminAdd(col,data){if(!isAdmin)throw Error("La cuenta no tiene permisos de administración.");await addDoc(collection(db,col),{...data,createdAt:serverTimestamp(),createdBy:user.uid});refreshEditorial()}
$("addNews").onclick=async()=>{try{await adminAdd("news",{title:$("newsTitle").value.trim(),body:$("newsBody").value.trim(),source:$("newsSource").value.trim()});$("newsTitle").value=$("newsBody").value=$("newsSource").value="";alert("Noticia publicada.")}catch(e){alert(humanError(e))}};
$("addTournament").onclick=async()=>{try{await adminAdd("tournaments",{title:$("tourTitle").value.trim(),date:$("tourDate").value,place:$("tourPlace").value.trim(),category:$("tourCategory").value.trim()});$("tourTitle").value=$("tourDate").value=$("tourPlace").value=$("tourCategory").value="";alert("Torneo guardado.")}catch(e){alert(humanError(e))}};
$("addRanking").onclick=async()=>{try{await adminAdd("rankings",{title:$("rankTitle").value.trim(),data:$("rankData").value.trim()});$("rankTitle").value=$("rankData").value="";alert("Ranking publicado.")}catch(e){alert(humanError(e))}};
refreshEditorial();startFeed();


// PARTICIPACIÓN: encuestas, pronósticos, debates y desafíos.
const featureCollections = ["polls","predictions","debates","challenges"];
function cleanOptions(raw){return raw.split(";").map(x=>x.trim()).filter(Boolean).slice(0,8)}
async function publishFeature(collectionName,data){if(!isAdmin)throw Error("Solo administración puede publicar este contenido.");if(!data.title?.trim())throw Error("Completá el título o la pregunta.");await addDoc(collection(db,collectionName),{...data,createdAt:serverTimestamp(),createdBy:user.uid,active:true});await refreshParticipation()}
async function refreshParticipation(){
 await Promise.all([
  loadParticipationList("polls","pollList",renderPoll),
  loadParticipationList("predictions","predictionList",renderPrediction),
  loadParticipationList("debates","debateList",renderDebate),
  loadParticipationList("challenges","challengeList",renderChallenge)
 ]);
}
async function loadParticipationList(colName,target,renderer){try{const snap=await getDocs(query(collection(db,colName),orderBy("createdAt","desc")));$(target).innerHTML=snap.docs.map(d=>renderer(d.id,d.data())).join("")||'<p class="muted">Todavía no se publicó nada. ¡Pronto se abre la participación!</p>';wireParticipation(colName);}catch(e){$(target).innerHTML=`<p class="muted">${esc(humanError(e))}</p>`}}
async function voteCount(colName,id,option){const s=await getDocs(collection(db,colName,id,"votes"));return s.docs.filter(d=>d.data().option===option).length}
function renderPoll(id,d){return `<div class="feature-block"><b>${esc(d.title)}</b><div id="poll-${id}" class="muted small">Cargando resultados...</div><div class="feature-actions"><span class="muted small">Un voto por cuenta.</span>${isAdmin?`<button class="btn" data-remove-feature="polls/${id}">Eliminar</button>`:""}</div></div>`}
function renderPrediction(id,d){return `<div class="feature-block"><b>${esc(d.title)}</b><div id="prediction-${id}" class="muted small">Cargando opciones...</div><div class="feature-actions"><span class="muted small">Un pronóstico por cuenta.</span>${isAdmin?`<button class="btn" data-remove-feature="predictions/${id}">Eliminar</button>`:""}</div></div>`}
function renderDebate(id,d){return `<div class="feature-block"><b>${esc(d.title)}</b><div id="debate-replies-${id}"></div><div class="feature-actions"><input id="debate-text-${id}" maxlength="500" placeholder="Sumá tu opinión" style="margin:0"><button class="btn gold" data-reply-debate="${id}">Comentar</button>${isAdmin?`<button class="btn" data-remove-feature="debates/${id}">Cerrar / eliminar</button>`:""}</div></div>`}
function renderChallenge(id,d){return `<div class="feature-block"><b>${esc(d.title)}</b><p class="muted">${esc(d.description||"")}</p><div id="challenge-entries-${id}" class="muted small"></div><div class="feature-actions"><input id="challenge-text-${id}" maxlength="300" placeholder="Contá cómo participás" style="margin:0"><button class="btn gold" data-enter-challenge="${id}">Participar</button>${isAdmin?`<button class="btn" data-remove-feature="challenges/${id}">Eliminar</button>`:""}</div></div>`}
async function wireParticipation(colName){
 document.querySelectorAll("[data-remove-feature]").forEach(b=>b.onclick=async()=>{if(!isAdmin||!confirm("¿Eliminar este contenido?"))return;try{const [c,id]=b.dataset.removeFeature.split("/");await deleteDoc(doc(db,c,id));refreshParticipation()}catch(e){alert(humanError(e))}});
 for(const d of document.querySelectorAll("[id^='poll-']")){const id=d.id.slice(5);await renderVotingOptions("polls",id,d,"poll")}
 for(const d of document.querySelectorAll("[id^='prediction-']")){const id=d.id.slice(11);await renderVotingOptions("predictions",id,d,"prediction")}
 for(const d of document.querySelectorAll("[id^='debate-replies-']")){loadDebateReplies(d.id.slice(15),d)}
 for(const d of document.querySelectorAll("[id^='challenge-entries-']")){loadChallengeEntries(d.id.slice(18),d)}
 document.querySelectorAll("[data-reply-debate]").forEach(b=>b.onclick=()=>replyDebate(b.dataset.replyDebate));
 document.querySelectorAll("[data-enter-challenge]").forEach(b=>b.onclick=()=>enterChallenge(b.dataset.enterChallenge));
}
async function renderVotingOptions(colName,id,container,type){try{const parent=await getDoc(doc(db,colName,id));if(!parent.exists())return;const data=parent.data(),options=data.options||[];const votes=await getDocs(collection(db,colName,id,"votes"));const myVote=user?votes.docs.find(v=>v.id===user.uid)?.data().option:null;const total=votes.size;container.innerHTML=options.map((op,i)=>{const count=votes.docs.filter(v=>v.data().option===op).length,pct=total?Math.round(count*100/total):0;return `<label class="choice"><input type="radio" name="${type}-${id}" value="${esc(op)}" ${myVote===op?"checked":""} ${myVote?"disabled":""}><span>${esc(op)}</span></label>${myVote?`<div class="small muted">${count} voto(s) · ${pct}%</div><div class="resultbar"><span style="width:${pct}%"></span></div>`:""}`}).join("")+(!myVote?`<button class="btn gold" data-vote="${colName}/${id}">Votar</button>`:`<p class="small muted">Tu voto quedó registrado. Total: ${total} voto(s).</p>`);container.querySelector("[data-vote]")?.addEventListener("click",()=>castVote(colName,id,container,type));}catch(e){container.textContent=humanError(e)}}
async function castVote(colName,id,container,type){if(!user)return openAuth("login");const selected=container.querySelector(`input[name="${type}-${id}"]:checked`)?.value;if(!selected)return alert("Elegí una opción antes de votar.");const ref=doc(db,colName,id,"votes",user.uid);try{await runTransaction(db,async tx=>{const old=await tx.get(ref);if(old.exists())throw Error("Ya registraste tu voto.");tx.set(ref,{uid:user.uid,option:selected,createdAt:serverTimestamp()})});await refreshParticipation()}catch(e){alert(humanError(e))}}
async function loadDebateReplies(id,el){try{const s=await getDocs(query(collection(db,"debates",id,"replies"),orderBy("createdAt","asc")));el.innerHTML=s.docs.map(d=>`<div class="comment"><b>${esc(d.data().name||"Fan")}</b><div>${esc(d.data().text)}</div></div>`).join("")||'<p class="muted small">Todavía no hay opiniones. ¡Abrí el debate!</p>'}catch(e){el.textContent=humanError(e)}}
async function replyDebate(id){if(!user)return openAuth("login");const el=$("debate-text-"+id),text=el.value.trim();if(!text)return;try{await addDoc(collection(db,"debates",id,"replies"),{uid:user.uid,name:user.displayName||user.email.split("@")[0],text,createdAt:serverTimestamp()});el.value="";loadDebateReplies(id,$("debate-replies-"+id))}catch(e){alert(humanError(e))}}
async function loadChallengeEntries(id,el){try{const s=await getDocs(query(collection(db,"challenges",id,"entries"),orderBy("createdAt","desc")));el.innerHTML=`${s.size} participante(s)`+s.docs.slice(0,8).map(d=>`<div class="comment"><b>${esc(d.data().name||"Fan")}</b>: ${esc(d.data().text)}</div>`).join("")}catch(e){el.textContent=humanError(e)}}
async function enterChallenge(id){if(!user)return openAuth("login");const el=$("challenge-text-"+id),text=el.value.trim();if(!text)return alert("Contá cómo participás.");try{await addDoc(collection(db,"challenges",id,"entries"),{uid:user.uid,name:user.displayName||user.email.split("@")[0],text,createdAt:serverTimestamp()});el.value="";loadChallengeEntries(id,$("challenge-entries-"+id))}catch(e){alert(humanError(e))}}
$("addPoll").onclick=async()=>{try{const options=cleanOptions($("pollOptions").value);if(options.length<2)throw Error("La encuesta necesita al menos dos opciones separadas por punto y coma.");await publishFeature("polls",{title:$("pollQuestion").value.trim(),options});$("pollQuestion").value=$("pollOptions").value="";alert("Encuesta publicada.")}catch(e){alert(humanError(e))}};
$("addPrediction").onclick=async()=>{try{const options=cleanOptions($("predictionOptions").value);if(options.length<2)throw Error("El pronóstico necesita al menos dos opciones separadas por punto y coma.");await publishFeature("predictions",{title:$("predictionQuestion").value.trim(),options});$("predictionQuestion").value=$("predictionOptions").value="";alert("Pronóstico publicado.")}catch(e){alert(humanError(e))}};
$("addDebate").onclick=async()=>{try{await publishFeature("debates",{title:$("debateQuestion").value.trim()});$("debateQuestion").value="";alert("Debate abierto.")}catch(e){alert(humanError(e))}};
$("addChallenge").onclick=async()=>{try{await publishFeature("challenges",{title:$("challengeTitle").value.trim(),description:$("challengeDescription").value.trim()});$("challengeTitle").value=$("challengeDescription").value="";alert("Desafío publicado.")}catch(e){alert(humanError(e))}};
refreshParticipation();


// Selector de apariencia: conserva la elección en este dispositivo.
const themeButton = document.getElementById("themeToggle");
function applyTheme(theme) {
  const light = theme === "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  if (themeButton) themeButton.textContent = light ? "🌙 Oscuro" : "☀️ Claro";
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", light ? "#f8fafc" : "#090d16");
}
let savedTheme = "dark";
try { savedTheme = localStorage.getItem("fans-padel-theme") || "dark"; } catch {}
applyTheme(savedTheme);
themeButton?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(next);
  try { localStorage.setItem("fans-padel-theme", next); } catch {}
});
