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

/* Generic, original side-view drawings (not any real model), painted in the car's current colour. Never a plate. */
const SHAPE={
 hatchback:["M24 132C20 120 20 100 26 90C30 76 36 64 46 56C60 40 78 34 102 32C142 28 190 29 214 36C236 44 258 58 274 70C308 74 346 80 366 90C378 97 382 106 382 116C382 127 378 132 370 132","M60 68C70 50 84 41 106 40C140 37 186 38 208 44C224 51 240 61 254 71L60 73Z",[132,196]],
 sedan:["M22 132C18 118 18 98 28 89C44 82 68 80 88 76C110 57 134 40 166 37C196 34 222 38 242 48L280 71C312 75 350 81 368 91C381 99 384 111 382 122C381 130 378 132 370 132","M106 73C124 55 142 45 170 43C196 42 216 44 234 53L262 72Z",[150,208]],
 suv:["M22 132C18 116 17 82 25 62C29 44 36 30 54 27C102 20 182 20 218 27C238 35 258 52 274 63C312 67 348 73 368 82C381 90 384 102 384 116C384 128 380 132 370 132","M40 60C43 44 50 36 64 34C108 30 176 30 210 36C227 44 242 54 256 64L40 68Z",[130,196]],
 wagon:["M20 132C17 115 18 90 24 76C30 56 40 36 60 32C112 27 182 28 216 36C238 45 258 58 274 70C308 74 346 80 366 90C378 97 382 106 382 116C382 127 378 132 370 132","M42 66C50 48 58 41 72 40C118 36 184 37 210 44C226 51 240 61 254 71L42 72Z",[128,192]],
 mpv:["M22 132C18 110 18 60 26 40C32 21 50 18 94 17C152 15 196 18 222 28C250 42 278 60 298 70C332 76 358 83 372 94C382 103 384 112 382 122C381 130 378 132 370 132","M38 62L43 36C49 27 68 26 100 26C150 25 190 27 214 35C234 44 254 56 270 70L38 70Z",[130,200]],
 van:["M22 132L20 32C21 19 30 16 46 16L248 16C266 18 277 27 287 41L312 68C342 74 366 82 375 96C382 106 384 118 380 126C378 131 375 132 370 132","M222 27L250 28C262 30 269 36 277 47L291 66L222 67Z",[140,214]],
 pickup:["M20 132L20 82C21 76 28 75 40 75L150 75L156 38C159 29 168 27 182 27L232 28C249 32 260 45 281 68C316 72 350 77 370 87C382 95 384 109 382 122C381 130 378 132 370 132","M166 66L169 40C171 35 177 35 186 35L229 36C241 40 252 52 265 67Z",[158,212]],
 coupe:["M24 132C20 118 20 100 30 90C50 80 74 78 96 69C130 46 160 37 194 39C224 41 248 56 274 75C312 79 350 86 370 96C382 104 384 114 382 122C381 130 378 132 370 132","M112 72C134 55 158 46 192 46C216 47 234 58 252 74Z",[150,190]]};
SHAPE.convertible=SHAPE.roadster=SHAPE.coupe;
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".55" stop-color="#fff" stop-opacity=".32"/><stop offset=".66" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9cfe0"/><stop offset=".45" stop-color="#4a6075"/><stop offset=".55" stop-color="#7d97ad"/><stop offset="1" stop-color="#1d2a36"/></linearGradient>
<radialGradient id="rim" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#b9c0c9"/><stop offset="1" stop-color="#6b737e"/></radialGradient>
<radialGradient id="shade"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs></svg>`);
function wheel(x){let spk="";for(let i=0;i<5;i++)spk+=`<path d="M-3.5 -5L-5.5 -19L5.5 -19L3.5 -5Z" fill="url(#rim)" transform="rotate(${i*72})"/>`;
 return `<g transform="translate(${x} 132)"><circle r="31" fill="#121417"/><circle r="26.5" fill="none" stroke="#2c3036" stroke-width="2"/><circle r="21.5" fill="#2a2f36" stroke="#d4d9e0" stroke-width="2.5"/>${spk}<circle r="6.5" fill="url(#rim)" stroke="#59616c"/><circle r="2" fill="#3b424c"/></g>`}
function art(body,color){const s=SHAPE[body]||SHAPE.hatchback,c=COLORS[color]||"#aab2bd",d=s[0]+"L344 132C344 112 328 96 308 96C288 96 272 112 272 132L128 132C128 112 112 96 92 96C72 96 56 112 56 132Z",[p1,p2]=s[2];
 const top=body==="pickup"?80:body==="van"?70:76;
 return `<svg class="art" viewBox="0 0 404 172" role="img" aria-label="Illustration générique ${esc(BODIES[body]||"")} ${esc(color||"")}">
<ellipse cx="200" cy="162" rx="196" ry="10" fill="url(#shade)"/>
<path d="M54 134C54 110 71 92 92 92C113 92 130 110 130 134ZM270 134C270 110 287 92 308 92C329 92 346 110 346 134Z" fill="#0b0c0e"/>
<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#paint)" stroke="#0d1014" stroke-opacity=".45" stroke-width="1.5"/>
<path d="M128 122L272 122L272 132L128 132ZM22 122L57 122L56 132L24 132ZM344 122L381 122C381 130 377 132 370 132L344 132Z" fill="#15181c" opacity=".85"/>
<path d="M54 132C54 110 71 93 92 93C113 93 130 110 130 132M270 132C270 110 287 93 308 93C329 93 346 110 346 132" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="4"/>
<path d="${s[1]}" fill="url(#glass)" stroke="#0d1014" stroke-width="3" stroke-linejoin="round"/>
<path d="M${p2} ${body==="pickup"?37:body==="van"?28:42}L${p2} ${top-6}" stroke="#111418" stroke-width="7"/>
<path d="M${p1} ${top}L${p1} 118Q${p1} 122 ${p1+6} 122L${p2-4} 122M${p2} ${top-4}L${p2} 122L262 122Q272 100 270 ${top}" fill="none" stroke="#000" stroke-opacity=".32" stroke-width="1.3"/>
<path d="M32 ${top+14}C110 ${top+6} 260 ${top+4} 366 ${top+20}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>
<path d="M134 112L268 112" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
<g fill="#e7ebf0" stroke="#000" stroke-opacity=".35"><rect x="${p1+10}" y="${top+10}" width="17" height="4.5" rx="2.2"/><rect x="${p2+10}" y="${top+10}" width="17" height="4.5" rx="2.2"/></g>
<path d="M258 ${top-10}C270 ${top-14} 280 ${top-10} 280 ${top-2}L262 ${top}Z" fill="${c}" stroke="#0d1014" stroke-width="1.5"/>
<path d="M352 ${body==="van"?96:90}C366 ${body==="van"?98:92} 376 100 379 108L358 104Z" fill="#f4fbff" stroke="#5b6875" stroke-width="1.5"/>
<path d="M368 114L381 115L380 122L366 120Z" fill="#111418"/>
<path d="M21 ${body==="van"?70:88}L34 ${body==="van"?70:90}L31 ${body==="van"?100:104}L20 ${body==="van"?102:104}Z" fill="#d5222c" stroke="#7d0f16"/>
${wheel(92)}${wheel(308)}</svg>`;}
const stockOf=v=>PHOTOS[norm(v.make+v.model)]||v.stock||null;
const pic=v=>{const src=v.photos?.length?v.photos.at(-1):stockOf(v)?.src;return src?`<img class="art photo" src="${esc(src)}" alt="Photo ${esc(v.make)} ${esc(v.model)}">`:art(v.body,v.color)};
const caption=v=>{if(v.photos?.length)return"Photo du véhicule";const s=stockOf(v);return s?`Photo du modèle (la couleur et la finition peuvent différer) · ${esc(s.credit)}, Wikimedia Commons`:`Illustration générique à la couleur actuelle (pas de photo disponible pour ce modèle).`};
/* For a model added by the user: look up a real photo online (free licences only). */
const tried=new Set();
async function findPhoto(v){
 if(v.photos?.length||stockOf(v)||tried.has(v.id))return;tried.add(v.id);
 try{const q=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrnamespace:6,gsrlimit:20,gsrsearch:`${v.make} ${v.model} ${v.year||""} filetype:bitmap`,prop:"imageinfo",iiprop:"url|size|mime|extmetadata",iiurlwidth:960});
  let j=await(await fetch("https://commons.wikimedia.org/w/api.php?"+q)).json();
  if(!j.query){q.set("gsrsearch",`${v.make} ${v.model} filetype:bitmap`);j=await(await fetch("https://commons.wikimedia.org/w/api.php?"+q)).json()}
  const hit=Object.values(j.query?.pages||{}).sort((a,b)=>a.index-b.index).find(p=>{const i=p.imageinfo[0];return i.mime==="image/jpeg"&&i.width/i.height>1.25&&i.width/i.height<2.1&&/^(CC BY|CC0|Public domain)/i.test(i.extmetadata?.LicenseShortName?.value||"")&&!/rear|interior|engine|logo|cockpit|heck/i.test(p.title)});
  if(!hit)return;const i=hit.imageinfo[0],m=i.extmetadata,author=(new DOMParser().parseFromString(m.Artist?.value||"","text/html").body.textContent||"").trim().slice(0,60);
  v.stock={src:i.thumburl,credit:`${author||"Wikimedia Commons"} · ${m.LicenseShortName.value}`};save();if(view[0]==="car"&&view[1]===v.id)render();
 }catch(e){console.warn("photo",e)}
}

function seed(){
 const cu=[["Ahmed Alami","0600-000101"],["Sara Idrissi","0600-000102"],["Youssef Tazi","0600-000103"],["Fatima Zahra Bennani","0600-000104"],["Omar Chraibi","0600-000105"],["Khadija Amrani","0600-000106"],["Mehdi Ouazzani","0600-000107"],["Nadia Fassi","0600-000108"],["Rachid Berrada","0600-000109"],["Hind Lahlou","0600-000110"]].map((c,i)=>({id:"c"+(i+1),name:c[0],phone:c[1],city:"Safi",note:""}));
 const cars=[["c1","Dacia","Logan","sedan",2017,"1.5 dCi","Noir","12345-A-6"],["c1","Dacia","Sandero","hatchback",2021,"1.0 TCe","Rouge","23456-B-8"],["c2","Renault","Clio","hatchback",2019,"1.5 dCi","Bleu","34567-D-1"],["c3","Peugeot","208","hatchback",2018,"1.2 PureTech","Argent","45678-A-40"],["c4","Volkswagen","Golf","hatchback",2020,"1.5 TSI","Argent","56789-H-6"],["c5","Hyundai","Tucson","suv",2022,"1.6 CRDi","Gris","67890-E-1"],["c6","Dacia","Duster","suv",2018,"1.5 dCi","Orange","11223-B-6"],["c7","Toyota","Hilux","pickup",2017,"2.4 D-4D","Argent","22334-A-8"],["c7","Citroën","Berlingo","mpv",2019,"1.6 HDi","Blanc","33445-D-6"],["c8","Fiat","500","hatchback",2020,"1.2","Blanc","44556-H-1"],["c9","Mercedes-Benz","C-Class","sedan",2014,"2.2 CDI","Blanc","55667-A-6"],["c10","Kia","Sportage","suv",2021,"1.6 CRDi","Marron","66778-B-40"]]
  .map((v,i)=>({id:"v"+(i+1),cid:v[0],make:v[1],model:v[2],body:v[3],year:v[4],gen:"",engine:v[5],fuel:/dCi|CRDi|HDi|CDI|D-4D/.test(v[5])?"Diesel":"Essence",color:v[6],factory:v[6],wrap:"Origine",plate:v[7],vin:"DEMO0000000000"+String(i+1).padStart(3,"0"),first:v[4]+"-03-15",photos:[]}));
 cars[4].factory="Blanc";cars[4].wrap="Film covering";
 const P=(id,ref,name,brand,sup,buy,sell,qty,min)=>({id,ref,name,brand,sup,buy,sell,qty,min});
 const parts=[P("p1","DEMO-FH-01","Filtre à huile","Purflux","Fournisseur démo A",35,60,24,6),P("p2","DEMO-FA-02","Filtre à air","Mann","Fournisseur démo A",60,110,12,5),P("p3","DEMO-HM-5W30","Huile moteur 5W30 (5 L)","Total","Fournisseur démo B",260,380,9,4),P("p4","DEMO-PF-04","Plaquettes de frein avant","Bosch","Fournisseur démo B",180,320,3,4),P("p5","DEMO-BT-70","Batterie 70 Ah","Varta","Fournisseur démo C",750,1000,2,2),P("p6","DEMO-BG-06","Bougie de préchauffage","NGK","Fournisseur démo C",90,160,16,4),P("p7","DEMO-LR-07","Liquide de refroidissement (5 L)","Motul","Fournisseur démo B",90,150,7,3),P("p8","DEMO-CR-08","Capteur de roue ABS","Valeo","Fournisseur démo A",220,360,1,2)];
 const R=(id,vid,st,d,km,complaint,codes,work,labor,used,tech)=>({id,vid,status:st,date:ago(d),km,complaint,codes,diag:"",work,labor,tech,photos:[],parts:used.map(([pid,q])=>{const p=parts.find(x=>x.id===pid);return{pid,name:p.name,ref:p.ref,q,price:p.sell}})});
 const rep=[R("R-1001","v1","Livrée",96,148200,"Vidange périodique","","Vidange + filtres",150,[["p3",1],["p1",1],["p2",1]],"Youssef B."),R("R-1002","v3","Livrée",41,86400,"Voyant moteur allumé","P0401 Vanne EGR : débit insuffisant","Nettoyage vanne EGR",300,[],"Karim A."),R("R-1003","v4","Terminée",12,64300,"Bruit au freinage","","Remplacement plaquettes avant",200,[["p4",1]],"Youssef B."),R("R-1004","v6","Terminée",5,39800,"Démarrage difficile","P0562 Tension batterie trop basse","Batterie remplacée",150,[["p5",1]],"Karim A."),R("R-1005","v7","En cours",1,132500,"Démarrage à froid difficile","P0380 Bougies de préchauffage : circuit","",250,[["p6",4]],"Karim A."),R("R-1006","v11","En attente de pièces",2,201000,"Voyant ABS","C0035 Capteur de roue avant gauche","",200,[],"Youssef B."),R("R-1007","v5","Ouverte",0,52100,"Perte de puissance","P0299 Turbo : pression insuffisante","",0,[],"")];
 return{garage:{name:"Car Diagnostic Safi",city:"Safi, Maroc",phone:"",logo:""},customers:cu,cars,parts,repairs:rep,next:1008,
  staff:[{id:"e1",name:"Imad (gérant)",role:"Gérant",active:true},{id:"e2",name:"Youssef B.",role:"Mécanicien",active:true},{id:"e3",name:"Karim A.",role:"Mécanicien",active:true}],log:[{at:new Date(Date.now()-864e5).toISOString(),who:"Youssef B.",what:"Réparation R-1006 en attente de pièces"}]};
}
const KEY="diagsafi-demo-v2";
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

/* ---------- plate / VIN readers (on-device OCR, Android app) ---------- */
const WMI={VF1:"Renault",VF3:"Peugeot",VF7:"Citroën",UU1:"Dacia",VNV:"Renault",WVW:"Volkswagen",WV1:"Volkswagen",WV2:"Volkswagen",WAU:"Audi",WBA:"BMW",WDD:"Mercedes-Benz",WDB:"Mercedes-Benz",W1K:"Mercedes-Benz",ZFA:"Fiat",TMB:"Škoda",VSS:"SEAT",TMA:"Hyundai",KMH:"Hyundai",KNA:"Kia",KNE:"Kia",U5Y:"Kia",JTD:"Toyota",JTE:"Toyota",MR0:"Toyota",AHT:"Toyota",SB1:"Toyota",VNK:"Toyota",WF0:"Ford",W0L:"Opel",JN1:"Nissan",SJN:"Nissan"};
const findVIN=t=>{for(const line of t.toUpperCase().split("\n")){const m=line.replace(/\s/g,"").replace(/^.*?V[I1]N[:.\-]?/,"").replace(/[OQ]/g,"0").replace(/I/g,"1").replace(/[^A-Z0-9]/g,"").match(/[A-Z0-9]{17}/);if(m&&/\d{3}/.test(m[0]))return m[0]}return""};
const findPlate=t=>{for(const line of t.toUpperCase().split("\n")){const m=line.match(/(?<!\d)(\d{2,5})[^\d]{1,10}?(\d{1,2})(?!\d)/);if(m){const l=line.slice(m.index+m[1].length).match(/^[^A-Z\d]*([ABDEH])[^A-Z\d]*\d/);return{num:m[1],letter:l?l[1]:"",region:m[2]}}}
 const n=t.match(/\d{3,5}/);return n?{num:n[0],letter:"",region:""}:null};
async function prepare(file){const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const r=Math.min(2,1600/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*r);c.height=Math.round(i.height*r);const x=c.getContext("2d");x.filter="grayscale(1) contrast(1.5)";x.drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
async function readPhoto(file,kind){
 if(!window.ocr)throw new Error("La lecture automatique fonctionne dans l'application Android.");
 const t=await window.ocr(await prepare(file),kind==="vin"?"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:":"ABDEH0123456789-| ");
 return kind==="vin"?findVIN(t):findPlate(t)}
const shot=(id,label)=>`<label class="scan" for="${id}">📷 ${label}</label><input id="${id}" type="file" accept="image/*" capture="environment" hidden>`;
const LETTERS=["A","B","D","H","E"];
function wirePlate(out,done){return p=>{const full=l=>[p.num,l,p.region].filter(Boolean).join("-");done(full(p.letter));
 out.innerHTML=`Lu : <b>${esc(full(p.letter||"?"))}</b>. Vérifiez les chiffres${p.letter?"":" et touchez la lettre"} :<span class="chips">${LETTERS.map(l=>`<button type="button" data-l="${l}">${l} · ${{A:"أ",B:"ب",D:"د",H:"ه",E:"و"}[l]}</button>`).join("")}</span>`;
 out.onclick=e=>{const l=e.target.dataset?.l;if(l)done(full(l))}}}
function scanInput(id,kind,out,onHit){$("#"+id).onchange=async e=>{const file=e.target.files[0];if(!file)return;out.textContent="Lecture de la photo… patientez";
 try{const res=await readPhoto(file,kind);if(!res){out.textContent="Rien de lisible. Reprenez la photo de près, bien droite et éclairée, ou saisissez à la main.";}else onHit(res);if(draft)draft[kind]=await shrink(file,900)}catch(err){console.error(err);out.textContent=err.message||"Lecture impossible."}e.target.value=""}}

/* ---------- views ---------- */
const head=(t,back,extra="")=>`${back?`<button class="back" data-go="${back}">← Retour</button>`:""}<div class="h"><h1>${t}</h1>${extra}</div>`;
const carCard=v=>`<button class="card car" data-go="car:${v.id}">${pic(v)}<b>${esc(v.make)} ${esc(v.model)}</b><span class="mut">${esc(v.year)} · ${esc(cname(v))}</span><span class="plate">${esc(v.plate)}</span></button>`;
const repRow=r=>{const v=by("cars",r.vid);return`<button class="card row" data-go="repair:${r.id}">${pic(v)}<span class="gr"><b>${esc(v.make)} ${esc(v.model)} · ${esc(v.plate)}</b><span class="mut">${r.id} · ${fd(r.date)} · ${esc(cname(v))}</span>${badge(r.status)}</span></button>`};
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
  V.items=cfg[3];return head(cfg[0],"",`<button class="pri" data-go="${cfg[1]}">+ Ajouter</button>`)+`${kind==="cars"?shot("find","Scanner une matricule")+`<p id="findmsg" class="mut"></p>`:""}<input id="q" placeholder="${cfg[2]}" aria-label="Rechercher"><div id="items" class="grid">${cfg[3]().join("")||none("Aucun résultat.")}</div>`},
 clients(){return V.list("clients")},cars(){setTimeout(()=>{const out=$("#findmsg");scanInput("find","plate",out,p=>{const hit=D.cars.filter(v=>{const[n,,r]=v.plate.split("-");return n===p.num&&(!p.region||r===p.region)});if(hit.length===1)return go("car",hit[0].id);term=p.num;$("#q").value=p.num;$("#items").innerHTML=V.items().join("")||none("Aucun véhicule avec ce numéro.");out.textContent="Numéro lu : "+p.num})});return V.list("cars")},repairs(){return V.list("repairs")},
 client(id){const c=by("customers",id),cars=D.cars.filter(v=>v.cid===id),rs=D.repairs.filter(r=>cars.some(v=>v.id===r.vid)).reverse();
  return head(esc(c.name),"clients",`<button data-go="clientForm:${id}">Modifier</button>`)+`<div class="card"><div class="kv"><span class="mut">Téléphone</span><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></div><div class="kv"><span class="mut">Ville</span><span>${esc(c.city)||"—"}</span></div><div class="kv"><span class="mut">Note</span><span>${esc(c.note)||"—"}</span></div></div><h3>Véhicules</h3><div class="grid">${cars.map(carCard).join("")||none("Aucun véhicule.")}</div><button class="pri" data-go="carForm::${id}">+ Ajouter un véhicule</button><h3>Historique des services</h3><div class="grid">${rs.map(repRow).join("")||none("Aucun service.")}</div>`},
 clientForm(id){const c=id?by("customers",id):{city:"Safi"};setTimeout(()=>onSubmit(d=>{if(id)Object.assign(c,d);else{id="c"+uid();D.customers.push({id,...d})}log("Client enregistré : "+d.name);save();go("client",id)}));
  return head(id?"Modifier le client":"Nouveau client","clients")+`<form id="form" class="card">${F("name","Nom complet",c.name,{req:1})}${F("phone","Téléphone",c.phone,{req:1,type:"tel"})}${F("city","Ville",c.city)}${F("note","Note",c.note,{area:1})}<button class="pri wide">Enregistrer</button></form>`},
 car(id){setTimeout(()=>findPhoto(by("cars",id)));const v=by("cars",id),c=by("customers",v.cid),rs=D.repairs.filter(r=>r.vid===id).reverse(),kv=(a,b)=>`<div class="kv"><span class="mut">${a}</span><span>${esc(b)||"—"}</span></div>`;
  return head(`${esc(v.make)} ${esc(v.model)}`,"cars",`<button data-go="carForm:${id}">Modifier</button>`)+`<section class="hero">${pic(v)}<span class="plate">${esc(v.plate)}</span><small>${caption(v)}</small></section>
  <div class="card">${kv("Année",v.year)}${kv("Génération",v.gen)}${kv("Motorisation",v.engine)}${kv("Carburant",v.fuel)}${kv("VIN / châssis",v.vin)}${kv("1re mise en circulation",v.first?fd(v.first):"")}${kv("Couleur d'origine",v.factory)}${kv("Couleur actuelle",v.color)}${kv("Peinture / covering",v.wrap)}<div class="kv"><span class="mut">Propriétaire</span><button class="link" data-go="client:${c.id}">${esc(c.name)}</button></div></div>
  ${v.photos.length?`<div class="shots">${v.photos.map(p=>`<img src="${p}" alt="Photo du véhicule">`).join("")}</div>`:""}
  ${v.shotPlate||v.shotVin?`<h3>Photos matricule et VIN</h3><div class="shots">${[v.shotPlate,v.shotVin].filter(Boolean).map(p=>`<img src="${p}" alt="Photo de lecture">`).join("")}</div>`:""}
  <button class="pri wide" data-go="repairForm::${id}">+ Ouvrir une réparation</button><h3>Historique du véhicule</h3>${rs.map(r=>`<button class="card tl" data-go="repair:${r.id}"><b>${fd(r.date)} · ${esc(r.km)} km</b>${badge(r.status)}<span>${esc(r.work||r.complaint)}</span>${r.parts.length?`<span class="mut">Pièces : ${r.parts.map(p=>`${p.q}× ${esc(p.name)}`).join(", ")}</span>`:""}</button>`).join("")||none("Première visite.")}`},
 carForm(id,cid){const v=id?by("cars",id):{cid:cid||D.customers[0]?.id,color:"Blanc",factory:"Blanc",body:"hatchback",wrap:"Origine",fuel:"Diesel",photos:[]};draft=draft||{photos:[...v.photos]};
  setTimeout(()=>{const f=$("#form"),models=()=>{const l=CARS[f.make.value]||[];$("#models").innerHTML=l.map(m=>`<option value="${esc(m[0])}">`).join("")};models();f.make.addEventListener("input",models);
   const prev=()=>$("#prev").innerHTML=art(f.body.value,f.color.value);f.model.addEventListener("change",()=>{const m=(CARS[f.make.value]||[]).find(x=>norm(x[0])===norm(f.model.value));if(m&&SHAPE[m[1]]){f.body.value=m[1];prev()}});f.body.onchange=f.color.onchange=prev;
   const out=$("#scanmsg");scanInput("sp","plate",out,wirePlate(out,x=>f.plate.value=x));
   scanInput("sv","vin",out,vin=>{f.vin.value=vin;const make=WMI[vin.slice(0,3)];if(make&&!f.make.value){f.make.value=make;models()}out.innerHTML=`VIN lu : <b>${esc(vin)}</b>${make?" · "+esc(make):""}. Comparez chaque caractère avec la voiture.`});
   $("#ph").onchange=async e=>{try{for(const file of e.target.files)draft.photos.push(await shrink(file));const g=await guessColor(draft.photos.at(-1));$("#guess").innerHTML=`Couleur estimée d'après la photo : <b>${g}</b> <button type="button" id="useg">Confirmer</button>`;$("#useg").onclick=()=>{f.color.value=g;prev();$("#guess").textContent="Couleur confirmée : "+g};$("#thumbs").innerHTML=draft.photos.map(p=>`<img src="${p}" alt="Photo">`).join("")}catch(err){toast("Photo illisible.")}};
   onSubmit(d=>{delete d.ph;d.plate=d.plate.toUpperCase();d.vin=d.vin.toUpperCase();if(D.cars.some(x=>x.id!==id&&norm(x.plate)===norm(d.plate)))return toast("Ce matricule existe déjà.");d.photos=draft.photos.slice(-4);if(draft.plate)d.shotPlate=draft.plate;if(draft.vin)d.shotVin=draft.vin;if(id)Object.assign(v,d);else{id="v"+uid();D.cars.push({id,...d})}log("Véhicule enregistré : "+d.plate);save();go("car",id)})});
  return head(id?"Modifier le véhicule":"Nouveau véhicule","cars")+`<form id="form" class="card"><div id="prev">${art(v.body,v.color)}</div>${shot("sp","Lire la matricule")}${shot("sv","Lire le VIN")}<p id="scanmsg" class="mut"></p>${F("cid","Client",v.cid,{opts:D.customers.map(c=>[c.id,c.name])})}${F("plate","Matricule",v.plate,{req:1})}${F("make","Marque",v.make,{req:1,list:"makes"})}${F("model","Modèle",v.model,{req:1,list:"models"})}<datalist id="makes">${Object.keys(CARS).map(m=>`<option value="${esc(m)}">`).join("")}</datalist><datalist id="models"></datalist>
   ${F("year","Année",v.year,{type:"number"})}${F("gen","Génération (si connue)",v.gen)}${F("body","Carrosserie",v.body,{opts:Object.entries(BODIES)})}${F("engine","Motorisation / finition",v.engine)}${F("fuel","Carburant",v.fuel,{opts:["Diesel","Essence","Hybride","Électrique","GPL"]})}${F("vin","VIN / numéro de châssis",v.vin)}${F("first","1re mise en circulation (carte grise)",v.first,{type:"date"})}${F("factory","Couleur d'origine",v.factory,{opts:Object.keys(COLORS)})}${F("color","Couleur actuelle",v.color,{opts:Object.keys(COLORS)})}${F("wrap","Peinture / covering",v.wrap,{opts:["Origine","Repeint","Film covering"]})}
   <label for="ph">Photos du véhicule</label><input id="ph" type="file" accept="image/*" multiple><p id="guess" class="mut"></p><div id="thumbs" class="shots">${draft.photos.map(p=>`<img src="${p}" alt="Photo">`).join("")}</div><button class="pri wide">Enregistrer</button></form>`},
 repairForm(id,vid){const r=id?by("repairs",id):{vid:vid||D.cars[0]?.id,date:today(),labor:"",tech:me.role==="Mécanicien"?me.name:""};
  setTimeout(()=>onSubmit(d=>{if(id)Object.assign(r,d);else{id="R-"+D.next++;D.repairs.push({id,status:"Ouverte",parts:[],photos:[],work:"",diag:"",codes:"",...d})}log("Réparation enregistrée : "+id);save();go("repair",id)}));
  return head(id?"Modifier "+id:"Nouvelle réparation","repairs")+`<form id="form" class="card">${F("vid","Véhicule",r.vid,{opts:D.cars.map(v=>[v.id,`${v.plate} · ${v.make} ${v.model}`])})}${F("date","Date",r.date,{type:"date",req:1})}${F("km","Kilométrage",r.km,{type:"number",req:1})}${F("complaint","Problème signalé par le client",r.complaint,{area:1})}${F("codes","Codes défaut",r.codes,{area:1})}${F("diag","Observations du diagnostic",r.diag,{area:1})}${F("work","Travaux effectués",r.work,{area:1})}${F("labor","Main-d'œuvre (DH)",r.labor,{type:"number"})}${F("tech","Technicien",r.tech,{opts:[["","— À affecter —"],...D.staff.filter(s=>s.active).map(s=>[s.name,s.name])]})}<button class="pri wide">Enregistrer</button></form>`},
 repair(id){const r=by("repairs",id),v=by("cars",r.vid),lock=done(r),kv=(a,b)=>`<div class="kv col"><span class="mut">${a}</span><span>${esc(b)||"—"}</span></div>`;
  setTimeout(()=>{if(lock)return;$("#st").onchange=e=>{r.status=e.target.value;log(`${id} → ${r.status}`);save();render()};
   const f=$("#addp");f&&(f.onsubmit=e=>{e.preventDefault();const p=by("parts",f.pid.value),q=Math.floor(+f.q.value);if(!(q>0))return;if(q>p.qty)return toast(`Stock insuffisant : ${p.qty} disponible(s).`);p.qty-=q;const l=r.parts.find(x=>x.pid===p.id);l?l.q+=q:r.parts.push({pid:p.id,name:p.name,ref:p.ref,q,price:p.sell});log(`${id} : ${q}× ${p.name}`);save();render()});
   $("#rph").onchange=async e=>{try{for(const file of e.target.files)r.photos.push(await shrink(file));r.photos=r.photos.slice(-6);save();render()}catch(err){toast("Photo illisible.")}}});
  return head(id,"repairs",`<button data-go="repairForm:${id}">Modifier</button>`)+`<button class="card row" data-go="car:${v.id}">${pic(v)}<span class="gr"><b>${esc(v.make)} ${esc(v.model)}</b><span class="plate">${esc(v.plate)}</span><span class="mut">${esc(cname(v))}</span></span></button>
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
  <h3>Journal d'activité</h3><div class="card">${D.log.slice(0,30).map(l=>`<div class="kv"><span>${esc(l.what)}</span><span class="mut">${esc(l.who)}</span></div>`).join("")}</div><button class="wide" data-act="reset">Réinitialiser la démo</button>`:"")+`<button class="wide" data-act="out">Changer de profil</button><p class="mut">Liste des marques et modèles : VehiclesDB (vehiclesdb.com), licence CC BY 4.0, extrait adapté. </p>${Object.values(PHOTOS).length?`<h3>Crédits photos (Wikimedia Commons)</h3><div class="card">${Object.values(PHOTOS).map(p=>`<div class="kv col"><span>${esc(p.title.replace("File:",""))}</span><span class="mut">${esc(p.credit)}</span></div>`).join("")}</div>`:""}`}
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
