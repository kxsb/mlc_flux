'use strict';
/* AUTO011C - Tests descriptifs H1/H2, API agrégée et authentifiée. */
(() => {
  const $ = id => document.getElementById(id);
  const tab = document.querySelector('[data-tab="tests"]');
  if (!tab) return;

  const fmt = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:0});
  const fmtMed = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:2});
  const bands = ['1','2','3-4','5-9','10-19','20+'];
  let data = null;
  let initialized = false;
  let loading = false;
  let maximumEnd = null;

  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = String(value);
    return node;
  }
  function percent(v) {
    return Number.isFinite(v) ? fmtMed.format(v)+' %' : '—';
  }
  function median(v) {
    return Number.isFinite(v) ? fmtMed.format(v) : '—';
  }
  function bar(label, value, n, alternate=false) {
    const row=el('div','hyt-row');
    row.appendChild(el('span','hyt-label',label));
    const track=el('div','hyt-track');
    if (Number.isFinite(value)) {
      const fill=el('span','hyt-fill'+(alternate?' is-alt':''));
      fill.style.width=Math.max(0,Math.min(100,value))+'%';
      track.appendChild(fill);
    }
    row.appendChild(track);
    row.appendChild(el('span','hyt-percentage',percent(value)));
    row.appendChild(el('span','hyt-n',n?'n='+fmt.format(n):'n=0'));
    return row;
  }
  function table(target, headings, rows) {
    const wrapper=el('div','hyt-table-container');
    const tbl=el('table');
    const thead=el('thead'), header=el('tr');
    headings.forEach(x=>header.appendChild(el('th','',x)));
    thead.appendChild(header); tbl.appendChild(thead);
    const tbody=el('tbody');
    rows.forEach(values=>{
      const tr=el('tr');
      values.forEach(x=>tr.appendChild(el('td','',x)));
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody); wrapper.appendChild(tbl);
    target.replaceChildren(wrapper);
  }

  function render() {
    if (!data) return;
    const metric=$('hyt-metric').value;
    const by=$('hyt-h1-by').value;
    const div=$('hyt-h2-by').value;
    const h1rows=by==='frequency'?data.h1.frequency:data.h1.amount;
    const h2rows=div==='merchants'?data.h2.merchants:data.h2.sectors;
    const metricLabel=metric==='continuous3_pct'
      ? 'Continuité pendant chacun des 3 mois suivants'
      : 'Au moins un paiement au troisième mois suivant';

    $('hyt-period').textContent=
      `H1 : ${data.period.h1_start} → ${data.period.cohort_end} · `+
      `H2 : ${data.period.h2_start} → ${data.period.cohort_end} · `+
      `suivi jusqu'à ${data.period.followup_end}`;
    $('hyt-n-h1').textContent=fmt.format(data.h1.observations);
    $('hyt-n-h2').textContent=fmt.format(data.h2.observations);
    $('hyt-h1-description').textContent=
      metricLabel+'. Groupes par '+(by==='frequency'?'nombre de paiements':'volume mensuel reçu')+'.';
    $('hyt-h2-description').textContent=
      metricLabel+'. Groupes par '+
      (div==='merchants'?'nombre de commerces distincts':'nombre de secteurs distincts')+
      ', à fréquence d’achats regroupée par tranche.';
    $('hyt-sector-note').hidden=div!=='sectors';

    const chart1=$('hyt-h1-chart');chart1.replaceChildren();
    h1rows.forEach(r=>chart1.appendChild(bar(r.band,r[metric],r.n)));
    table($('hyt-h1-table'),
      ['Tranche','Observations','Retour T+3','Continuité 3 mois',
        by==='frequency'?'Volume médian':'Nb paiements médian'],
      h1rows.map(r=>[
        r.band,fmt.format(r.n),percent(r.return_t3_pct),
        percent(r.continuous3_pct),
        median(by==='frequency'?r.median_volume:r.median_tx)
      ])
    );

    const chart2=$('hyt-h2-chart');chart2.replaceChildren();
    bands.forEach(b=>{
      const group=el('div','hyt-group');
      group.appendChild(el('strong','',b+' achat(s) sur 3 mois'));
      const duo=el('div','hyt-duo');
      const one=h2rows.find(r=>r.band===b && r.group==='1');
      const many=h2rows.find(r=>r.band===b && r.group==='2+');
      if(one) duo.appendChild(bar('1 seul',one[metric],one.n));
      if(many) duo.appendChild(bar('2 ou +',many[metric],many.n,true));
      group.appendChild(duo); chart2.appendChild(group);
    });
    table($('hyt-h2-table'),
      ['Achats / 3 mois','Diversité','Observations','Retour T+3',
       'Continuité 3 mois','Achats futurs médians'],
      h2rows.map(r=>[
        r.band,r.group,fmt.format(r.n),percent(r.return_t3_pct),
        percent(r.continuous3_pct),median(r.median_future_tx)
      ])
    );
  }

  async function load(useCustom=false) {
    if (loading) return;
    const start=$('hyt-start').value;
    const end=$('hyt-end').value;
    if (useCustom && (!start || !end || start>end ||
        (maximumEnd && end>maximumEnd))) {
      $('hyt-status').textContent='Période invalide : vérifier les mois de début et de fin.';
      return;
    }
    loading=true;
    $('hyt-apply').disabled=true;
    $('hyt-status').textContent='Calcul des cohortes en cours…';
    try {
      const params=new URLSearchParams();
      if (useCustom) {params.set('start',start);params.set('end',end);}
      const url='/api/modules/dynamiques-reseau/hypotheses'+
        (params.size?'?'+params.toString():'');
      const response=await fetch(url,{credentials:'same-origin',cache:'no-store'});
      if (response.status===401) throw new Error('Connexion à MLC Flux nécessaire.');
      const payload=await response.json();
      if(!response.ok || payload.status!=='ok') {
        throw new Error(payload.error||`Erreur HTTP ${response.status}`);
      }
      if(!payload.h1 || !payload.h2 ||
        !Array.isArray(payload.h1.frequency) ||
        !Array.isArray(payload.h1.amount) ||
        !Array.isArray(payload.h2.merchants) ||
        !Array.isArray(payload.h2.sectors)) {
        throw new Error('Réponse analytique incomplète.');
      }
      data=payload;
      if(!initialized) {
        maximumEnd=payload.period.cohort_end;
        $('hyt-start').value=payload.period.h1_start;
        $('hyt-end').value=payload.period.cohort_end;
        $('hyt-end').max=maximumEnd;
        initialized=true;
      }
      render();
      $('hyt-status').textContent=
        'Données actualisées · comparaisons descriptives (non causales).';
    } catch(err) {
      $('hyt-status').textContent=String(err.message||err);
    } finally {
      loading=false;
      $('hyt-apply').disabled=false;
    }
  }

  tab.addEventListener('click',()=>{if(!initialized) load(false);});
  $('hyt-apply').addEventListener('click',()=>load(true));
  for(const id of ['hyt-metric','hyt-h1-by','hyt-h2-by']) {
    $(id).addEventListener('change',render);
  }
})();
