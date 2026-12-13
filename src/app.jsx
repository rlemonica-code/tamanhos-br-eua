{
const {useState,useMemo,useEffect}=React;
const f=n=>typeof n==="number"?String(n).replace(".",","):n;

const CATS={
  shoe:{name:"Tênis",gender:true,
    rows:g=>(g==="F"?SHOE_F:SHOE_M).map(r=>({br:r[0],us:r[1],det:[["Comprimento do pé",r[2].toFixed(1).replace(".",",")+" cm"]]})),
    cols:["BR","EUA","Pé (cm)"],cell:r=>[f(r.br),f(r.us),r.det[0][1].replace(" cm","")]},
  let:{name:"Roupas P/M/G",gender:true,
    rows:g=>(g==="F"?LET_F:LET_M).map(r=>({br:r[0],us:r[1],det:[[g==="F"?"Busto":"Peito",r[2]+" cm"],["Cintura",r[3]==="—"?"—":r[3]+" cm"],["Quadril",r[4]+" cm"]]})),
    cols:["BR","EUA","Peito/busto","Cintura","Quadril"],cell:r=>[r.br,r.us,...r.det.map(d=>d[1].replace(" cm",""))],
    tip:"Camisetas, camisas, jaquetas, moletons, calças e shorts com letra. Medidas do corpo em cm."},
  numf:{name:"Feminino numérico",gender:false,fixed:"F",
    rows:()=>NUM_F.map(r=>({br:r[0],us:r[1],det:[]})),cols:["BR","EUA"],cell:r=>[r.br,r.us],
    tip:"Vestidos, saias, blusas e calças femininas com numeração."},
  pant:{name:"Calça masculina",gender:false,fixed:"M",
    rows:()=>PANT_M.map(r=>({br:r[0],us:r[1],det:[["Cintura","≈ "+r[2]+" cm ("+r[1]+" pol)"]]})),
    cols:["BR","EUA (pol)","Cintura (cm)"],cell:r=>[r.br,r.us,r.det[0][1].split(" (")[0].replace("≈ ","")],
    tip:"Jeans e calças sociais. Nos EUA o número é a cintura em polegadas: 32×30 é cintura 32, comprimento 30."},
  col:{name:"Camisa social",gender:false,fixed:"M",
    rows:()=>COLLAR.map(r=>({br:r[0],us:r[1],det:[["Colarinho",(r[1]*2.54).toFixed(1).replace(".",",")+" cm"]]})),
    cols:["BR (cm)","EUA (pol)","Colarinho exato"],cell:r=>[r.br,f(r.us),r.det[0][1]],
    tip:"Número do colarinho: no Brasil em cm, nos EUA em polegadas."}
};

const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

function Seg({label,value,options,onChange}){
  return <div className="seg" role="group" aria-label={label}>
    {options.map(([v,t])=><button key={v} aria-pressed={value===v} onClick={()=>onChange(v)}>{t}</button>)}
  </div>;
}

function App(){
  const [theme,setTheme]=useState(()=>store.get("tam-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
  const [cat,setCat]=useState("shoe");
  const [g,setG]=useState("M");
  const [dir,setDir]=useState("br");
  const [sel,setSel]=useState(null);
  const [foot,setFoot]=useState("");
  useEffect(()=>{document.documentElement.dataset.theme=theme;store.set("tam-theme",theme)},[theme]);

  const C=CATS[cat];
  const gender=C.gender?g:C.fixed;
  const rows=useMemo(()=>C.rows(gender),[cat,gender]);
  const r=sel==null?null:rows[sel];
  const reset=fn=>{fn();setSel(null);setFoot("")};
  const from=dir==="br"?"BR":"EUA", to=dir==="br"?"EUA":"BR";
  const list=gender==="F"?SHOE_F:SHOE_M;

  let footMsg=null;
  if(cat==="shoe"&&foot!==""){
    const v=parseFloat(foot.replace(",","."));
    if(!isFinite(v)||v<=0) footMsg="Digite só o número, por exemplo 26,5.";
    else if(v>list[list.length-1][2]) footMsg="Acima da tabela adulta ("+f(list[list.length-1][2])+" cm). Procure numeração especial.";
    else if(v<list[0][2]-0.5) footMsg="Abaixo da tabela adulta. Use a numeração infantil.";
    else footMsg="Entre dois números, fique com o maior. Meça os dois pés e use a medida maior.";
  }
  const onFoot=v=>{setFoot(v);const n=parseFloat(v.replace(",","."));
    if(isFinite(n)&&n>=list[0][2]-0.5&&n<=list[list.length-1][2])setSel(list.findIndex(x=>x[2]>=n));};

  return <>
    <header className="top">
      <h1>Tamanhos BR ⇄ EUA</h1>
      <button className="theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")} aria-label={theme==="dark"?"Usar tema claro":"Usar tema escuro"}>
        {theme==="dark"
          ?<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          :<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>}
      </button>
    </header>

    <nav className="tabs" role="tablist" aria-label="Tipo de peça">
      {Object.entries(CATS).map(([k,c])=><button key={k} role="tab" aria-selected={cat===k} onClick={()=>reset(()=>setCat(k))}>{c.name}</button>)}
    </nav>

    <div className="ctl">
      {C.gender
        ?<Seg label="Gênero" value={g} onChange={v=>reset(()=>setG(v))} options={[["M","Masculino"],["F","Feminino"]]}/>
        :<span className="fixed">{gender==="F"?"Feminino":"Masculino"}</span>}
      <Seg label="Sentido" value={dir} onChange={setDir} options={[["br","BR → EUA"],["us","EUA → BR"]]}/>
    </div>

    <section className="res" aria-live="polite">
      {r?<>
        <div className="pair">
          <div><small>{from}</small><strong>{f(dir==="br"?r.br:r.us)}</strong></div>
          <span className="arr" aria-hidden="true">→</span>
          <div className="to"><small>{to}</small><strong>{f(dir==="br"?r.us:r.br)}</strong></div>
        </div>
        {r.det.length>0&&<dl>{r.det.map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
      </>:<p className="empty">Escolha seu tamanho {from} abaixo.</p>}
    </section>

    <section>
      <h2>Seu tamanho {from}</h2>
      <div className="sizes">
        {rows.map((x,i)=><button key={i} aria-pressed={sel===i} onClick={()=>{setSel(i);setFoot("")}}>{f(dir==="br"?x.br:x.us)}</button>)}
      </div>
      {C.tip&&<p className="hint">{C.tip}</p>}
      {cat==="shoe"&&<div className="foot">
        <label htmlFor="foot">Não sabe o número? Meça o pé do calcanhar à ponta do dedão.</label>
        <div className="in"><input id="foot" inputMode="decimal" placeholder="26,5" value={foot} onChange={e=>onFoot(e.target.value)}/><span>cm</span></div>
        {footMsg&&<p className="hint">{footMsg}</p>}
      </div>}
    </section>

    <details className="chart">
      <summary>Tabela completa</summary>
      <div className="scroll"><table>
        <thead><tr>{C.cols.map(c=><th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((x,i)=><tr key={i} className={sel===i?"on":""} onClick={()=>setSel(i)}>{C.cell(x).map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody>
      </table></div>
    </details>
  </>;
}
ReactDOM.createRoot(document.getElementById("app")).render(<App/>);
}
