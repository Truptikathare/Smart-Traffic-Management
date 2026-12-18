const junctions=["A","B","C","D","E","F"];
let roads=[
 {a:"A",b:"B",time:4,density:35},{a:"A",b:"C",time:7,density:72},
 {a:"B",b:"C",time:2,density:48},{a:"B",b:"D",time:5,density:82},
 {a:"C",b:"D",time:3,density:60},{a:"C",b:"E",time:6,density:25},
 {a:"D",b:"E",time:2,density:90},{a:"D",b:"F",time:7,density:55},
 {a:"E",b:"F",time:3,density:40}
];
const $=id=>document.getElementById(id);
const color=d=>d>=70?"#e75c67":d>=40?"#e7a52b":"#16a477";
function renderNetwork(){
 const pos={A:[12,48],B:[34,18],C:[37,75],D:[62,42],E:[78,78],F:[91,25]};
 let lines=roads.map(r=>{let p=pos[r.a],q=pos[r.b];return `<line x1="${p[0]}%" y1="${p[1]}%" x2="${q[0]}%" y2="${q[1]}%" stroke="${color(r.density)}" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`}).join("");
 let nodes=junctions.map(n=>`<g><circle cx="${pos[n][0]}%" cy="${pos[n][1]}%" r="13" fill="#fff" stroke="#3978f6" stroke-width="2.5"/><text x="${pos[n][0]}%" y="${pos[n][1]}%" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#17243b">${n}</text></g>`).join("");
 $("network").innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}${nodes}</svg>`;
 $("highCount").textContent=roads.filter(r=>r.density>=70).length;
 $("congestionBars").innerHTML=roads.map(r=>`<div class="bar-row"><span>${r.a} – ${r.b}</span><div class="bar-track"><div class="bar-fill" style="width:${r.density}%;background:${color(r.density)}"></div></div><b>${r.density}</b></div>`).join("");
}
function renderTraffic(){
 $("trafficInputs").innerHTML=roads.map((r,i)=>`<div class="traffic-item"><label><span>Road ${r.a} – ${r.b}</span><b id="val${i}">${r.density}%</b></label><input type="range" min="0" max="100" value="${r.density}" data-index="${i}"><small>0 = clear · 100 = heavily congested</small></div>`).join("");
 document.querySelectorAll('#trafficInputs input').forEach(el=>el.addEventListener('input',()=>{$("val"+el.dataset.index).textContent=el.value+"%"}));
}
function renderSelects(){["source","destination"].forEach(id=>$(id).innerHTML=junctions.map(n=>`<option value="${n}">Junction ${n}</option>`).join(""));$("destination").value="F";}
function renderEdges(){$("edgeTable").innerHTML=`<div class="table-wrap"><table><thead><tr><th>Road</th><th>Travel time</th><th>Traffic density</th><th>Status</th></tr></thead><tbody>${roads.map(r=>`<tr><td>${r.a} – ${r.b}</td><td>${r.time} min</td><td>${r.density}%</td><td style="color:${color(r.density)}">${r.density>=70?"High":r.density>=40?"Medium":"Low"}</td></tr>`).join("")}</tbody></table></div>`}
async function renderSignals(){
 let weights=roads.slice(0,4).map(r=>r.density),sum=weights.reduce((a,b)=>a+b,0)||1;
 // Browser fallback while the C++ backend is unavailable.
 let green=weights.map(w=>10+Math.floor(80*w/sum));
 green[0]+=120-green.reduce((a,b)=>a+b,0);
 try{const result=await api("/api/signals",{roads});green=result.green;}catch(e){}
 $("signalResults").innerHTML=green.map((seconds,i)=>`<div class="signal-row"><b>Approach ${i+1}</b><div class="signal-track"><div class="signal-fill" style="width:${seconds/120*100}%"></div></div><strong>${seconds}s</strong></div>`).join("");
}
async function api(path,data){
 const res=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 if(!res.ok)throw new Error(await res.text());return res.json();
}
function localDijkstra(source,dest){
 const dist=Object.fromEntries(junctions.map(n=>[n,Infinity])),prev={};dist[source]=0;let unvisited=new Set(junctions);
 while(unvisited.size){let u=[...unvisited].sort((a,b)=>dist[a]-dist[b])[0];unvisited.delete(u);if(dist[u]===Infinity||u===dest)break;
 roads.forEach(r=>{let v=r.a===u?r.b:r.b===u?r.a:null;if(v&&unvisited.has(v)){let weight=r.time*(1+r.density/100);if(dist[u]+weight<dist[v]){dist[v]=dist[u]+weight;prev[v]=u;}}});
 }
 if(!Number.isFinite(dist[dest]))return null;let path=[dest];while(path[0]!==source)path.unshift(prev[path[0]]);return {path,cost:dist[dest].toFixed(2)};
}
async function findRoute(){
 let source=$("source").value,destination=$("destination").value;if(source===destination){$("routeResult").textContent="Please select two different junctions.";return}
 try{
  let result=await api("/api/route",{source,destination,roads});
  $("routeResult").innerHTML=`<div class="route-result"><strong>✓ Optimized route found</strong><div class="route-path">${result.path.map((n,i)=>`${i?'<span class="route-node">→</span>':''}<span class="route-node">Junction ${n}</span>`).join("")}</div><div class="route-meta">Estimated weighted travel cost: <b>${result.cost} minutes</b> · Algorithm: Dijkstra (C++ backend)</div></div>`;
 }catch(e){
  const r=localDijkstra(source,destination);
  $("routeResult").innerHTML=r?`<div class="route-result"><strong>Optimized route (local demo)</strong><div class="route-path">${r.path.map((n,i)=>`${i?'<span class="route-node">→</span>':''}<span class="route-node">Junction ${n}</span>`).join("")}</div><div class="route-meta">Estimated weighted travel cost: ${r.cost} minutes. Start the C++ server for backend execution.</div></div>`:`Route not found.`;
 }
}
async function updateTraffic(){
 document.querySelectorAll('#trafficInputs input').forEach(el=>roads[+el.dataset.index].density=+el.value);
 try{await api("/api/traffic",{roads});$("trafficMessage").textContent="Traffic values updated by the C++ backend."}
 catch(e){$("trafficMessage").textContent="Traffic values updated in the browser simulation. Start the C++ server to process through backend."}
 renderNetwork();renderEdges();renderSignals();
}
async function runBench(){
 $("benchResult").textContent="Running C++ algorithms...";
 try{let r=await api("/api/benchmark",{roads});$("benchResult").innerHTML=`<div class="bench-grid">${r.map(x=>`<div class="bench-card"><span>${x.name}</span><b>${x.time_us} μs</b><small>${x.complexity}</small></div>`).join("")}</div>`}
 catch(e){$("benchResult").textContent="C++ backend is not running. Start the server using the README instructions, then try again."}
}
function showView(id){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
 document.querySelectorAll(".nav").forEach(v=>v.classList.toggle("active",v.dataset.view===id));
 const titles={dashboard:"Traffic Dashboard",traffic:"Traffic Monitoring",routes:"Route Optimization",signals:"Signal Management",analysis:"Algorithm Analysis"};$("pageTitle").textContent=titles[id];
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("resetTraffic").onclick=()=>{roads.forEach((r,i)=>r.density=[35,72,48,82,60,25,90,55,40][i]);renderTraffic();$("trafficMessage").textContent="Traffic values reset."};
$("updateTraffic").onclick=updateTraffic;$("findRoute").onclick=findRoute;$("runBench").onclick=runBench;
$("phaseBtn").onclick=async()=>{try{let r=await api("/api/phases",{});$("phaseResult").textContent="Valid non-conflicting phases (C++ backtracking): "+r.phases.map(p=>p.join(" + ")).join(" | ")}catch(e){$("phaseResult").textContent="Start the C++ backend to run the backtracking phase generator."}};
renderNetwork();renderTraffic();renderSelects();renderEdges();renderSignals();
