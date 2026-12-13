{
const {useState,useEffect,useMemo}=React;

// ---------- utilidades ----------
const f=n=>n==null?"—":String(n).replace(".",",");
const c1=n=>(Math.round(n*10)/10).toFixed(1).replace(".",",").replace(",0","");
const rng=s=>String(s).replace(/,/g,".").split("–").map(Number);
const SYS={BR:"Brasil",EUA:"EUA",IT:"Itália",FR:"França",UK:"Reino Unido",EU:"Europa"};
const G={masculino:{k:"M",name:"Masculino"},feminino:{k:"F",name:"Feminino"},infantil:{k:"K",name:"Infantil"}};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

// Busca por medida: primeira linha cujo limite superior comporta a medida (entre dois tamanhos, fica o maior)
function byMax(rows,get,v,below,above){
  const first=get(rows[0]),last=get(rows[rows.length-1]);
  if(v<first[0]-4) return {msg:below||"Medida abaixo desta tabela."};
  if(v>last[1]) return {msg:above||"Medida acima desta tabela."};
  return {i:rows.findIndex(r=>v<=get(r)[1])};
}

// ---------- como medir ----------
const HOW={
  pe:["Comprimento do pé","Fique em pé sobre uma folha de papel com o peso dos dois pés igual. Peça para alguém marcar a ponta do dedão e a parte de trás do calcanhar e meça com régua. Meça os dois pés e use o maior."],
  peito:["Peito","Passe a fita métrica na parte mais larga do peito, logo abaixo das axilas, reta nas costas e sem apertar."],
  busto:["Busto","Passe a fita na parte mais cheia do busto, reta nas costas, de preferência com um sutiã sem bojo."],
  abaixo:["Abaixo do busto","Passe a fita bem justa logo abaixo do busto, onde fica o elástico do sutiã."],
  cintura:["Cintura","Meça a parte mais fina do tronco, onde o corpo dobra de lado, sem encolher a barriga."],
  quadril:["Quadril","Com os pés juntos, meça a parte mais larga do quadril e do bumbum."],
  colarinho:["Colarinho","Meça a volta do pescoço na altura do pomo de adão, deixando um dedo de folga entre a fita e a pele."],
  altura:["Altura","Na roupa infantil, a altura da criança é a referência mais segura. Etiquetas americanas costumam trazer altura e peso."]
};

// ---------- construção das peças ----------
const shoe=list=>({sys:["BR","EUA"],how:["pe"],
  rows:list.map(r=>({v:{BR:r[0],EUA:r[1]},cm:r[2],det:[["Comprimento do pé",c1(r[2])+" cm"]]})),
  find:{fields:[["pe","Comprimento do pé"]],pick:(rows,x)=>byMax(rows,r=>[r.cm-0.5,r.cm],x.pe,"Medida abaixo desta tabela. Veja a tabela infantil.","Medida acima desta tabela. Procure numeração especial.")}});

const letters=(list,fem)=>({sys:["BR","EUA"],how:[fem?"busto":"peito","cintura","quadril"],
  rows:list.map(r=>({v:{BR:r[0],EUA:r[1]},chest:rng(r[2]),det:[[fem?"Busto":"Peito",r[2]+" cm"],["Cintura",r[3]==="—"?"—":r[3]+" cm"],["Quadril",r[4]+" cm"]]})),
  find:{fields:[[fem?"busto":"peito",fem?"Busto":"Peito"]],pick:(rows,x)=>byMax(rows,r=>r.chest,x[fem?"busto":"peito"])}});

const fnum=NUM_F_MEAS.map(m=>({v:{BR:m[0]+34,EUA:m[0],IT:m[0]<=16?m[0]+36:null,FR:m[0]<=16?m[0]+32:null,UK:m[0]<=16?m[0]+4:null},
  m:{busto:m[1],cintura:m[2],quadril:m[3]},det:[["Busto",c1(m[1])+" cm"],["Cintura",c1(m[2])+" cm"],["Quadril",c1(m[3])+" cm"]]}));
const fnumFind=keys=>({fields:keys.map(k=>[k,HOW[k][0]]),pick:(rows,x)=>{
  let best=-1;
  for(const k of keys){if(x[k]==null)continue;const r=byMax(rows,row=>[row.m[k]-3,row.m[k]],x[k]);if(r.msg)return r;best=Math.max(best,r.i)}
  return best<0?null:{i:best,note:keys.length>1?"Quando as medidas apontam tamanhos diferentes, fica o maior.":null}}});

const pantRows=PANT_M.map(w=>({v:{BR:w+10,EUA:w,IT:w>=30?w+16:null},w,det:[["Cintura","≈ "+Math.round(w*2.54)+" cm ("+w+" pol)"]]}));
const waistFind={fields:[["cintura","Cintura"]],pick:(rows,x)=>byMax(rows,r=>[(r.w-2)*2.54,(r.w+0.5)*2.54],x.cintura)};
const suitRows=SUIT.map(r=>({v:{BR:r[0]+10,EUA:r[0],IT:r[0]+10},chest:rng(r[1]),det:[["Peito",r[1]+" cm"]]}));
const collarRows=COLLAR.map(r=>({v:{BR:r[1],EUA:r[0],IT:r[1]},col:r[0]*2.54,det:[["Colarinho",c1(r[0]*2.54)+" cm"]]}));
const collarFind={fields:[["colarinho","Colarinho"]],pick:(rows,x)=>byMax(rows,r=>[r.col-1.3,r.col+0.3],x.colarinho)};

const braRows=BRA.flatMap(([b,first,bust])=>CUPS_US.map((c,i)=>i<first?null:({
  band:{BR:b+8,EUA:b,EU:65+(b-30)/2*5},cup:{BR:CUPS_BR[i],EUA:c,EU:CUPS_BR[i]},bust:[bust[i],bust[i+1]],
  v:{BR:(b+8)+CUPS_BR[i],EUA:b+c,EU:(65+(b-30)/2*5)+CUPS_BR[i]},det:[["Busto",bust[i]+"–"+bust[i+1]+" cm"]]})).filter(Boolean));

const CATS={
  M:[
    {id:"tenis",name:"Tênis e calçados",desc:"Numeração e comprimento do pé",src:"Nike Brasil",...shoe(SHOE_M)},
    {id:"camisetas",name:"Camisetas, moletons e jaquetas",desc:"P, M, G… com medidas do corpo",src:"Nike Brasil",...letters(LET_M,false)},
    {id:"calca",name:"Calça, jeans e bermuda",desc:"Número do Brasil, dos EUA e da Itália",src:"Equivalência de mercado (BR = cintura EUA + 10) e Wearview (Itália)",
      sys:["BR","EUA","IT"],rows:pantRows,how:["cintura"],find:waistFind,
      tip:"Nos EUA o número é a cintura em polegadas. Etiqueta 32×30 quer dizer cintura 32 e comprimento de perna 30."},
    {id:"camisa",name:"Camisa social",desc:"Colarinho em polegadas e em cm",src:"Wearview (conversão polegadas → cm)",
      sys:["BR","EUA"],rows:collarRows,how:["colarinho"],find:collarFind,
      tip:"No Brasil e na Europa o número da camisa é o colarinho em cm; nos EUA, em polegadas."},
    {id:"terno",name:"Terno e blazer",desc:"Paletó pelo peito",src:"Hockerty",
      sys:["BR","EUA"],rows:suitRows,how:["peito"],find:{fields:[["peito","Peito"]],pick:(rows,x)=>byMax(rows,r=>r.chest,x.peito)},
      tip:"O número brasileiro do paletó é o mesmo das grifes italianas e europeias: EUA + 10. Na loja, prove: a medida do peito é a referência."},
    {id:"cueca",name:"Cueca",desc:"Pela medida da cintura",src:"Hanes",
      sys:["BR","EUA"],how:["cintura"],
      rows:BRIEF.map(r=>({v:{BR:"calça "+(r[1]+10)+"–"+(r[2]+10),EUA:r[0]},w:[r[1],r[2]],det:[["Cintura",Math.round(r[1]*2.54)+"–"+Math.round(r[2]*2.54)+" cm ("+r[1]+"–"+r[2]+" pol)"]]})),
      find:{fields:[["cintura","Cintura"]],pick:(rows,x)=>byMax(rows,r=>[r.w[0]*2.54,(r.w[1]+0.5)*2.54],x.cintura)},
      tip:"Nos EUA a cueca vai por letra conforme a cintura. Como no Brasil não há padrão único de letra para cueca, aparece o número de calça equivalente."},
    {id:"grifes",name:"Grifes italianas",desc:"Paletó, calça e camisa com etiqueta IT",src:"Hockerty e Wearview",defFrom:"IT",
      variants:[
        {name:"Paletó e terno",sys:["IT","EUA","BR"],rows:suitRows,how:["peito"],find:{fields:[["peito","Peito"]],pick:(rows,x)=>byMax(rows,r=>r.chest,x.peito)}},
        {name:"Calça",sys:["IT","EUA","BR"],rows:pantRows.filter(r=>r.v.IT!=null),how:["cintura"],find:waistFind},
        {name:"Camisa",sys:["IT","EUA","BR"],rows:collarRows,how:["colarinho"],find:collarFind}],
      tip:"Grifes italianas e europeias usam a numeração da Itália. Calça italiana = cintura EUA + 16."}
  ],
  F:[
    {id:"tenis",name:"Tênis e calçados",desc:"Numeração e comprimento do pé",src:"Nike Brasil",...shoe(SHOE_F)},
    {id:"blusas",name:"Blusas, camisetas e moletons",desc:"P, M, G… com medidas do corpo",src:"Nike Brasil",...letters(LET_F,true)},
    {id:"vestido",name:"Vestido e saia",desc:"Numeração 34, 36, 38… e 0, 2, 4…",src:"Equivalência de mercado (BR = EUA + 34) e Victoria's Secret (medidas)",
      sys:["BR","EUA"],rows:fnum,how:["busto","quadril"],find:fnumFind(["busto","quadril"]),
      tip:"No vestido vale o busto; na saia, o quadril. Medidas do corpo da tabela da Victoria's Secret."},
    {id:"calca",name:"Calça, jeans e shorts",desc:"Numeração e jeans por cintura",src:"Equivalência de mercado e Victoria's Secret (medidas)",
      sys:["BR","EUA"],rows:fnum,how:["cintura","quadril"],find:fnumFind(["cintura","quadril"]),
      tip:"Jeans americano numerado 24, 25, 26… é a cintura em polegadas. Multiplique por 2,54 e use a busca pela cintura abaixo."},
    {id:"sutia",name:"Sutiã",desc:"Banda e bojo",src:"Cotton On Brasil",bra:true,
      sys:["BR","EUA","EU"],rows:braRows,how:["abaixo","busto"],
      find:{fields:[["abaixo","Abaixo do busto"],["busto","Busto"]],pick:(rows,x)=>{
        if(x.abaixo==null||x.busto==null)return {msg:"Preencha as duas medidas."};
        const b=BRA_UNDER.find(u=>x.abaixo<=u[2]);
        if(x.abaixo<BRA_UNDER[0][1]-3||!b)return {msg:"Medida abaixo do busto fora desta tabela (61 a 86 cm)."};
        const inBand=rows.map((r,i)=>[r,i]).filter(([r])=>r.band.EUA===b[0]);
        const hit=inBand.find(([r])=>x.busto<=r.bust[1]);
        if(x.busto<inBand[0][0].bust[0]-3)return {msg:"Busto pequeno para esta banda. Confira as medidas."};
        if(!hit)return {msg:"Busto acima dos bojos desta tabela. Procure uma loja com bojos maiores."};
        return {i:hit[1]};}},
      tip:"No Brasil a banda é a americana + 8. As letras do bojo são iguais, exceto DDD (EUA) = E (Brasil)."},
    {id:"calcinha",name:"Calcinha",desc:"Pela medida do quadril",src:"Victoria's Secret",
      sys:["BR","EUA"],how:["quadril"],
      rows:PANTY.map(r=>({v:{BR:"veste "+r[1].split("–").map(x=>+x+34).join("–"),EUA:r[0]},hip:rng(r[2]),det:[["Numeração EUA",r[1]],["Quadril",r[2]+" cm"],["Cintura",r[3]+" cm"]]})),
      find:{fields:[["quadril","Quadril"]],pick:(rows,x)=>byMax(rows,r=>[r.hip[0],r.hip[1]||r.hip[0]],x.quadril)},
      tip:"Como no Brasil não há padrão único de letra para calcinha, aparece o número de roupa brasileira equivalente."},
    {id:"grifes",name:"Grifes europeias",desc:"Etiquetas da Itália, França e Reino Unido",src:"Wearview",defFrom:"IT",
      sys:["IT","FR","UK","EUA","BR"],rows:fnum.filter(r=>r.v.IT!=null),how:["busto","quadril"],find:fnumFind(["busto","quadril"]),
      tip:"Vale para vestidos, saias, blusas, casacos e calças de grifes europeias."}
  ],
  K:[
    {id:"calcados",name:"Calçados",desc:"Numeração e comprimento do pé",src:"Nike Brasil",...shoe(SHOE_K),
      tip:"Nos EUA, C é tamanho de criança pequena e Y é juvenil."},
    {id:"roupas",name:"Roupas",desc:"Numeração 2 a 16",src:"Equivalência de mercado",
      sys:["BR","EUA"],rows:KIDS.map(r=>({v:{BR:r[0],EUA:r[1]},det:[]})),how:["altura"],
      tip:"Roupa infantil varia muito por marca. Na loja, confira a altura indicada na etiqueta."}
  ]
};

// ---------- componentes ----------
function Seg({label,value,options,onChange}){
  return <div className="seg" role="group" aria-label={label}>
    {options.map(([v,t])=><button key={v} aria-pressed={value===v} onClick={()=>onChange(v)}>{t}</button>)}
  </div>;
}
const Chev=()=><svg className="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>;

function Home(){
  const sum={M:"Tênis, camisetas, calça, camisa, terno, cueca e grifes",F:"Tênis, blusas, vestido, calça, sutiã, calcinha e grifes",K:"Calçados e roupas"};
  return <>
    <p className="lead">Para quem é a peça?</p>
    <div className="cards">
      {Object.entries(G).map(([slug,g])=><a key={slug} className="card" href={"#"+slug}>
        <span><strong>{g.name}</strong><small>{sum[g.k]}</small></span><Chev/>
      </a>)}
    </div>
    <p className="hint">Funciona sem internet depois de aberto uma vez. Tamanhos de tênis, roupas e lingerie convertidos entre Brasil, EUA e etiquetas europeias.</p>
    <footer className="foot-src"><p>Fontes: tênis adulto e infantil e P/M/G — <a href="https://static.nike.com.br/web/prd/tabela-de-medidas.html">Nike Brasil</a>; sutiã — <a href="https://cottonon.com/BR/size-guide-women-lingerie.html?lang=pt">Cotton On Brasil</a>; calcinha — <a href="https://customercare.victoriassecret.com/s/article/2052">Victoria's Secret</a>; cueca — Hanes; terno — <a href="https://www.hockerty.com/en-us/blog/suit-size-chart-guide">Hockerty</a>; grifes europeias e camisa — <a href="https://www.wearview.co/conversion-charts/womens-international-size-conversion-chart">Wearview</a>; numeração feminina, calça masculina e infantil — equivalência padrão de mercado (<a href="https://www.essemundoenosso.com.br/tamanho-de-roupas-nos-eua-brasil-tabela-de-conversao/">Esse Mundo É Nosso</a>).</p>
<p>Cada marca tem sua forma. Na dúvida, confira a tabela da marca e as medidas em cm; no tênis, o comprimento do pé é a referência mais segura.</p></footer>
  </>;
}

function Section({slug}){
  const g=G[slug];
  return <>
    <a className="back" href="#">‹ Início</a>
    <h1 className="title">{g.name}</h1>
    <div className="list">
      {CATS[g.k].map(c=><a key={c.id} className="item" href={"#"+slug+"-"+c.id}>
        <span><strong>{c.name}</strong><small>{c.desc}</small></span><Chev/>
      </a>)}
    </div>
  </>;
}

function Category({slug,cat}){
  const g=G[slug];
  const [vi,setVi]=useState(0);
  const C=cat.variants?{...cat,...cat.variants[vi]}:cat;
  const [dir,setDir]=useState(cat.defFrom||"BR");
  const [sel,setSel]=useState(null);
  const [band,setBand]=useState(null);
  const [vals,setVals]=useState({});
  const from=C.sys.includes(dir)?dir:C.sys[0];
  const to=from==="BR"?"EUA":"BR";
  const others=C.sys.filter(s=>s!==from&&s!==to);
  const rows=C.rows;
  const r=sel==null?null:rows[sel];

  const found=useMemo(()=>{
    if(!C.find)return null;
    const any=C.find.fields.some(([k])=>vals[k]!=null);
    if(!any)return null;
    return C.find.pick(rows,vals);
  },[vals,vi]);
  useEffect(()=>{if(found&&found.i!=null){setSel(found.i);setBand(null)}},[found]);

  const setVal=(k,s)=>{const n=parseFloat(String(s).replace(",","."));setVals(v=>({...v,[k]:isFinite(n)&&n>0?n:null,["_"+k]:s}))};

  const bands=C.bra?[...new Set(rows.map(x=>x.band[from]))]:[];
  const curBand=C.bra?(band!=null?band:(r?r.band[from]:null)):null;
  const cups=C.bra?(from==="EUA"?CUPS_US:CUPS_BR):[];

  return <>
    <a className="back" href={"#"+slug}>‹ {g.name}</a>
    <h1 className="title">{cat.name}</h1>
    <p className="sub">{g.name}</p>

    {cat.variants&&<div className="ctl"><Seg label="Peça" value={vi} onChange={v=>{setVi(v);setSel(null);setVals({})}} options={cat.variants.map((v,i)=>[i,v.name])}/></div>}
    <div className="ctl">
      <span className="lb">Etiqueta da peça:</span>
      <Seg label="Etiqueta" value={from} onChange={v=>{setDir(v);setBand(null)}} options={C.sys.map(s=>[s,SYS[s]])}/>
    </div>

    <section className="res" aria-live="polite">
      {r?<>
        <div className="pair">
          <div><small>{SYS[from]}</small><strong>{f(r.v[from])}</strong></div>
          <span className="arr" aria-hidden="true">→</span>
          <div className="to"><small>{SYS[to]}</small><strong>{f(r.v[to])}</strong></div>
        </div>
        {(others.length>0||r.det.length>0)&&<dl>
          {others.map(s=><div key={s}><dt>{SYS[s]}</dt><dd>{f(r.v[s])}</dd></div>)}
          {r.det.map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}
        </dl>}
      </>:<p className="empty">{C.bra&&curBand!=null?"Agora escolha o bojo.":(C.bra?"Escolha a banda e o bojo.":"Toque no seu tamanho "+SYS[from]+".")}</p>}
    </section>

    {C.bra?<>
      <h2>Banda (número) {SYS[from]}</h2>
      <div className="sizes">{bands.map(b=><button key={b} aria-pressed={curBand===b} onClick={()=>{setBand(b);const k=r?rows.findIndex(x=>x.band[from]===b&&x.cup[from]===r.cup[from]):-1;setSel(k>=0?k:null)}}>{b}</button>)}</div>
      <h2>Bojo (letra)</h2>
      <div className="sizes">{cups.map(c=>{const k=rows.findIndex(x=>x.band[from]===curBand&&x.cup[from]===c);
        return <button key={c} disabled={curBand==null||k<0} aria-pressed={r!=null&&r.cup[from]===c} onClick={()=>setSel(k)}>{c}</button>})}</div>
    </>:<>
      <h2>Tamanho {SYS[from]}</h2>
      <div className="sizes">{rows.map((x,i)=>x.v[from]==null?null:<button key={i} aria-pressed={sel===i} onClick={()=>setSel(i)}>{f(x.v[from])}</button>)}</div>
    </>}
    {C.tip&&<p className="hint">{C.tip}</p>}

    <div className="blocks">
      {C.find&&<details open>
        <summary>Descobrir pelas minhas medidas</summary>
        <div className="fields">
          {C.find.fields.map(([k,l])=><label key={k}><span>{l}</span>
            <span className="in"><input inputMode="decimal" placeholder="0" value={vals["_"+k]||""} onChange={e=>setVal(k,e.target.value)}/><span>cm</span></span>
          </label>)}
        </div>
        {found&&<p className={"found"+(found.msg?" warn":"")}>
          {found.msg?found.msg:<>Seu tamanho: <strong>{SYS[from]} {f(rows[found.i].v[from])}</strong>, <strong>{SYS[to]} {f(rows[found.i].v[to])}</strong>. {found.note||"Entre dois tamanhos, fica o maior."}</>}
        </p>}
      </details>}
      <details>
        <summary>Como medir</summary>
        <dl className="how">{C.how.map(k=><div key={k}><dt>{HOW[k][0]}</dt><dd>{HOW[k][1]}</dd></div>)}</dl>
      </details>
      <details>
        <summary>Tabela completa</summary>
        <div className="scroll"><table>
          <thead><tr>{C.sys.map(s=><th key={s}>{SYS[s]}</th>)}{rows[0].det.map(d=><th key={d[0]}>{d[0]}</th>)}</tr></thead>
          <tbody>{rows.map((x,i)=><tr key={i} className={sel===i?"on":""} onClick={()=>{setSel(i);setBand(null)}}>
            {C.sys.map(s=><td key={s}>{f(x.v[s])}</td>)}{x.det.map(d=><td key={d[0]}>{d[1]}</td>)}
          </tr>)}</tbody>
        </table></div>
      </details>
    </div>
    <p className="src">Fonte: {cat.src}. Cada marca tem sua forma; na dúvida, confira a tabela da marca.</p>
  </>;
}

function App(){
  const [theme,setTheme]=useState(()=>store.get("tam-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
  const [hash,setHash]=useState(location.hash.slice(1));
  useEffect(()=>{document.documentElement.dataset.theme=theme;store.set("tam-theme",theme)},[theme]);
  useEffect(()=>{const h=()=>{setHash(location.hash.slice(1));window.scrollTo(0,0)};addEventListener("hashchange",h);return()=>removeEventListener("hashchange",h)},[]);

  const [slug,cid]=hash.split(/-(.+)/);
  const g=G[slug];
  const cat=g&&cid?CATS[g.k].find(c=>c.id===cid):null;
  let view=<Home/>;
  if(g&&cat) view=<Category key={hash} slug={slug} cat={cat}/>;
  else if(g&&!cid) view=<Section slug={slug}/>;

  return <>
    <header className="top">
      <a href="#" className="brand">Tamanhos BR ⇄ EUA</a>
      <button className="theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")} aria-label={theme==="dark"?"Usar tema claro":"Usar tema escuro"}>
        {theme==="dark"
          ?<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          :<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>}
      </button>
    </header>
    <main>{view}</main>
  </>;
}
ReactDOM.createRoot(document.getElementById("app")).render(<App/>);
}
