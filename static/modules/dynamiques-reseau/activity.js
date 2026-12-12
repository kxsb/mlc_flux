'use strict';

/* AUTO010 : graphiques agrégés via API authentifiée. */
(() => {
  const tab = document.querySelector('[data-tab="activite"]');
  if (!tab) return;

  const $ = id => document.getElementById(id);
  const fmt = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0
  });

  const specsVolume = [
    {key:'up',label:'Particuliers → pros (U→P)',color:'#dc563b'},
    {key:'pp',label:'Pros → pros (P→P)',color:'#547da9'},
    {key:'pt',label:'Pros → technique (P→T)',color:'#65937c'}
  ];

  const specsCounts = [
    {key:'active_users',label:'Particuliers payeurs',color:'#dc563b'},
    {key:'receiving_pros',label:'Professionnels receveurs',color:'#547da9'}
  ];

  let loaded = false;

  function svgNode(tag, attrs={}, text) {
    const e = document.createElementNS(
      'http://www.w3.org/2000/svg', tag
    );

    for (const [key,value] of Object.entries(attrs)) {
      e.setAttribute(key,String(value));
    }

    if (text !== undefined) e.textContent = String(text);
    return e;
  }

  function plot(target, data, specs, indexed=false) {
    const width=950, height=300;
    const left=62, right=15, top=20, bottom=42;
    const w=width-left-right, h=height-top-bottom;

    const values = specs.flatMap(s => data.map(r =>
      indexed
        ? (data[0][s.key]>0 ? 100*r[s.key]/data[0][s.key] : null)
        : r[s.key]
    )).filter(v => Number.isFinite(v));

    const minVal=Math.min(...values);
    const maxVal=Math.max(...values);

    const lo=indexed
      ? Math.max(0,Math.floor(minVal/10)*10-10)
      : 0;

    const hi=indexed
      ? Math.ceil(maxVal/10)*10+10
      : Math.max(1,maxVal*1.1);

    const x=i => left+i*w/(data.length-1);
    const y=v => top+h*(hi-v)/(hi-lo || 1);

    const svg=svgNode('svg',{
      viewBox:`0 0 ${width} ${height}`,
      role:'img',
      'aria-label':indexed
        ? 'Évolution des effectifs, indice base 100'
        : 'Volumes mensuels des flux en unités'
    });

    svg.appendChild(svgNode('title',{},
      indexed
        ? 'Évolution relative des utilisateurs et professionnels'
        : 'Évolution des volumes mensuels'
    ));

    for(let t=0;t<=4;t++) {
      const v=lo+(hi-lo)*t/4;
      const yy=y(v);

      svg.appendChild(svgNode('line',{
        x1:left,y1:yy,x2:width-right,y2:yy,
        stroke:'#e2e6e8','stroke-width':1
      }));

      svg.appendChild(svgNode('text',{
        x:left-8,y:yy+4,'text-anchor':'end',
        fill:'#66717e','font-size':12
      },fmt.format(v)));
    }

    const step=data.length>18?4:data.length>9?2:1;

    data.forEach((r,i)=>{
      if(i%step!==0 && i!==data.length-1) return;

      svg.appendChild(svgNode('text',{
        x:x(i),y:height-13,'text-anchor':'middle',
        fill:'#66717e','font-size':12
      },r.month.slice(5)+'/'+r.month.slice(2,4)));
    });

    for(const s of specs) {
      const base=data[0][s.key];

      const points=data.map((r,i)=>({
        i,
        v:indexed
          ? (base>0?100*r[s.key]/base:null)
          : r[s.key]
      })).filter(p=>p.v!==null && Number.isFinite(p.v));

      if(!points.length) continue;

      const d=points.map((p,j)=>
        (j?'L':'M')+
        x(p.i).toFixed(2)+' '+
        y(p.v).toFixed(2)
      ).join(' ');

      svg.appendChild(svgNode('path',{
        d,fill:'none',stroke:s.color,
        'stroke-width':2.6,
        'stroke-linejoin':'round',
        'stroke-linecap':'round'
      }));

      points.forEach(p=>{
        const dot=svgNode('circle',{
          cx:x(p.i),cy:y(p.v),r:3.2,fill:s.color
        });

        dot.appendChild(svgNode('title',{},
          `${data[p.i].month} · ${s.label} : `+
          `${fmt.format(indexed?p.v:data[p.i][s.key])}`+
          (indexed?' (indice)':' unités')
        ));

        svg.appendChild(dot);
      });
    }

    const legend=document.createElement('div');
    legend.className='activity-legend';

    for(const s of specs) {
      const item=document.createElement('span');
      const swatch=document.createElement('i');
      swatch.style.background=s.color;
      item.append(swatch,document.createTextNode(s.label));
      legend.appendChild(item);
    }

    target.replaceChildren(svg,legend);
  }

  function render(data) {
    const rows=data.series;
    const last=rows[rows.length-1];

    $('activity-period').textContent=
      `${data.period.start} à ${data.period.end} · mois complets`;

    const cards=[
      ['U→P du dernier mois',fmt.format(last.up)+' unités'],
      ['P→P du dernier mois',fmt.format(last.pp)+' unités'],
      ['P→T du dernier mois',fmt.format(last.pt)+' unités'],
      ['Particuliers payeurs',fmt.format(last.active_users)],
      ['Professionnels receveurs',fmt.format(last.receiving_pros)]
    ];

    const box=$('activity-kpis');
    box.replaceChildren();

    cards.forEach(([title,value])=>{
      const node=document.createElement('div');
      node.className='activity-kpi';

      const name=document.createElement('div');
      name.className='name';
      name.textContent=title;

      const count=document.createElement('div');
      count.className='value';
      count.textContent=value;

      node.append(name,count);
      box.appendChild(node);
    });

    plot($('activity-volumes'),rows,specsVolume);
    plot($('activity-counts'),rows,specsCounts,true);

    const body=$('activity-rows');
    body.replaceChildren();

    rows.forEach(r=>{
      const tr=document.createElement('tr');

      for(const v of [
        r.month,
        fmt.format(r.up),
        fmt.format(r.pp),
        fmt.format(r.pt),
        fmt.format(r.active_users),
        fmt.format(r.receiving_pros),
        fmt.format(r.up_count)
      ]) {
        const td=document.createElement('td');
        td.textContent=v;
        tr.appendChild(td);
      }

      body.appendChild(tr);
    });
  }

  async function load() {
    const months=Number($('activity-months').value);
    if(![6,12,24].includes(months)) return;

    $('activity-refresh').disabled=true;
    $('activity-status').textContent=
      'Chargement des données agrégées…';

    try {
      const response=await fetch(
        `/api/modules/dynamiques-reseau/monthly?months=${months}`,
        {credentials:'same-origin',cache:'no-store'}
      );

      if(response.status===401) {
        throw new Error(
          'Authentification requise : connectez-vous à MLC Flux.'
        );
      }

      if(!response.ok) {
        throw new Error(`API indisponible (HTTP ${response.status}).`);
      }

      const payload=await response.json();

      if(payload.status!=='ok' ||
         !Array.isArray(payload.series) ||
         payload.series.length!==months) {
        throw new Error('Réponse API incomplète.');
      }

      const keys=[
        'up','pp','pt',
        'active_users','receiving_pros','up_count'
      ];

      for(const row of payload.series) {
        if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month) ||
           keys.some(k=>!Number.isFinite(row[k]))) {
          throw new Error('Données incohérentes.');
        }
      }

      render(payload);
      loaded=true;

      $('activity-status').textContent=
        `Données mises à jour · ${months} mois · `+
        'flux numériques uniquement.';

    } catch(error) {
      $('activity-status').textContent=error.message;
    } finally {
      $('activity-refresh').disabled=false;
    }
  }

  tab.addEventListener('click',()=>{
    if(!loaded) load();
  });

  $('activity-months').addEventListener('change',load);
  $('activity-refresh').addEventListener('click',load);
})();
