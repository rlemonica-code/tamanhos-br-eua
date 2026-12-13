{
const {useState,useMemo,useEffect}=React;
const f=n=>n==null?"—":String(n).replace(".",",");
const cm=n=>n.toFixed(1).replace(".",",");
const SYS={BR:"Brasil",EUA:"EUA",IT:"Itália",FR:"França",UK:"Reino Unido",EU:"Europa"};

// Cada linha: {v:{BR,EUA,...}, det:[[rótulo,valor]], cm?:número}
const shoe=(list)=>list.map(r=>({v:{BR:r[0],EUA:r[1]},cm:r[2],det:[["Comprimento do pé",cm(r[2])+" cm"]]}));
const letters=(list,fem)=>list.map(r=>({v:{BR:r[0],EUA:r[1]},det:[[fem?"Busto":"Peito",r[2]+" cm"],["Cintura",r[3]==="—"?"—":r[3]+" cm"],["Quadril",r[4]+" cm"]]}));

const CATS={
  M:[
    {id:"shoe",name:"Tênis",sys:["BR","EUA"],rows:shoe(SHOE_M),foot:true},
    {id:"let",name:"Camisetas P/M/G",sys:["BR","EUA"],rows:letters(LET_M,false),tip:"Camisetas, camisas, jaquetas, moletons, calças e shorts com letra. Medidas do corpo."},
    {id:"pant",name:"Calça",sys:["BR","EUA","IT"],rows:PANT_M.map(w=>({v:{BR:w+10,EUA:w,IT:w>=30?w+16:null},det:[["Cintura","≈ "+Math.round(w*2.54)+" cm ("+w+" pol)"]]})),
      tip:"Nos EUA o número é a cintura em polegadas: 32×30 é cintura 32, comprimento 30. A coluna Itália serve para calças de grife europeia."},
    {id:"col",name:"Camisa social",sys:["BR","EUA"],rows:COLLAR.map(r=>({v:{BR:r[1],EUA:r[0]},det:[["Colarinho",cm(r[0]*2.54)+" cm"]]})),
      tip:"Colarinho: nos EUA em polegadas; no Brasil e nas grifes europeias, o número em cm."},
    {id:"suit",name:"Terno e blazer",sys:["BR","EUA"],rows:SUIT.map(r=>({v:{BR:r[0]+10,EUA:r[0]},det:[["Peito",r[1]+" cm"]]})),
      tip:"O número brasileiro é o mesmo das grifes italianas e europeias (EUA + 10). Confira pela medida do peito."},
    {id:"brief",name:"Cueca",sys:["BR","EUA"],rows:BRIEF.map(r=>({v:{BR:"calça "+(r[1]+10)+"–"+(r[2]+10),EUA:r[0]},det:[["Cintura",Math.round(r[1]*2.54)+"–"+Math.round(r[2]*2.54)+" cm ("+r[1]+"–"+r[2]+" pol)"]]})),
      tip:"Nos EUA a cueca é escolhida pela cintura. Aqui aparece o número de calça brasileira equivalente."}
  ],
  F:[
    {id:"shoe",name:"Tênis",sys:["BR","EUA"],rows:shoe(SHOE_F),foot:true},
    {id:"let",name:"Roupas P/M/G",sys:["BR","EUA"],rows:letters(LET_F,true),tip:"Blusas, camisetas, jaquetas, moletons, calças e shorts com letra. Medidas do corpo."},
    {id:"num",name:"Vestido, saia e calça",sys:["BR","EUA","IT","FR","UK"],rows:NUM_F.map(u=>({v:{BR:u+34,EUA:u,IT:u<=16?u+36:null,FR:u<=16?u+32:null,UK:u<=16?u+4:null},det:[]})),
      tip:"Inclui as etiquetas de grifes europeias: Itália (IT), França (FR) e Reino Unido (UK)."},
    {id:"bra",name:"Sutiã",sys:["BR","EUA","EU"],bra:true,
      rows:BRA.flatMap(([b,first,bust])=>CUPS_US.map((c,i)=>i<first?null:({band:{BR:b+8,EUA:b,EU:65+(b-30)/2*5},cup:{BR:CUPS_BR[i],EUA:c,EU:CUPS_BR[i]},
        v:{BR:(b+8)+CUPS_BR[i],EUA:b+c,EU:(65+(b-30)/2*5)+CUPS_BR[i]},det:[["Busto",bust[i]+"–"+bust[i+1]+" cm"]]})).filter(Boolean)),
      tip:"No Brasil a banda é a americana + 8. Os bojos têm as mesmas letras, exceto DDD (EUA) = E (Brasil)."},
    {id:"panty",name:"Calcinha",sys:["BR","EUA"],rows:PANTY.map(r=>({v:{BR:"veste "+r[1].split("–").map(x=>+x+34).join("–"),EUA:r[0]},det:[["Numeração EUA",r[1]],["Quadril",r[2]+" cm"],["Cintura",r[3]+" cm"]]})),
      tip:"Tabela da Victoria's Secret. O Brasil não tem padrão único de letras para calcinha, então aparece o número de roupa brasileira equivalente."}
  ],
  K:[
    {id:"shoe",name:"Calçados",sys:["BR","EUA"],rows:shoe(SHOE_K),foot:true,tip:"Nos EUA, C é tamanho de criança pequena e Y é juvenil."},
    {id:"kids",name:"Roupas",sys:["BR","EUA"],rows:KIDS.map(r=>({v:{BR:r[0],EUA:r[1]},det:[]})),
      tip:"Roupa infantil varia muito por marca. Na loja, confira a altura indicada na etiqueta."}
  ]
};
const GNAME={M:"Masculino",F:"Feminino",K:"Infantil"};

const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

function Seg({label,value,options,onChange}){
  return <div className="seg" role="group" aria-label={label}>
    {options.map(([v,t])=><button key={v} aria-pressed={value===v} onClick={()=>onChange(v)}>{t}</button>)}
  </div>;
}

function App(){
  const [theme,setTheme]=useState(()=>store.get("tam-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
  const [g,setG]=useState("M");
  const [ci,setCi]=useState(0);
  const [dir,setDir]=useState("BR");
  const [sel,setSel]=useState(null);
  const [band,setBand]=useState(null);
  const [foot,setFoot]=useState("");
  useEffect(()=>{document.documentElement.dataset.theme=theme;store.set("tam-theme",theme)},[theme]);

  const C=CATS[g][ci];
  const from=C.sys.includes(dir)?dir:"BR";
  const to=from==="BR"?"EUA":"BR";
  const others=C.sys.filter(s=>s!==from&&s!==to);
  const rows=C.rows;
  const r=sel==null?null:rows[sel];
  const clear=()=>{setSel(null);setBand(null);setFoot("")};
  const pickG=v=>{setG(v);setCi(0);clear()};
  const pickC=i=>{setCi(i);clear()};

  // localizador pelo pé
  const fl=C.foot?rows.map(x=>x.cm):null;
  let footMsg=null;
  if(fl&&foot!==""){
    const v=parseFloat(foot.replace(",","."));
    if(!isFinite(v)||v<=0) footMsg="Digite só o número, por exemplo 26,5.";
    else if(v>fl[fl.length-1]) footMsg="Acima desta tabela ("+cm(fl[fl.length-1])+" cm)."+(g==="K"?" Use a tabela adulta.":" Procure numeração especial.");
    else if(v<fl[0]-0.5) footMsg="Abaixo desta tabela."+(g!=="K"?" Use a tabela infantil.":"");
    else footMsg="Entre dois números, fique com o maior. Meça os dois pés e use a medida maior.";
  }
  const onFoot=v=>{setFoot(v);const n=parseFloat(v.replace(",","."));
    if(isFinite(n)&&n>=fl[0]-0.5&&n<=fl[fl.length-1])setSel(fl.findIndex(x=>x>=n));};

  // sutiã: banda + bojo
  const bands=C.bra?[...new Set(rows.map(x=>x.band[from]))]:[];
  const curBand=C.bra?(band!=null?band:(r?r.band[from]:null)):null;
  const cups=C.bra?(from==="EUA"?CUPS_US:CUPS_BR):[];

  const chips=C.bra
    ? <>
        <h2>Banda (número) {SYS[from]}</h2>
        <div className="sizes">{bands.map(b=><button key={b} aria-pressed={curBand===b} onClick={()=>{setBand(b);const k=r?rows.findIndex(x=>x.band[from]===b&&x.cup[from]===r.cup[from]):-1;setSel(k>=0?k:null)}}>{b}</button>)}</div>
        <h2>Bojo (letra)</h2>
        <div className="sizes">{cups.map(c=>{const k=rows.findIndex(x=>x.band[from]===curBand&&x.cup[from]===c);
          return <button key={c} disabled={curBand==null||k<0} aria-pressed={r!=null&&r.cup[from]===c} onClick={()=>setSel(k)}>{c}</button>})}</div>
      </>
    : <>
        <h2>Seu tamanho {SYS[from]}</h2>
        <div className="sizes">{rows.map((x,i)=>x.v[from]==null?null:<button key={i} aria-pressed={sel===i} onClick={()=>{setSel(i);setFoot("")}}>{f(x.v[from])}</button>)}</div>
      </>;

  return <>
    <header className="top">
      <h1>Tamanhos BR ⇄ EUA</h1>
      <button className="theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")} aria-label={theme==="dark"?"Usar tema claro":"Usar tema escuro"}>
        {theme==="dark"
          ?<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          :<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>}
      </button>
    </header>

    <Seg label="Para quem" value={g} onChange={pickG} options={[["M","Masculino"],["F","Feminino"],["K","Infantil"]]}/>

    <nav className="tabs" role="tablist" aria-label="Tipo de peça">
      {CATS[g].map((c,i)=><button key={c.id} role="tab" aria-selected={ci===i} onClick={()=>pickC(i)}>{c.name}</button>)}
    </nav>

    <div className="ctl">
      <span className="lb">Etiqueta que você tem:</span>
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
      </>:<p className="empty">{C.bra&&curBand!=null?"Agora escolha o bojo.":"Escolha seu tamanho abaixo."}</p>}
    </section>

    <section>
      {chips}
      {C.tip&&<p className="hint">{C.tip}</p>}
      {C.foot&&<div className="foot">
        <label htmlFor="foot">Não sabe o número? Meça o pé do calcanhar à ponta do dedão.</label>
        <div className="in"><input id="foot" inputMode="decimal" placeholder={g==="K"?"17,5":"26,5"} value={foot} onChange={e=>onFoot(e.target.value)}/><span>cm</span></div>
        {footMsg&&<p className="hint">{footMsg}</p>}
      </div>}
    </section>

    <details className="chart">
      <summary>Tabela completa</summary>
      <div className="scroll"><table>
        <thead><tr>{C.sys.map(s=><th key={s}>{SYS[s]}</th>)}{rows[0].det.map(d=><th key={d[0]}>{d[0]}</th>)}</tr></thead>
        <tbody>{rows.map((x,i)=><tr key={i} className={sel===i?"on":""} onClick={()=>{setSel(i);setBand(C.bra?x.band[from]:null)}}>
          {C.sys.map(s=><td key={s}>{f(x.v[s])}</td>)}{x.det.map(d=><td key={d[0]}>{d[1]}</td>)}
        </tr>)}</tbody>
      </table></div>
    </details>
  </>;
}
ReactDOM.createRoot(document.getElementById("app")).render(<App/>);
}
