import { useState } from "react";
import { MOCK_ORDERS } from "../data/mockData";
import { fmtP, fmtD } from "../lib/utils";
import OrdBadge from "../components/ui/OrdBadge";

export default function OrdersScreen({lang,t}){
  const [filter,setFilter]=useState("ALL");
  const sL={ALL:lang==="uz"?"Barchasi":"Все",PENDING:t.orderPending,CONFIRMED:t.orderConfirmed,DELIVERED:t.orderDelivered,CANCELLED:t.orderCancelled};
  const orders=MOCK_ORDERS.filter(o=>filter==="ALL"||o.status===filter);
  return(
    <div className="screen-inner">
      <div className="page-header sticky-header"><h2 className="page-title">{t.orderHistory}</h2><div className="filters-row" style={{marginTop:12}}>{Object.keys(sL).map(s=><button key={s} className={`chip${filter===s?" chip-a":""}`} onClick={()=>setFilter(s)}>{sL[s]}</button>)}</div></div>
      <div className="cards-list">
        {orders.length===0?<div className="empty-state"><div style={{fontSize:44}}>📦</div><div className="empty-title">{t.noOrders}</div><div className="empty-hint">{t.noOrdersHint}</div></div>
        :orders.map((o,i)=>(
          <div key={o.id} className="card" style={{"--cc":o.sellerColor,animationDelay:`${i*70}ms`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}><div><div className="card-name">{o.sellerName}</div><div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>📅 {fmtD(o.date)}</div></div><OrdBadge status={o.status} t={t}/></div>
            <div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10}}>{o.items.map(it=><div key={it.name} style={{display:"flex",justifyContent:"space-between",fontSize:13}}><span>🫙 {it.name} × {it.qty}</span><span style={{fontWeight:600}}>{fmtP(it.price*it.qty)}</span></div>)}</div>
            <div style={{borderTop:"1px solid #e8ecf2",paddingTop:9,display:"flex",flexDirection:"column",gap:4}}>
              {o.fee>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#64748b"}}><span>{t.deliveryFee}</span><span>+{fmtP(o.fee)}</span></div>}
              {o.discount>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#10b981"}}><span>{t.discount}</span><span>-{fmtP(o.discount)}</span></div>}
              <div style={{display:"flex",justifyContent:"space-between",fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:o.sellerColor,marginTop:2}}><span>{t.total}</span><span>{fmtP(o.total)}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
