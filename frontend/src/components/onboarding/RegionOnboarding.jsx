import { useState } from "react";
import { useRegions } from "../../hooks/queries/useRegions";
import { T } from "../../data/translations";

export default function RegionOnboarding({lang,setLang,onComplete}){
  const [sel,setSel]=useState(null);
  const [q,setQ]=useState("");
  const t=T[lang];

  const { data: regions = [], isLoading, error } = useRegions();

  const list = regions.filter(r => 
    (r.nameUz && r.nameUz.toLowerCase().includes(q.toLowerCase())) || 
    (r.nameRu && r.nameRu.toLowerCase().includes(q.toLowerCase()))
  );

  return(
    <div className="onboard-overlay">
      <div className="onboard-sheet">
        <div className="onboard-top"><div className="lang-toggle">{["uz","ru"].map(l=><button key={l} className={`lang-btn${lang===l?" active":""}`} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div></div>
        <div className="onboard-hero"><div className="onboard-drop">💧</div><h1 className="onboard-title">{t.welcome}</h1><p className="onboard-sub">{t.welcomeSub}</p></div>
        <div className="onboard-sw"><span className="osi">🔍</span><input className="onboard-search" placeholder={t.selectRegion+"..."} value={q} onChange={e=>setQ(e.target.value)}/></div>
        
        {isLoading ? (
          <div className="region-grid" style={{ minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="spinner"></div> {/* You might want to style this class or use inline styles */}
            <span style={{color: '#94a3b8'}}>Loading regions...</span>
          </div>
        ) : error ? (
           <div className="region-grid" style={{ minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'red' }}>
            Failed to load regions
          </div>
        ) : (
          <div className="region-grid">
            {list.map((r,i)=>(
              <button key={r.id} className={`region-tile${sel?.id===r.id?" selected":""}`} onClick={()=>setSel(r)} style={{animationDelay:`${i*25}ms`}}>
                <span className="rn">{lang==="uz"?r.nameUz:r.nameRu}</span>
                {sel?.id===r.id&&<span className="rc">✓</span>}
              </button>
            ))}
          </div>
        )}
        
        <div className="onboard-footer"><button className={`btn-cta${sel?" ready":""}`} disabled={!sel} onClick={()=>sel&&onComplete(sel)}>{sel?`${t.continue} →`:t.selectRegion}</button></div>
      </div>
    </div>
  );
}
