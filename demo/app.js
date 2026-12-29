"use strict";
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>new Date().toISOString().slice(0,10);
const ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const fd=d=>d?new Date(d+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"}):"—";
const dh=n=>Math.round(+n||0).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")+" DH";
const norm=s=>String(s??"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"");

const COLORS={"Blanc":"#eef1f4","Noir":"#1c1f24","Gris":"#7d858f","Argent":"#c3c9d1","Bleu":"#2563eb","Rouge":"#d32f2f","Vert":"#2e7d4f","Jaune":"#f2c200","Orange":"#ef7d1a","Violet":"#7c3aed","Marron":"#7a5236","Beige":"#d8c7a3"};
const STAT=["Ouverte","En cours","En attente de pièces","Terminée","Livrée"];
const SCLS={"Ouverte":"b","En cours":"b","En attente de pièces":"w","Terminée":"g","Livrée":"g"};
const done=r=>r.status==="Terminée"||r.status==="Livrée";
const BODIES={hatchback:"Citadine / compacte",sedan:"Berline",suv:"SUV",wagon:"Break",mpv:"Monospace / ludospace",van:"Utilitaire",pickup:"Pick-up",coupe:"Coupé",convertible:"Cabriolet",roadster:"Roadster"};

/* Generic, original side-view silhouettes. Never a specific model, never a plate. */
const SHAPE={
 hatchback:["M14 92 L18 66 Q22 58 44 55 L78 32 Q84 28 96 28 L188 28 Q204 30 214 46 L224 62 Q238 66 240 76 L240 92 Z","M84 36 L60 55 L128 55 L128 35 Z M136 35 L136 55 L206 55 L192 36 Q188 35 182 35 Z"],
 sedan:["M8 92 L10 70 Q16 60 46 57 L84 34 Q90 31 100 31 L156 31 Q166 31 176 38 L202 56 L236 60 Q246 64 246 76 L246 92 Z","M90 39 L64 56 L124 56 L124 38 Z M132 38 L132 56 L188 56 L166 40 Q162 38 156 38 Z"],
 suv:["M14 92 L14 62 Q18 52 44 50 L74 22 Q80 18 92 18 L206 18 Q220 20 228 36 L238 60 Q242 66 242 74 L242 92 Z","M80 26 L58 50 L130 50 L130 26 Z M138 26 L138 50 L224 50 L214 30 Q210 26 202 26 Z"],
 wagon:["M10 92 L12 68 Q18 58 46 55 L82 32 Q88 29 98 29 L220 29 Q232 32 238 50 L244 66 L244 92 Z","M88 37 L64 54 L126 54 L126 36 Z M134 36 L134 54 L188 54 L188 36 Z M196 36 L196 54 L231 54 L225 39 Q222 36 216 36 Z"],
 mpv:["M14 92 L16 64 Q20 56 34 52 L76 18 Q82 14 94 14 L222 14 Q236 18 238 36 L242 68 L242 92 Z","M80 23 L48 52 L128 52 L128 23 Z M136 23 L136 52 L188 52 L188 23 Z M196 23 L196 52 L230 52 L228 30 Q226 23 218 23 Z"],
 van:["M14 92 L14 58 Q18 48 34 44 L58 14 Q64 10 76 10 L236 10 Q244 12 244 22 L244 92 Z","M64 19 L44 46 L100 46 L100 19 Z"],
 pickup:["M8 92 L10 66 Q16 56 40 53 L68 26 Q74 22 84 22 L146 22 Q154 24 156 34 L158 56 L246 58 L246 92 Z","M74 30 L54 52 L106 52 L106 30 Z M114 30 L114 52 L149 52 L147 34 Q146 30 140 30 Z"],
 coupe:["M10 92 L12 72 Q18 62 52 59 L98 38 Q108 34 122 34 Q164 34 196 52 L234 60 Q244 66 244 78 L244 92 Z","M104 43 L76 58 L140 58 L140 41 L122 41 Q112 41 104 43 Z M148 41 L148 58 L186 56 Q170 43 148 41 Z"]};
SHAPE.convertible=SHAPE.roadster=SHAPE.coupe;
function art(body,color){const s=SHAPE[body]||SHAPE.hatchback,c=COLORS[color]||"#aab2bd";
 const w=x=>`<circle cx="${x}" cy="92" r="23" fill="#fff" opacity="0"/><circle cx="${x}" cy="92" r="19" fill="#15181d"/><circle cx="${x}" cy="92" r="10" fill="#cfd5dd"/><circle cx="${x}" cy="92" r="3" fill="#59616c"/>`;
 return `<svg class="art" viewBox="0 0 256 118" role="img" aria-label="Illustration générique ${esc(BODIES[body]||"")} ${esc(color||"")}"><ellipse cx="128" cy="111" rx="114" ry="5" fill="#000" opacity=".12"/><path d="${s[0]}" fill="${c}" stroke="#10131733" stroke-width="2"/><path d="${s[1]}" fill="#9fc3e0" stroke="#10131755" stroke-width="1.5"/><path d="M18 76 H240" stroke="#000" opacity=".12" stroke-width="2"/><rect x="14" y="68" width="10" height="8" rx="2" fill="#ffe9a8"/><rect x="234" y="70" width="8" height="10" rx="2" fill="#e5484d"/>${w(62)}${w(194)}</svg>`;}

function seed(){
 const cu=[["Ahmed Alami","0600-000101"],["Sara Idrissi","0600-000102"],["Youssef Tazi","0600-000103"],["Fatima Zahra Bennani","0600-000104"],["Omar Chraibi","0600-000105"],["Khadija Amrani","0600-000106"],["Mehdi Ouazzani","0600-000107"],["Nadia Fassi","0600-000108"],["Rachid Berrada","0600-000109"],["Hind Lahlou","0600-000110"]].map((c,i)=>({id:"c"+(i+1),name:c[0],phone:c[1],city:"Safi",note:""}));
 const cars=[["c1","Dacia","Logan","sedan",2016,"1.5 dCi","Blanc","12345-A-6"],["c1","Dacia","Sandero","hatchback",2021,"1.0 TCe","Rouge","23456-B-8"],["c2","Renault","Clio","hatchback",2019,"1.5 dCi","Bleu","34567-D-1"],["c3","Peugeot","208","hatchback",2018,"1.2 PureTech","Gris","45678-A-40"],["c4","Volkswagen","Golf","hatchback",2020,"2.0 TSI","Violet","56789-H-6"],["c5","Hyundai","Tucson","suv",2022,"1.6 CRDi","Noir","67890-E-1"],["c6","Dacia","Duster","suv",2017,"1.5 dCi","Orange","11223-B-6"],["c7","Toyota","Hilux","pickup",2015,"2.5 D-4D","Argent","22334-A-8"],["c7","Citroën","Berlingo","mpv",2019,"1.6 HDi","Blanc","33445-D-6"],["c8","Fiat","500","hatchback",2020,"1.2","Jaune","44556-H-1"],["c9","Mercedes-Benz","C-Class","sedan",2014,"2.2 CDI","Argent","55667-A-6"],["c10","Kia","Sportage","suv",2021,"1.6 CRDi","Vert","66778-B-40"]]
  .map((v,i)=>({id:"v"+(i+1),cid:v[0],make:v[1],model:v[2],body:v[3],year:v[4],gen:"",engine:v[5],fuel:/dCi|CRDi|HDi|CDI|D-4D/.test(v[5])?"Diesel":"Essence",color:v[6],factory:v[6],wrap:"Origine",plate:v[7],vin:"DEMO0000000000"+String(i+1).padStart(3,"0"),first:v[4]+"-03-15",photos:[]}));
 cars[4].factory="Blanc";cars[4].wrap="Film covering";
 const P=(id,ref,name,brand,sup,buy,sell,qty,min)=>({id,ref,name,brand,sup,buy,sell,qty,min});
 const parts=[P("p1","DEMO-FH-01","Filtre à huile","Purflux","Fournisseur démo A",35,60,24,6),P("p2","DEMO-FA-02","Filtre à air","Mann","Fournisseur démo A",60,110,12,5),P("p3","DEMO-HM-5W30","Huile moteur 5W30 (5 L)","Total","Fournisseur démo B",260,380,9,4),P("p4","DEMO-PF-04","Plaquettes de frein avant","Bosch","Fournisseur démo B",180,320,3,4),P("p5","DEMO-BT-70","Batterie 70 Ah","Varta","Fournisseur démo C",750,1000,2,2),P("p6","DEMO-BG-06","Bougie de préchauffage","NGK","Fournisseur démo C",90,160,16,4),P("p7","DEMO-LR-07","Liquide de refroidissement (5 L)","Motul","Fournisseur démo B",90,150,7,3),P("p8","DEMO-CR-08","Capteur de roue ABS","Valeo","Fournisseur démo A",220,360,1,2)];
 const R=(id,vid,st,d,km,complaint,codes,work,labor,used,tech)=>({id,vid,status:st,date:ago(d),km,complaint,codes,diag:"",work,labor,tech,photos:[],parts:used.map(([pid,q])=>{const p=parts.find(x=>x.id===pid);return{pid,name:p.name,ref:p.ref,q,price:p.sell}})});
 const rep=[R("R-1001","v1","Livrée",96,148200,"Vidange périodique","","Vidange + filtres",150,[["p3",1],["p1",1],["p2",1]],"Youssef B."),R("R-1002","v3","Livrée",41,86400,"Voyant moteur allumé","P0401 Vanne EGR : débit insuffisant","Nettoyage vanne EGR",300,[],"Karim A."),R("R-1003","v4","Terminée",12,64300,"Bruit au freinage","","Remplacement plaquettes avant",200,[["p4",1]],"Youssef B."),R("R-1004","v6","Terminée",5,39800,"Démarrage difficile","P0562 Tension batterie trop basse","Batterie remplacée",150,[["p5",1]],"Karim A."),R("R-1005","v7","En cours",1,132500,"Démarrage à froid difficile","P0380 Bougies de préchauffage : circuit","",250,[["p6",4]],"Karim A."),R("R-1006","v11","En attente de pièces",2,201000,"Voyant ABS","C0035 Capteur de roue avant gauche","",200,[],"Youssef B."),R("R-1007","v5","Ouverte",0,52100,"Perte de puissance","P0299 Turbo : pression insuffisante","",0,[],"")];
 return{garage:{name:"Car Diagnostic Safi",city:"Safi, Maroc",phone:"",logo:""},customers:cu,cars,parts,repairs:rep,next:1008,
  staff:[{id:"e1",name:"Imad (gérant)",role:"Gérant",active:true},{id:"e2",name:"Youssef B.",role:"Mécanicien",active:true},{id:"e3",name:"Karim A.",role:"Mécanicien",active:true}],log:[{at:new Date(Date.now()-864e5).toISOString(),who:"Youssef B.",what:"Réparation R-1006 en attente de pièces"}]};
}
const KEY="diagsafi-demo-v1";
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}D=D||seed();
let me=null,view=["home"],term="",draft=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast("Mémoire du téléphone pleine : photo non conservée après fermeture.")}};
const log=what=>{D.log.unshift({at:new Date().toISOString(),who:me.name,what});D.log=D.log.slice(0,100)};
const boss=()=>me.role==="Gérant";
const by=(l,id)=>D[l].find(x=>x.id===id);
const cname=v=>by("customers",v.cid)?.name||"—";
const sumParts=r=>r.parts.reduce((a,p)=>a+p.q*p.price,0), total=r=>sumParts(r)+(+r.labor||0);
const low=()=>D.parts.filter(p=>p.qty<=p.min);
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}
function go(...v){view=v;term="";draft=null;render();scrollTo(0,0)}
const badge=s=>`<span class="bd ${SCLS[s]}">${esc(s)}</span>`;
const logo=()=>D.garage.logo?`<img class="logo" src="${D.garage.logo}" alt="Logo">`:`<span class="logo">${esc(D.garage.name[0]||"G")}</span>`;
const ICON={home:'<path d="M3 11l9-7 9 7v9H3z"/>',clients:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 7"/>',cars:'<path d="M3 17v-4l2-6h14l2 6v4zM5 17v2M19 17v2M3 12h18"/>',repairs:'<path d="M14 6a4 4 0 005 5l-9 9a2 2 0 01-3-3l9-9z"/>',stock:'<path d="M3 8l9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4M12 12v9"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
const NAV=[["home","Accueil"],["clients","Clients"],["cars","Véhicules"],["repairs","Ateliers"],["stock","Stock"],["more","Plus"]];
const TAB={client:"clients",clientForm:"clients",car:"cars",carForm:"cars",repair:"repairs",repairForm:"repairs",report:"repairs",partForm:"stock"};

/* ---------- forms ---------- */
const F=(id,label,val="",o={})=>`<label for="${id}">${label}</label>`+(o.opts?`<select id="${id}" name="${id}">${o.opts.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${a==val?"selected":""}>${esc(b)}</option>`}).join("")}</select>`:o.area?`<textarea id="${id}" name="${id}" rows="3">${esc(val)}</textarea>`:`<input id="${id}" name="${id}" type="${o.type||"text"}" value="${esc(val)}" ${o.req?"required":""} ${o.list?`list="${o.list}"`:""} ${o.type==="number"?'min="0" step="any" inputmode="decimal"':""}>`);
const vals=f=>Object.fromEntries([...new FormData(f)].filter(([,v])=>typeof v==="string").map(([k,v])=>[k,v.trim()]));
function onSubmit(fn){$("#form").onsubmit=e=>{e.preventDefault();fn(vals(e.target))}}
async function shrink(file,max=700){const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const r=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*r);c.height=Math.round(i.height*r);c.getContext("2d").drawImage(i,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.72)}finally{URL.revokeObjectURL(u)}}
async function guessColor(url){const i=new Image();i.src=url;await i.decode();const c=document.createElement("canvas");c.width=c.height=40;const x=c.getContext("2d");x.drawImage(i,i.width*.25,i.height*.35,i.width*.5,i.height*.35,0,0,40,40);const d=x.getImageData(0,0,40,40).data,n={};
 for(let p=0;p<d.length;p+=4){let best,m=1e9;for(const[k,h]of Object.entries(COLORS)){const v=parseInt(h.slice(1),16),s=(d[p]-(v>>16))**2+(d[p+1]-(v>>8&255))**2+(d[p+2]-(v&255))**2;if(s<m){m=s;best=k}}n[best]=(n[best]||0)+1}
 return Object.entries(n).sort((a,b)=>b[1]-a[1])[0][0]}

/* ---------- views ---------- */
const head=(t,back,extra="")=>`${back?`<button class="back" data-go="${back}">← Retour</button>`:""}<div class="h"><h1>${t}</h1>${extra}</div>`;
const carCard=v=>`<button class="card car" data-go="car:${v.id}">${art(v.body,v.color)}<b>${esc(v.make)} ${esc(v.model)}</b><span class="mut">${esc(v.year)} · ${esc(cname(v))}</span><span class="plate">${esc(v.plate)}</span></button>`;
const repRow=r=>{const v=by("cars",r.vid);return`<button class="card row" data-go="repair:${r.id}">${art(v.body,v.color)}<span class="gr"><b>${esc(v.make)} ${esc(v.model)} · ${esc(v.plate)}</b><span class="mut">${r.id} · ${fd(r.date)} · ${esc(cname(v))}</span>${badge(r.status)}</span></button>`};
const none=t=>`<p class="mut">${t}</p>`;
const V={
 home(){const act=D.repairs.filter(r=>!done(r)),fin=D.repairs.filter(done),val=D.parts.reduce((a,p)=>a+p.qty*p.buy,0);
  const k=(n,l,g)=>`<button class="kpi" data-go="${g}"><b>${n}</b><span>${l}</span></button>`;
  return`<div class="h"><h1>Bonjour, ${esc(me.name.split(" ")[0])}</h1></div><div class="kpis">${k(D.cars.length,"Véhicules","cars")}${k(act.length,"Réparations en cours","repairs")}${k(fin.length,"Réparations terminées","repairs")}${k(D.customers.length,"Clients","clients")}</div>
  ${low().length?`<section class="alert"><b>⚠ ${low().length} article(s) en stock bas</b>${low().map(p=>`<div>${esc(p.name)} : ${p.qty} restant(s)</div>`).join("")}<button data-go="stock">Voir le stock</button></section>`:""}
  ${D.repairs.some(r=>r.status==="En attente de pièces")?`<section class="alert info"><b>${D.repairs.filter(r=>r.status==="En attente de pièces").length} véhicule(s) en attente de pièces</b></section>`:""}
  <div class="row2"><button class="pri" data-go="clientForm">+ Client</button><button class="pri" data-go="carForm">+ Véhicule</button><button class="pri" data-go="repairForm">+ Réparation</button></div>
  <h3>Ateliers en cours</h3><div class="grid">${act.map(repRow).join("")||none("Aucune réparation en cours.")}</div>
  <h3>Stock</h3><div class="card">${D.parts.length} références · ${D.parts.reduce((a,p)=>a+p.qty,0)} unités${boss()?` · valeur d'achat ${dh(val)}`:""}</div>
  <h3>Activité récente</h3><div class="card">${D.log.slice(0,6).map(l=>`<div class="kv"><span>${esc(l.what)}</span><span class="mut">${esc(l.who)}</span></div>`).join("")||none("Rien pour le moment.")}</div>`},
 list(kind){const cfg={clients:["Clients","clientForm","Nom ou téléphone",()=>D.customers.filter(c=>norm(c.name+c.phone).includes(norm(term))).map(c=>`<button class="card row" data-go="client:${c.id}"><span class="av">${esc(c.name[0])}</span><span class="gr"><b>${esc(c.name)}</b><span class="mut">${esc(c.phone)} · ${D.cars.filter(v=>v.cid===c.id).length} véhicule(s)</span></span></button>`)],
   cars:["Véhicules","carForm","Matricule, VIN, modèle, client",()=>D.cars.filter(v=>norm([v.plate,v.vin,v.make,v.model,cname(v)].join()).includes(norm(term))).map(carCard)],
   repairs:["Réparations","repairForm","Matricule, client, n°",()=>[...D.repairs].reverse().filter(r=>{const v=by("cars",r.vid);return norm([r.id,v.plate,v.model,cname(v),r.status].join()).includes(norm(term))}).map(repRow)]}[kind];
  V.items=cfg[3];return head(cfg[0],"",`<button class="pri" data-go="${cfg[1]}">+ Ajouter</button>`)+`<input id="q" placeholder="${cfg[2]}" aria-label="Rechercher"><div id="items" class="grid">${cfg[3]().join("")||none("Aucun résultat.")}</div>`},
 clients(){return V.list("clients")},cars(){return V.list("cars")},repairs(){return V.list("repairs")},
 client(id){const c=by("customers",id),cars=D.cars.filter(v=>v.cid===id),rs=D.repairs.filter(r=>cars.some(v=>v.id===r.vid)).reverse();
  return head(esc(c.name),"clients",`<button data-go="clientForm:${id}">Modifier</button>`)+`<div class="card"><div class="kv"><span class="mut">Téléphone</span><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></div><div class="kv"><span class="mut">Ville</span><span>${esc(c.city)||"—"}</span></div><div class="kv"><span class="mut">Note</span><span>${esc(c.note)||"—"}</span></div></div><h3>Véhicules</h3><div class="grid">${cars.map(carCard).join("")||none("Aucun véhicule.")}</div><button class="pri" data-go="carForm::${id}">+ Ajouter un véhicule</button><h3>Historique des services</h3><div class="grid">${rs.map(repRow).join("")||none("Aucun service.")}</div>`},
 clientForm(id){const c=id?by("customers",id):{city:"Safi"};setTimeout(()=>onSubmit(d=>{if(id)Object.assign(c,d);else{id="c"+uid();D.customers.push({id,...d})}log("Client enregistré : "+d.name);save();go("client",id)}));
  return head(id?"Modifier le client":"Nouveau client","clients")+`<form id="form" class="card">${F("name","Nom complet",c.name,{req:1})}${F("phone","Téléphone",c.phone,{req:1,type:"tel"})}${F("city","Ville",c.city)}${F("note","Note",c.note,{area:1})}<button class="pri wide">Enregistrer</button></form>`},
 car(id){const v=by("cars",id),c=by("customers",v.cid),rs=D.repairs.filter(r=>r.vid===id).reverse(),kv=(a,b)=>`<div class="kv"><span class="mut">${a}</span><span>${esc(b)||"—"}</span></div>`;
  return head(`${esc(v.make)} ${esc(v.model)}`,"cars",`<button data-go="carForm:${id}">Modifier</button>`)+`<section class="hero">${art(v.body,v.color)}<span class="plate">${esc(v.plate)}</span><small>Illustration générique (${esc(BODIES[v.body]||"")}) à la couleur actuelle. Elle ne représente pas la finition exacte.</small></section>
  <div class="card">${kv("Année",v.year)}${kv("Génération",v.gen)}${kv("Motorisation",v.engine)}${kv("Carburant",v.fuel)}${kv("VIN / châssis",v.vin)}${kv("1re mise en circulation",v.first?fd(v.first):"")}${kv("Couleur d'origine",v.factory)}${kv("Couleur actuelle",v.color)}${kv("Peinture / covering",v.wrap)}<div class="kv"><span class="mut">Propriétaire</span><button class="link" data-go="client:${c.id}">${esc(c.name)}</button></div></div>
  ${v.photos.length?`<div class="shots">${v.photos.map(p=>`<img src="${p}" alt="Photo du véhicule">`).join("")}</div>`:""}
  <button class="pri wide" data-go="repairForm::${id}">+ Ouvrir une réparation</button><h3>Historique du véhicule</h3>${rs.map(r=>`<button class="card tl" data-go="repair:${r.id}"><b>${fd(r.date)} · ${esc(r.km)} km</b>${badge(r.status)}<span>${esc(r.work||r.complaint)}</span>${r.parts.length?`<span class="mut">Pièces : ${r.parts.map(p=>`${p.q}× ${esc(p.name)}`).join(", ")}</span>`:""}</button>`).join("")||none("Première visite.")}`},
 carForm(id,cid){const v=id?by("cars",id):{cid:cid||D.customers[0]?.id,color:"Blanc",factory:"Blanc",body:"hatchback",wrap:"Origine",fuel:"Diesel",photos:[]};draft=draft||{photos:[...v.photos]};
  setTimeout(()=>{const f=$("#form"),models=()=>{const l=CARS[f.make.value]||[];$("#models").innerHTML=l.map(m=>`<option value="${esc(m[0])}">`).join("")};models();f.make.addEventListener("input",models);
   const prev=()=>$("#prev").innerHTML=art(f.body.value,f.color.value);f.model.addEventListener("change",()=>{const m=(CARS[f.make.value]||[]).find(x=>norm(x[0])===norm(f.model.value));if(m&&SHAPE[m[1]]){f.body.value=m[1];prev()}});f.body.onchange=f.color.onchange=prev;
   $("#ph").onchange=async e=>{try{for(const file of e.target.files)draft.photos.push(await shrink(file));const g=await guessColor(draft.photos.at(-1));$("#guess").innerHTML=`Couleur estimée d'après la photo : <b>${g}</b> <button type="button" id="useg">Confirmer</button>`;$("#useg").onclick=()=>{f.color.value=g;prev();$("#guess").textContent="Couleur confirmée : "+g};$("#thumbs").innerHTML=draft.photos.map(p=>`<img src="${p}" alt="Photo">`).join("")}catch(err){toast("Photo illisible.")}};
   onSubmit(d=>{delete d.ph;d.plate=d.plate.toUpperCase();d.vin=d.vin.toUpperCase();if(D.cars.some(x=>x.id!==id&&norm(x.plate)===norm(d.plate)))return toast("Ce matricule existe déjà.");d.photos=draft.photos.slice(-4);if(id)Object.assign(v,d);else{id="v"+uid();D.cars.push({id,...d})}log("Véhicule enregistré : "+d.plate);save();go("car",id)})});
  return head(id?"Modifier le véhicule":"Nouveau véhicule","cars")+`<form id="form" class="card"><div id="prev">${art(v.body,v.color)}</div>${F("cid","Client",v.cid,{opts:D.customers.map(c=>[c.id,c.name])})}${F("plate","Matricule",v.plate,{req:1})}${F("make","Marque",v.make,{req:1,list:"makes"})}${F("model","Modèle",v.model,{req:1,list:"models"})}<datalist id="makes">${Object.keys(CARS).map(m=>`<option value="${esc(m)}">`).join("")}</datalist><datalist id="models"></datalist>
   ${F("year","Année",v.year,{type:"number"})}${F("gen","Génération (si connue)",v.gen)}${F("body","Carrosserie",v.body,{opts:Object.entries(BODIES)})}${F("engine","Motorisation / finition",v.engine)}${F("fuel","Carburant",v.fuel,{opts:["Diesel","Essence","Hybride","Électrique","GPL"]})}${F("vin","VIN / numéro de châssis",v.vin)}${F("first","1re mise en circulation (carte grise)",v.first,{type:"date"})}${F("factory","Couleur d'origine",v.factory,{opts:Object.keys(COLORS)})}${F("color","Couleur actuelle",v.color,{opts:Object.keys(COLORS)})}${F("wrap","Peinture / covering",v.wrap,{opts:["Origine","Repeint","Film covering"]})}
   <label for="ph">Photos du véhicule</label><input id="ph" type="file" accept="image/*" multiple><p id="guess" class="mut"></p><div id="thumbs" class="shots">${draft.photos.map(p=>`<img src="${p}" alt="Photo">`).join("")}</div><button class="pri wide">Enregistrer</button></form>`},
 repairForm(id,vid){const r=id?by("repairs",id):{vid:vid||D.cars[0]?.id,date:today(),labor:"",tech:me.role==="Mécanicien"?me.name:""};
  setTimeout(()=>onSubmit(d=>{if(id)Object.assign(r,d);else{id="R-"+D.next++;D.repairs.push({id,status:"Ouverte",parts:[],photos:[],work:"",diag:"",codes:"",...d})}log("Réparation enregistrée : "+id);save();go("repair",id)}));
  return head(id?"Modifier "+id:"Nouvelle réparation","repairs")+`<form id="form" class="card">${F("vid","Véhicule",r.vid,{opts:D.cars.map(v=>[v.id,`${v.plate} · ${v.make} ${v.model}`])})}${F("date","Date",r.date,{type:"date",req:1})}${F("km","Kilométrage",r.km,{type:"number",req:1})}${F("complaint","Problème signalé par le client",r.complaint,{area:1})}${F("codes","Codes défaut",r.codes,{area:1})}${F("diag","Observations du diagnostic",r.diag,{area:1})}${F("work","Travaux effectués",r.work,{area:1})}${F("labor","Main-d'œuvre (DH)",r.labor,{type:"number"})}${F("tech","Technicien",r.tech,{opts:[["","— À affecter —"],...D.staff.filter(s=>s.active).map(s=>[s.name,s.name])]})}<button class="pri wide">Enregistrer</button></form>`},
 repair(id){const r=by("repairs",id),v=by("cars",r.vid),lock=done(r),kv=(a,b)=>`<div class="kv col"><span class="mut">${a}</span><span>${esc(b)||"—"}</span></div>`;
  setTimeout(()=>{if(lock)return;$("#st").onchange=e=>{r.status=e.target.value;log(`${id} → ${r.status}`);save();render()};
   const f=$("#addp");f&&(f.onsubmit=e=>{e.preventDefault();const p=by("parts",f.pid.value),q=Math.floor(+f.q.value);if(!(q>0))return;if(q>p.qty)return toast(`Stock insuffisant : ${p.qty} disponible(s).`);p.qty-=q;const l=r.parts.find(x=>x.pid===p.id);l?l.q+=q:r.parts.push({pid:p.id,name:p.name,ref:p.ref,q,price:p.sell});log(`${id} : ${q}× ${p.name}`);save();render()});
   $("#rph").onchange=async e=>{try{for(const file of e.target.files)r.photos.push(await shrink(file));r.photos=r.photos.slice(-6);save();render()}catch(err){toast("Photo illisible.")}}});
  return head(id,"repairs",`<button data-go="repairForm:${id}">Modifier</button>`)+`<button class="card row" data-go="car:${v.id}">${art(v.body,v.color)}<span class="gr"><b>${esc(v.make)} ${esc(v.model)}</b><span class="plate">${esc(v.plate)}</span><span class="mut">${esc(cname(v))}</span></span></button>
  <div class="card"><label for="st">Statut</label>${lock?badge(r.status):`<select id="st">${STAT.map(s=>`<option ${s===r.status?"selected":""}>${s}</option>`).join("")}</select>`}${kv("Date et kilométrage",fd(r.date)+" · "+r.km+" km")}${kv("Problème signalé",r.complaint)}${kv("Codes défaut",r.codes)}${kv("Diagnostic",r.diag)}${kv("Travaux effectués",r.work)}${kv("Technicien",r.tech)}</div>
  <h3>Pièces et produits</h3><div class="card">${r.parts.map((p,i)=>`<div class="kv"><span>${p.q}× ${esc(p.name)}<br><small class="mut">${esc(p.ref)}</small></span><span>${dh(p.q*p.price)} ${lock?"":`<button class="x" data-rm="${i}" aria-label="Retirer">✕</button>`}</span></div>`).join("")||none("Aucune pièce.")}${lock?"":`<form id="addp" class="add"><select name="pid" aria-label="Article">${D.parts.map(p=>`<option value="${p.id}">${esc(p.name)} (${p.qty}) · ${dh(p.sell)}</option>`).join("")}</select><input name="q" type="number" min="1" value="1" aria-label="Quantité"><button class="pri">Ajouter</button></form>`}
  <div class="kv"><span>Main-d'œuvre</span><span>${dh(r.labor)}</span></div><div class="kv tot"><span>Total</span><span>${dh(total(r))}</span></div></div>
  <h3>Photos</h3><div class="shots">${r.photos.map(p=>`<img src="${p}" alt="Photo">`).join("")}</div>${lock?"":`<input id="rph" type="file" accept="image/*" multiple aria-label="Ajouter des photos">`}
  ${lock?`<button class="wide" data-act="reopen:${id}">Rouvrir la réparation</button>`:`<button class="pri wide" data-act="finish:${id}">✓ Terminer la réparation</button>`}<button class="wide dark" data-go="report:${id}">Rapport client (PDF)</button>`},
 report(id){const r=by("repairs",id),v=by("cars",r.vid),c=by("customers",v.cid);
  return head("Rapport","repair:"+id)+`<div class="paper"><div class="row">${logo()}<span class="gr"><b>${esc(D.garage.name)}</b><span>${esc(D.garage.city)} ${esc(D.garage.phone)}</span></span></div><h2>RAPPORT D'INTERVENTION ${id}</h2><p>Date : ${fd(r.date)} · Kilométrage : ${esc(r.km)} km<br>Technicien : ${esc(r.tech)||"—"} · Statut : ${esc(r.status)}</p><h3>Client</h3><p>${esc(c.name)} · ${esc(c.phone)}</p><h3>Véhicule</h3><p>${esc(v.make)} ${esc(v.model)} ${esc(v.year)} · ${esc(v.engine)}<br>Matricule : ${esc(v.plate)}<br>VIN : ${esc(v.vin)||"—"}</p>${[["Problème signalé",r.complaint],["Codes défaut",r.codes],["Diagnostic",r.diag],["Travaux effectués",r.work]].map(([h,t])=>`<h3>${h}</h3><p class="pre">${esc(t)||"—"}</p>`).join("")}<h3>Pièces et main-d'œuvre</h3>${r.parts.map(p=>`<div class="kv"><span>${p.q}× ${esc(p.name)} (${esc(p.ref)})</span><span>${dh(p.q*p.price)}</span></div>`).join("")}<div class="kv"><span>Main-d'œuvre</span><span>${dh(r.labor)}</span></div><div class="kv tot"><span>Total</span><span>${dh(total(r))}</span></div><p class="mut">Document de démonstration : données fictives.</p></div><button class="pri wide" data-act="pdf:${id}">Enregistrer le PDF</button><p id="pdfmsg" class="mut"></p>`},
 stock(){V.items=()=>D.parts.filter(p=>norm(p.name+p.ref+p.brand+p.sup).includes(norm(term))).map(p=>`<div class="card ${p.qty<=p.min?"lowc":""}"><div class="row"><span class="gr"><b>${esc(p.name)}</b><span class="mut">${esc(p.ref)} · ${esc(p.brand)} · ${esc(p.sup)}</span><span>Vente ${dh(p.sell)}${boss()?` · Achat ${dh(p.buy)}`:""}</span></span><span class="qty">${p.qty}</span></div>${p.qty<=p.min?`<span class="bd w">Stock bas (seuil ${p.min})</span>`:""}${boss()?`<div class="row2"><button data-act="qty:${p.id}:-1">− 1</button><button data-act="qty:${p.id}:1">+ 1</button><button data-go="partForm:${p.id}">Modifier</button></div>`:""}</div>`);
  return head("Stock","",boss()?`<button class="pri" data-go="partForm">+ Ajouter</button>`:"")+`<input id="q" placeholder="Article, référence, marque, fournisseur" aria-label="Rechercher"><div id="items" class="grid">${V.items().join("")}</div>`},
 partForm(id){if(!boss())return none("Réservé au gérant.");const p=id?by("parts",id):{qty:0,min:2};setTimeout(()=>onSubmit(d=>{for(const k of["buy","sell","qty","min"])d[k]=+d[k]||0;if(id)Object.assign(p,d);else D.parts.push({id:"p"+uid(),...d});log("Stock mis à jour : "+d.name);save();go("stock")}));
  return head(id?"Modifier l'article":"Nouvel article","stock")+`<form id="form" class="card">${F("name","Désignation",p.name,{req:1})}${F("ref","Référence",p.ref,{req:1})}${F("brand","Marque",p.brand)}${F("sup","Fournisseur",p.sup)}${F("buy","Prix d'achat (DH)",p.buy,{type:"number"})}${F("sell","Prix de vente (DH)",p.sell,{type:"number",req:1})}${F("qty","Quantité",p.qty,{type:"number"})}${F("min","Seuil d'alerte",p.min,{type:"number"})}<button class="pri wide">Enregistrer</button></form>`},
 more(){setTimeout(()=>{if(!boss())return;onSubmit(d=>{delete d.logo;Object.assign(D.garage,d);save();render();toast("Garage enregistré.")});
   $("#lg").onchange=async e=>{try{D.garage.logo=await shrink(e.target.files[0],240);save();render()}catch(err){toast("Image illisible.")}};
   $("#emp").onsubmit=e=>{e.preventDefault();const d=vals(e.target);D.staff.push({id:"e"+uid(),active:true,...d});log("Employé ajouté : "+d.name);save();render()}});
  return head("Plus","")+(boss()?`<h3>Mon garage</h3><form id="form" class="card">${F("name","Nom du garage",D.garage.name,{req:1})}${F("city","Ville / adresse",D.garage.city)}${F("phone","Téléphone",D.garage.phone)}<label for="lg">Logo</label><input id="lg" type="file" accept="image/*">${D.garage.logo?logo():""}<button class="pri wide">Enregistrer</button></form>
  <h3>Équipe</h3><div class="card">${D.staff.map(s=>`<div class="kv"><span>${esc(s.name)}<br><small class="mut">${s.role}${s.active?"":" · bloqué"}</small></span>${s.id==="e1"?"":`<button data-act="block:${s.id}">${s.active?"Bloquer":"Réactiver"}</button>`}</div>`).join("")}<form id="emp">${F("name","Nouvel employé","",{req:1})}${F("role","Rôle","Mécanicien",{opts:["Mécanicien","Gérant"]})}<button class="pri wide">Ajouter</button></form><p class="mut">Démo : les profils n'ont pas de mot de passe. L'application réelle utilise une connexion sécurisée.</p></div>
  <h3>Journal d'activité</h3><div class="card">${D.log.slice(0,30).map(l=>`<div class="kv"><span>${esc(l.what)}</span><span class="mut">${esc(l.who)}</span></div>`).join("")}</div><button class="wide" data-act="reset">Réinitialiser la démo</button>`:"")+`<button class="wide" data-act="out">Changer de profil</button><p class="mut">Liste des marques et modèles : VehiclesDB (vehiclesdb.com), licence CC BY 4.0, extrait adapté. Illustrations : dessins génériques originaux.</p>`}
};

/* ---------- PDF ---------- */
function makePDF(r){
 const v=by("cars",r.vid),c=by("customers",v.cid),p=new jspdf.jsPDF();let y=16;
 const need=h=>{if(y+h>285){p.addPage();y=18}};
 const line=(t,s=10,b=false,x=15)=>{p.setFont("helvetica",b?"bold":"normal");p.setFontSize(s);for(const l of p.splitTextToSize(String(t).replace(/[^\x09\x0a\x20-\xff’œŒ€–—…]/g,"?"),195-x)){need(s*.5);p.text(l,x,y);y+=s*.5}};
 const row=(a,b,bold)=>{need(6);p.setFont("helvetica",bold?"bold":"normal");p.setFontSize(bold?13:10);const l=p.splitTextToSize(a,140);p.text(l,15,y);p.text(b,195,y,{align:"right"});y+=l.length*5+1};
 let x=15;if(D.garage.logo){p.addImage(D.garage.logo,"JPEG",15,10,20,20);x=40}
 line(D.garage.name,15,true,x);line([D.garage.city,D.garage.phone].filter(Boolean).join(" · "),9,false,x);y=Math.max(y+4,36);p.setDrawColor(37,99,235);p.setLineWidth(1);p.line(15,y,195,y);y+=9;
 line("RAPPORT D'INTERVENTION "+r.id,16,true);line(`Date : ${fd(r.date)}    Kilométrage : ${r.km} km`);line(`Technicien : ${r.tech||"-"}    Statut : ${r.status}`);y+=3;
 const h=t=>{y+=3;need(14);line(t,12,true);y+=1};
 h("Client");line(`${c.name}  ${c.phone}`);h("Véhicule");line(`${v.make} ${v.model} ${v.year||""}  ${v.engine||""}`);line(`Matricule : ${v.plate}    VIN : ${v.vin||"-"}`);
 for(const[t,s]of[["Problème signalé",r.complaint],["Codes défaut",r.codes],["Diagnostic",r.diag],["Travaux effectués",r.work]]){h(t);line(s||"-")}
 h("Pièces et main-d'œuvre");r.parts.forEach(q=>row(`${q.q} x ${q.name} (${q.ref})`,dh(q.q*q.price)));row("Main-d'œuvre",dh(r.labor));y+=2;row("TOTAL",dh(total(r)),true);
 y+=8;line("Document de démonstration : données fictives.",8);return p;
}
async function savePDF(id){
 const msg=$("#pdfmsg");try{const blob=makePDF(by("repairs",id)).output("blob"),name=`Rapport-${id}.pdf`;
  if(window.nativePDF){await window.nativePDF(blob,name);msg.textContent="PDF prêt : "+name;return}
  const dl=window.claude?await window.claude.use("downloads"):null;
  if(dl){await dl.save({filename:name,data:blob});msg.textContent="PDF enregistré."}
  else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();msg.textContent="PDF créé : "+name}
 }catch(e){console.error(e);msg.textContent="Le PDF n'a pas été enregistré ("+(e?.code||e?.message||"refusé")+"). Le rapport reste affiché ci-dessus."}
}

/* ---------- shell ---------- */
let armed="";
const ACT={
 finish(id){const r=by("repairs",id);if(!r.work)return toast("Indiquez d'abord les travaux effectués (bouton Modifier).");r.status="Terminée";log(id+" terminée");save();render();toast("Réparation ajoutée à l'historique du véhicule.")},
 reopen(id){by("repairs",id).status="En cours";log(id+" rouverte");save();render()},
 qty(id,n){const p=by("parts",id);p.qty=Math.max(0,p.qty+ +n);log(`Stock ${p.name} : ${p.qty}`);save();$("#items").innerHTML=V.items().join("")},
 block(id){const s=by("staff",id);s.active=!s.active;save();render()},
 pdf:savePDF,
 reset(){if(armed!=="reset"){armed="reset";return toast("Touchez encore une fois pour tout réinitialiser.")}armed="";D=seed();save();me=D.staff[0];go("home")},
 out(){me=null;render()}
};
document.addEventListener("click",e=>{const t=e.target.closest("[data-go],[data-act],[data-rm],[data-user]");if(!t)return;
 if(t.dataset.user){me=by("staff",t.dataset.user);return go("home")}
 if(t.dataset.go!==undefined){const[a,b,c]=t.dataset.go.split(":");return go(a,b||undefined,c)}
 if(t.dataset.rm!==undefined){const r=by("repairs",view[1]),[l]=r.parts.splice(+t.dataset.rm,1),p=by("parts",l.pid);if(p)p.qty+=l.q;save();return render()}
 const[a,...b]=t.dataset.act.split(":");ACT[a](...b)});
document.addEventListener("input",e=>{if(e.target.id==="q"){term=e.target.value;$("#items").innerHTML=V.items().join("")||none("Aucun résultat.")}});
function render(){
 if(!me){app.innerHTML=`<div class="login">${logo()}<h1>${esc(D.garage.name)}</h1><p>Gestion d'atelier automobile</p><p class="tag">MODE DÉMONSTRATION · données fictives</p>${D.staff.filter(s=>s.active).map(s=>`<button class="${s.role==="Gérant"?"pri":""} wide" data-user="${s.id}">Entrer : ${esc(s.name)} <small>${s.role}</small></button>`).join("")}</div>`;return}
 const tab=TAB[view[0]]||view[0];
 app.innerHTML=`<aside><div class="brand">${logo()}<b>${esc(D.garage.name)}</b></div><nav>${NAV.map(([k,l])=>`<button class="${k===tab?"on":""}" data-go="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><span>${l}</span></button>`).join("")}</nav></aside><main><div class="top">${logo()}<b>${esc(D.garage.name)}</b><span class="tag">DÉMO</span></div>${V[view[0]](view[1],view[2])}</main>`;
}
window.goBack=()=>{if(!me||view[0]==="home")return false;const b=$(".back");b?b.click():go("home");return true};
render();
