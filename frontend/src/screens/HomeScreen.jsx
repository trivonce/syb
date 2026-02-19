import { useState } from "react";
import { SRC } from "../data/constants";
import { useSellers } from "../hooks/queries/useSellers";
import { IMG } from "../lib/images";
import { fmtP } from "../lib/utils";
import Stars from "../components/ui/Stars";
import SkeletonSellerCard from "../components/ui/SkeletonSellerCard";

export default function HomeScreen({lang,t,region,setRegion,onOpenSeller}){
  const [q,setQ]=useState("");const [showSearch,setShowSearch]=useState(false);const [filter,setFilter]=useState("ALL");const [sort,setSort]=useState("rating");const [exp,setExp]=useState(null);
  const filters=[{k:"ALL",l:t.filterAll},{k:"FILTERED_TAP",l:t.filterFiltered},{k:"UNDERGROUND",l:t.filterUnderground},{k:"SPRING",l:t.filterSpring},{k:"MIXED",l:t.filterMixed}];

  const { data: rawSellers = [], isLoading } = useSellers(region?.id);

  // Map backend data to frontend model
  const sellers = rawSellers.map(s => ({
    id: s.id,
    name: s.name,
    desc: s.description,
    source: s.waterSource, // assuming enum matches
    rating: 5.0, // mock
    reviews: 120, // mock
    dist: 2.4, // mock
    fee: Number(s.deliveryFee),
    products: s.products.map(p => ({
      name: p.name,
      price: Number(p.pricePerBottle),
      dep: Number(p.depositPerBottle)
    })),
    tags: ["Premium", "Eco"], // mock
    color: "#3b82f6", // mock
    badge: null,
    regionIds: s.regions.map(r => r.regionId),
    districtName: { uz: "Toshkent", ru: "Ташкент" } // mock
  }))
  .filter(s=>filter==="ALL"||s.source===filter)
  .filter(s=>{const v=q.toLowerCase();return s.name.toLowerCase().includes(v)||(s.desc||"").toLowerCase().includes(v);})
  .sort((a,b)=>sort==="rating"?b.rating-a.rating:sort==="price"?a.products[0]?.price-b.products[0]?.price:a.dist-b.dist);

  return(
    <div className="screen-inner">
      <div className="page-header sticky-header">
        {showSearch?(
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <div style={{position:"relative",flex:1}}>
              <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#94a3b8",display:"flex",pointerEvents:"none"}}><svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M13 13l-2.5-2.5" strokeLinecap="round"/></svg></span>
              <input className="search-inp" autoFocus placeholder={t.searchPlaceholder} value={q} onChange={e=>setQ(e.target.value)} style={{paddingLeft:34}}/>
            </div>
            <button onClick={()=>{setShowSearch(false);setQ("");}} style={{border:"none",background:"transparent",color:"#0ea5e9",fontWeight:600,fontFamily:"'DM Sans',sans-serif",cursor:"pointer"}}>{lang==="uz"?"Bekor":"Отмена"}</button>
          </div>
        ):(
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div><h2 className="page-title">💧 <span style={{color:"#0ea5e9"}}>Suv</span>Bozor</h2><button className="region-pill" onClick={()=>setRegion(null)}>📍 {lang==="uz"?region.nameUz:region.nameRu} ▾</button></div>
            <button onClick={()=>setShowSearch(true)} style={{border:"none",background:"#f1f5f9",width:40,height:40,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#1a1a2e"}}>
              <svg width="20" height="20" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M13 13l-2.5-2.5" strokeLinecap="round"/></svg>
            </button>
          </div>
        )}
        <div className="filters-row">{filters.map(f=><button key={f.k} className={`chip${filter===f.k?" chip-a":""}`} onClick={()=>setFilter(f.k)}>{f.l}</button>)}</div>
      </div>
      <div className="results-bar"><span className="rl"><b>{sellers.length}</b> {t.sellers} · 📍 {t.nearby}</span><select className="sort-sel" value={sort} onChange={e=>setSort(e.target.value)}><option value="rating">⭐ {t.sortRating}</option><option value="price">💰 {t.sortPrice}</option><option value="distance">📍 {t.sortDistance}</option></select></div>
      <div className="cards-list">
        {isLoading ? (
          <>
            <SkeletonSellerCard />
            <SkeletonSellerCard />
            <SkeletonSellerCard />
          </>
        ) : sellers.length===0?(
          <div className="empty-state"><div style={{fontSize:44}}>🔍</div><div className="empty-title">{t.noResults}</div><div className="empty-hint">{t.tryOther}</div></div>
        ):sellers.map((s,i)=>{
          const src=SRC[s.source] || { icon: '💧', uz: 'Suv', ru: 'Вода' };
          const isExp=exp===s.id;
          return(
            <div key={s.id} className="card" style={{"--cc":s.color,animationDelay:`${i*70}ms`}}>
              {/* Banner image */}
              <div style={{margin:"-16px -16px 14px",height:95,overflow:"hidden",position:"relative",cursor:"pointer"}} onClick={()=>onOpenSeller(s)}>
                <img src={IMG.water(s.id)} alt="" style={{width:"100%",height:"100%",objectFit:"cover",filter:"brightness(.88)"}} onError={e=>e.target.style.display="none"}/>
                <div style={{position:"absolute",inset:0,background:`linear-gradient(to right,${s.color}cc,${s.color}33)`}}/>
                <div style={{position:"absolute",bottom:10,left:14,display:"flex",alignItems:"center",gap:10}}>
                  <img src={IMG.logo(s.id)} alt={s.name} style={{width:40,height:40,borderRadius:11,objectFit:"cover",border:"2px solid rgba(255,255,255,.6)"}} onError={e=>e.target.style.display="none"}/>
                  <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:800,color:"white",letterSpacing:"-.3px"}}>{s.name}</div><div style={{fontSize:11,color:"rgba(255,255,255,.8)"}}>{src.icon} {src[lang]}</div></div>
                </div>
                {s.badge&&<div style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,.5)",color:"white",fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:6}}>{s.badge}</div>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}><Stars rating={Math.round(s.rating)} size={13}/><b style={{fontSize:12}}>{s.rating}</b><span style={{fontSize:11,color:"#94a3b8"}}>({s.reviews})</span><span style={{marginLeft:"auto",fontSize:11,color:"#94a3b8"}}>📍 {lang==="uz"?s.districtName.uz:s.districtName.ru} · {s.dist}km</span></div>
              <div className="price-band">
                {s.products.length > 0 && (
                  <div>
                    <div className="price-lbl">{s.products[0].name}</div>
                    <div className="price-val" style={{color:s.color}}>{fmtP(s.products[0].price)}<span className="price-unit"> {t.perBottle}</span></div>
                  </div>
                )}
                <div style={{textAlign:"right"}}><div className="price-lbl">{t.deliveryFee}</div><div className="price-val" style={{color:s.fee===0?"#10b981":"#64748b"}}>{s.fee===0?t.free:`${t.from} ${fmtP(s.fee)}`}</div></div>
              </div>
              <div className="tags-row">{s.tags.map(tg=><span key={tg} className="tag">{tg}</span>)}</div>
              {isExp&&s.products.length>1&&<div className="products-exp">{s.products.map(p=><div key={p.name} style={{display:"flex",justifyContent:"space-between",fontSize:13}}><span style={{fontWeight:500}}>🫙 {p.name}</span><span>{fmtP(p.price)}{p.dep>0&&<span style={{fontSize:11,color:"#94a3b8"}}> · {t.deposit}: {fmtP(p.dep)}</span>}</span></div>)}</div>}
              <div className="card-actions">
                {s.products.length>1&&<button className="btn-ghost" onClick={()=>setExp(isExp?null:s.id)}>{isExp?"▲":"▼"} {s.products.length} {t.products}</button>}
                <button className="btn-main" style={{background:s.color}} onClick={()=>onOpenSeller(s)}>{t.subscribe}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
