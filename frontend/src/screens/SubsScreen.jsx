import { useState } from "react";
import { MOCK_SUBS } from "../data/mockData";
import { IMG } from "../lib/images";
import { fmtP } from "../lib/utils";
import SubBadge from "../components/ui/SubBadge";

export default function SubsScreen({lang,t,onGoHome}){
  const [subs,setSubs]=useState(MOCK_SUBS);const [exp,setExp]=useState(null);const [confirmId,setConfirmId]=useState(null);
  function doCancel(id){setSubs(prev=>prev.map(s=>s.id===id?{...s,status:"CANCELLATION_REQUESTED"}:s));setConfirmId(null);}
  return(
    <div className="screen-inner">
      <div className="page-header"><h2 className="page-title">{t.mySubs}</h2><p style={{fontSize:13,color:"#94a3b8",marginTop:2,paddingBottom:14}}>{subs.filter(s=>s.status==="ACTIVE").length} {t.subActive.toLowerCase()}</p></div>
      {confirmId&&<div className="modal-backdrop"><div className="modal-sheet"><div style={{fontSize:36,marginBottom:10}}>⚠️</div><h3 className="modal-title">{lang==="uz"?"Obunani bekor qilish?":"Отменить подписку?"}</h3><p style={{fontSize:14,color:"#64748b"}}>{lang==="uz"?"Bu amalni qaytarib bo'lmaydi.":"Это действие необратимо."}</p><div style={{display:"flex",gap:10,marginTop:20}}><button className="btn-ghost" style={{flex:1}} onClick={()=>setConfirmId(null)}>{lang==="uz"?"Yo'q":"Нет"}</button><button className="btn-danger" style={{flex:1}} onClick={()=>doCancel(confirmId)}>{t.cancelSub}</button></div></div></div>}
      <div className="cards-list">
        {subs.length===0?(
          <div className="empty-state"><div style={{fontSize:44}}>📋</div><div className="empty-title">{t.noSubs}</div><div className="empty-hint">{t.noSubsHint}</div><button className="btn-main" style={{marginTop:16,background:"#0ea5e9"}} onClick={onGoHome}>{t.goSellers}</button></div>
        ):subs.map((s,i)=>{
          const isExp=exp===s.id;const bb=s.bottleBalance;const da=s.depositAccount;const pct=bb?Math.round((bb.delivered/bb.purchased)*100):0;
          return(
            <div key={s.id} className="card" style={{"--cc":s.sellerColor,animationDelay:`${i*80}ms`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <img src={IMG.logo(s.sellerId)} alt={s.sellerName} style={{width:42,height:42,borderRadius:12,objectFit:"cover",border:`2px solid ${s.sellerColor}30`}} onError={e=>e.target.style.display="none"}/>
                  <div><div className="card-name">{s.sellerName}</div>{s.label&&<div style={{fontSize:12,color:"#94a3b8"}}>🏷️ {s.label}</div>}</div>
                </div>
                <SubBadge status={s.status} t={t}/>
              </div>
              {bb&&<div style={{border:`1.5px solid ${s.sellerColor}20`,background:`${s.sellerColor}08`,borderRadius:12,padding:12,marginBottom:2}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:12,fontWeight:600,color:"#64748b"}}>{t.bottleBalance}</span><span style={{fontSize:12,color:"#64748b"}}>{bb.delivered}/{bb.purchased} {t.bottles}</span></div><div style={{height:7,background:"#e2e8f0",borderRadius:10,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:s.sellerColor,borderRadius:10,transition:"width .6s"}}/></div><div style={{display:"flex",justifyContent:"space-between",marginTop:6}}><span style={{fontSize:11,color:"#94a3b8"}}>✅ {bb.delivered} {t.delivered}</span><span style={{fontSize:11,color:"#94a3b8"}}>🛒 {bb.purchased} {t.purchased}</span></div></div>}
              {isExp&&da&&<div style={{background:"#f8fafc",border:"1.5px solid #e8ecf2",borderRadius:12,padding:12,margin:"10px 0",animation:"fadeDown .2s ease"}}><div style={{fontSize:12,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>{t.depositAccount}</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{[{l:t.bottlesGiven,v:da.given,c:"#1a1a2e"},{l:t.bottlesReturned,v:da.returned,c:"#10b981"},{l:t.bottlesLost,v:da.lost,c:da.lost>0?"#ef4444":"#64748b"},{l:t.totalPaid,v:fmtP(da.totalPaid),c:s.sellerColor}].map((d,j)=><div key={j} style={{background:"white",borderRadius:9,padding:"9px 11px"}}><span style={{display:"block",fontSize:10,color:"#94a3b8",fontWeight:500,marginBottom:3}}>{d.l}</span><span style={{display:"block",fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:d.c}}>{d.v}</span></div>)}</div></div>}
              <div className="card-actions" style={{marginTop:12}}>
                <button className="btn-ghost" onClick={()=>setExp(isExp?null:s.id)}>{isExp?"▲":"▼"} {t.manageSub}</button>
                {s.status==="ACTIVE"&&<button className="btn-danger-outline" onClick={()=>setConfirmId(s.id)}>{t.cancelSub}</button>}
                {s.status==="CANCELLATION_REQUESTED"&&<button className="btn-main" style={{background:s.sellerColor}} onClick={()=>setSubs(prev=>prev.map(x=>x.id===s.id?{...x,status:"ACTIVE"}:x))}>{t.reactivate}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
