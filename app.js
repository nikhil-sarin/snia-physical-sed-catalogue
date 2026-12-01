const $=id=>document.getElementById(id);
let catalogue=[],extras=[],visible=[],current=null,tab='lightcurves',request=0;

function num(x,digits=2){
  if(x===null||x===undefined||Number.isNaN(Number(x)))return '—';
  const v=Number(x);
  return v.toFixed(digits);
}
function signed(x,digits=3){
  if(x===null||x===undefined||Number.isNaN(Number(x)))return '—';
  const v=Number(x);
  return (v>=0?'+':'')+v.toFixed(digits);
}
function card(val,label,cls=''){
  return `<div class="card ${cls}"><strong>${val}</strong><span>${label}</span></div>`;
}
function plotFig(src,title,caption){
  return `<figure><img loading="lazy" src="${src}" alt="${title}"><figcaption>${caption} <a class="download" href="${src}" download>Download PNG</a></figcaption></figure>`;
}

function renderList(){
  const q=$('search').value.trim().toLowerCase();
  const sv=$('survey').value;
  const hm=$('host').value;
  const hv=$('hasvel').checked;
  const st=$('stdonly').checked;
  visible=catalogue.filter(e=>{
    if(q && !e.id.toLowerCase().includes(q) && !e.name.toLowerCase().includes(q))return false;
    if(sv && e.survey!==sv)return false;
    if(hm==='low' && !(e.log_host_mass!==null && e.log_host_mass<=10))return false;
    if(hm==='high' && !(e.log_host_mass!==null && e.log_host_mass>10))return false;
    if(hv && !e.has_si_speed)return false;
    if(st && !e.in_std)return false;
    return true;
  });
  $('count').textContent=`${visible.length} / ${catalogue.length}`;
  const frag=document.createDocumentFragment();
  for(const e of visible){
    const a=document.createElement('a');
    a.className='object'+(current&&current.id===e.id?' active':'');
    a.href='#'+encodeURIComponent(e.id);
    const meta=e.mej!=null?`${e.survey} · ${num(e.mej,2)} M☉`:e.survey;
    a.innerHTML=`<strong>${e.name}</strong><span>${meta}</span>`;
    frag.appendChild(a);
  }
  $('objects').replaceChildren(frag);
  if(current){
    const i=visible.findIndex(e=>e.id===current.id);
    $('previous').disabled=i<=0;
    $('next').disabled=i<0||i>=visible.length-1;
  }
}

function renderPanel(){
  const d=current;if(!d)return;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  if(tab==='lightcurves'){
    $('panel').innerHTML=d.plots.lightcurve
      ? plotFig(d.plots.lightcurve,`${d.name} fitted light curve`,
          `Observed broadband photometry (${d.bands.join(', ')}, offset vertically by band) overlaid with central 68% and 90% posterior predictive bands from the forward model (top) and magnitude residuals m_obs − m_model,50 with photometric 1σ error bars and a shaded ±0.1 mag band (bottom).`)
      : '<p class="muted">Light-curve plot not available for this event.</p>';
  }
  if(tab==='bolometric'){
    $('panel').innerHTML=d.plots.bolometric
      ? plotFig(d.plots.bolometric,`${d.name} bolometric light curve and peak SED`,
          `Left: inferred intrinsic bolometric light curve L_bol(t) with central 68% and 90% posterior intervals. Right: this supernova's learned intrinsic peak SED (t = 0 d, solid) compared with the Hsiao (2007) template (dashed), both normalised over 0.33–1.8 μm for display.`)
      : '<p class="muted">Bolometric and SED plot not available for this event.</p>';
  }
  if(tab==='parameters'){
    const p=d.params||{};
    const fmtInt=(val,lo,hi,dig)=>val==null?null:(lo!=null&&hi!=null?`${num(val,dig)} <small>[${num(lo,dig)}, ${num(hi,dig)}]</small>`:num(val,dig));
    const rows=[
      ['Survey',d.survey],
      ['Redshift, z',num(d.redshift,4)],
      ['Photometric observations',`${d.observations} (${d.bands.join(', ')})`],
      ['CSP colour-stretch, s_BV', p.s_bv!=null?num(p.s_bv,3):null],
      ['Ejecta mass, M_ej (M☉)', fmtInt(p.mej,p.mej_lo16,p.mej_hi84,2)],
      ['56Ni mass, M_Ni (M☉)', fmtInt(p.mni,p.mni_lo16,p.mni_hi84,3)],
      ['56Ni mass fraction, f_Ni = M_Ni / M_ej', fmtInt(p.f_ni,p.f_ni_lo16,p.f_ni_hi84,3)],
      ['56Ni mixing fraction, f_mix', fmtInt(p.f_mix,p.f_mix_lo16,p.f_mix_hi84,3)],
      ['Host extinction, A_V (mag)', fmtInt(p.av,p.av_lo16,p.av_hi84,3)],
      ['Peak bolometric luminosity, L_bol,peak (10⁴³ erg s⁻¹)', fmtInt(p.lbol_peak,p.lbol_peak_lo16,p.lbol_peak_hi84,2)],
      ['Si II λ6355 velocity', d.has_si_speed?(p.v_si!=null?`${Math.round(p.v_si).toLocaleString()} km s⁻¹ (measured)`:'Measured'):'Population prior (11,100 km s⁻¹)'],
      ['Global host stellar mass, log10(M*/M☉)', d.log_host_mass!=null?num(d.log_host_mass,2):null],
      ['Global host rest-frame (g − z) (mag)', d.host_gz!=null?num(d.host_gz,3):null],
      ['SALT3 stretch, x1', p.x1!=null?num(p.x1,2):null],
      ['SALT3 colour, c', p.c!=null?signed(p.c,3):null],
      ['Physical Hubble residual (mag)', p.hr_phys!=null?signed(p.hr_phys,3):null],
      ['SALT3 Hubble residual (mag)', p.hr_salt!=null?signed(p.hr_salt,3):null],
    ].filter(([,v])=>v!==null&&v!==undefined);
    $('panel').innerHTML=`<p class="muted">Per-event posterior medians with central 68% credible intervals in brackets. Survey- and subsample-specific quantities are displayed where available.</p>
      <div class="table-scroll"><table><thead><tr><th>Quantity</th><th>Value</th></tr></thead><tbody>
      ${rows.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
      </tbody></table></div>
      <p style="margin-top:14px"><a href="data/ztf_catalogue_summary.csv" download>Download ZTF summary (CSV)</a> · <a href="data/csp_catalogue_summary.csv" download>Download CSP summary (CSV)</a></p>`;
  }
}

function renderDiagnostics(){
  if(!extras.length){
    $('diag-gallery').innerHTML='<p class="muted">No diagnostic figures exported yet.</p>';
    return;
  }
  const groups=[...new Set(extras.map(x=>x.group))];
  $('diag-gallery').innerHTML=groups.map(g=>`<h2>${g}</h2>`+extras.filter(x=>x.group===g).map(x=>plotFig(x.src,x.title,`<strong>${x.title}.</strong> ${x.caption}`)).join('')).join('');
}

async function route(){
  const token=++request;
  const id=decodeURIComponent(location.hash.slice(1));
  if(!id){
    current=null;$('welcome').hidden=false;$('diagnostics').hidden=true;$('event').hidden=true;$('status').textContent='';renderList();return;
  }
  if(id==='diagnostics'){
    current=null;$('welcome').hidden=true;$('diagnostics').hidden=false;$('event').hidden=true;$('status').textContent='';renderDiagnostics();renderList();return;
  }
  if(!catalogue.some(e=>e.id===id)){
    $('status').textContent='Supernova not found. Choose an object from the sidebar.';return;
  }
  $('status').textContent='Loading supernova…';
  try{
    const r=await fetch(`data/events/${encodeURIComponent(id)}.json`);
    if(!r.ok)throw Error('Missing event JSON');
    const d=await r.json();
    if(token!==request)return;
    current=d;
    $('welcome').hidden=true;$('diagnostics').hidden=true;$('event').hidden=false;
    $('event-eyebrow').textContent=`${d.survey} DR${d.survey==='ZTF'?'2':'3'} SUPERNOVA`;
    $('event-name').textContent=d.name;
    const bits=[`z = ${num(d.redshift,4)}`,`${d.observations} observations (${d.bands.join(', ')})`];
    if(d.log_host_mass!=null)bits.push(`log(M*/M☉) = ${num(d.log_host_mass,2)}`);
    if(d.host_gz!=null)bits.push(`host (g−z) = ${num(d.host_gz,2)}`);
    $('event-meta').textContent=bits.join(' · ');
    const p=d.params||{};
    $('event-cards').innerHTML=
      card(`${num(p.mej,2)} M☉`, `Ejecta mass${p.f_mix!=null?' · f_mix = '+num(p.f_mix,2):''}`)+
      card(`${num(p.mni,2)} M☉`, `56Ni mass${p.f_ni!=null?' · f_Ni = '+num(p.f_ni,2):''}`,'teal')+
      card(`${num(p.av,2)} mag`, p.x1!=null?`Host A_V · SALT3 x1 = ${num(p.x1,2)}, c = ${signed(p.c,2)}`:'Host extinction A_V','amber');
    $('status').textContent='';
    renderList();
    renderPanel();
  }catch(err){
    if(token===request)$('status').textContent='Could not load this supernova. Please reload or choose another.';
  }
}

for(const id of ['search','survey','host','hasvel','stdonly'])$(id).addEventListener('input',renderList);
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderPanel()});
for(const [id,delta] of [['previous',-1],['next',1]]){
  $(id).onclick=()=>{const i=visible.findIndex(e=>e.id===current?.id),e=visible[i+delta];if(e)location.hash=e.id;};
}
window.addEventListener('hashchange',route);

Promise.all([
  fetch('data/catalogue.json').then(r=>{if(!r.ok)throw Error();return r.json()}),
  fetch('data/diagnostics.json').then(r=>r.ok?r.json():[]).catch(()=>[])
]).then(([cat,diag])=>{
  catalogue=cat.sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
  extras=diag;
  const nZtf=catalogue.filter(e=>e.survey==='ZTF').length;
  const nCsp=catalogue.filter(e=>e.survey==='CSP').length;
  const nStd=catalogue.filter(e=>e.in_std).length;
  $('census').innerHTML=
    card(nZtf,'ZTF DR2 normal SNe Ia (z < 0.06)')+
    card(nCsp,'CSP DR3 normal SNe Ia (SED training & calibration sample)','teal')+
    card(nStd,'Cosmological standardisation sample (paired with SALT3)','amber');
  const picks=[
    catalogue.find(e=>e.survey==='CSP'&&e.observations>=40),
    catalogue.find(e=>e.survey==='ZTF'&&e.in_std&&e.log_host_mass!=null&&e.log_host_mass<9.3&&e.has_si_speed),
    catalogue.find(e=>e.survey==='ZTF'&&e.in_std&&e.log_host_mass!=null&&e.log_host_mass>10.6&&e.has_si_speed),
    catalogue.find(e=>e.survey==='ZTF'&&e.in_std&&e.params_preview&&e.params_preview.mej>1.9),
  ].filter(Boolean);
  $('examples').innerHTML=picks.map(e=>`<a href="#${encodeURIComponent(e.id)}">${e.name} <span>&rarr;</span><small>${e.survey} · z = ${num(e.redshift,3)} · M_ej = ${num(e.mej,2)} M☉, M_Ni = ${num(e.mni,2)} M☉</small></a>`).join('');
  renderList();
  route();
}).catch(()=>{
  $('status').textContent='Catalogue could not load. Open this site via a local HTTP server (e.g. python3 -m http.server 8765) rather than as a file:// URL.';
});
