import { MOCK_SUBS, MOCK_ORDERS } from "../data/mockData";

export default function ProfileScreen({lang,setLang,t,region,setRegion}){
  const user={name:"Alisher Karimov",phone:"+998 90 123 45 67"};
  const stats=[{l:lang==="uz"?"Obunalar":"Подписки",v:MOCK_SUBS.filter(s=>s.status==="ACTIVE").length,i:"📋"},{l:lang==="uz"?"Buyurtmalar":"Заказы",v:MOCK_ORDERS.length,i:"📦"},{l:lang==="uz"?"Yetkazilgan":"Доставлено",v:MOCK_ORDERS.filter(o=>o.status==="DELIVERED").length,i:"✅"}];
  return(
    <div className="screen-inner">
      <div className="page-header"><h2 className="page-title">{t.profile}</h2></div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"28px 20px 20px"}}>
        <div style={{width:72,height:72,borderRadius:22,background:"#f0f9ff",border:"2px solid #bae6fd",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,fontSize:36}}>👤</div>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:700}}>{user.name}</div>
        <div style={{fontSize:14,color:"#64748b",marginTop:4}}>{user.phone}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,padding:"0 16px 16px"}}>
        {stats.map(s=><div key={s.l} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:14,padding:"13px 10px",textAlign:"center"}}><div style={{fontSize:20,marginBottom:5}}>{s.i}</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:"#0ea5e9"}}>{s.v}</div><div style={{fontSize:10,color:"#94a3b8",fontWeight:500,marginTop:2}}>{s.l}</div></div>)}
      </div>
      <div style={{background:"white",borderTop:"1px solid #e8ecf2",borderBottom:"1px solid #e8ecf2",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px",borderBottom:"1px solid #e8ecf2"}}>
          <span style={{fontSize:13,color:"#64748b",fontWeight:500}}>{t.region}</span>
          <button style={{border:"none",background:"transparent",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,color:"#0ea5e9",cursor:"pointer",padding:0}} onClick={()=>setRegion(null)}>{lang==="uz"?region.nameUz:region.nameRu} ✎</button>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px"}}>
          <span style={{fontSize:13,color:"#64748b",fontWeight:500}}>{t.language}</span>
          <div className="lang-toggle">{["uz","ru"].map(l=><button key={l} className={`lang-btn${lang===l?" active":""}`} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div>
        </div>
      </div>
      <div style={{padding:"0 16px 16px"}}><button style={{width:"100%",border:"1.5px solid #fee2e2",background:"#fff5f5",borderRadius:11,color:"#ef4444",fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:600,padding:13,cursor:"pointer"}}>🚪 {t.logout}</button></div>
    </div>
  );
}
