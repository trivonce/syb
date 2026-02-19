
import { useState, useRef, useEffect } from "react";
import { SRC, API_KEY } from "../data/constants";
import { SELLERS } from "../data/sellers";
import { IMG } from "../lib/images";
import { fmtP } from "../lib/utils";
import Stars from "../components/ui/Stars";

export default function MapScreen({lang,t,onOpenSeller}){
  const mapDiv=useRef(null);const mapObj=useRef(null);
  const [ready,setReady]=useState(false);const [sel,setSel]=useState(null);const [locGranted,setLocGranted]=useState(false);
  function loadMap(center,zoom){
    function init(){
      if(!mapDiv.current||mapObj.current)return;
      const map=new window.ymaps.Map(mapDiv.current,{center:center||[41.2995,69.2401],zoom:zoom||6,controls:["zoomControl","geolocationControl"]},{suppressMapOpenBlock:true});
      mapObj.current=map;
      SELLERS.forEach(s=>{
        const pm=new window.ymaps.Placemark(s.coords,{balloonContent:`<b>${s.name}</b><br>${s.districtName[lang]}`},{preset:"islands#circleDotIcon",iconColor:s.color});
        pm.events.add("click",()=>{setSel(s);map.setCenter(s.coords,14);});
        map.geoObjects.add(pm);
      });
      if(center){const um=new window.ymaps.Placemark(center,{iconContent:"📍"},{preset:"islands#redCircleDotIconWithCaption",iconColor:"#ef4444"});map.geoObjects.add(um);}
      setReady(true);
    }
    if(window.ymaps){window.ymaps.ready(init);return;}
    if(document.querySelector('script[data-ym="fullmap"]')){return;}
    const s=document.createElement("script");s.src=`https://api-maps.yandex.ru/2.1/?apikey=${API_KEY}&lang=${lang==="ru"?"ru_RU":"uz_UZ"}`;s.dataset.ym="fullmap";s.async=true;s.onload=()=>window.ymaps.ready(init);document.head.appendChild(s);
  }
  function askLoc(){navigator.geolocation.getCurrentPosition(pos=>{const c=[pos.coords.latitude,pos.coords.longitude];setLocGranted(true);if(mapObj.current){mapObj.current.setCenter(c,12);}else{loadMap(c,12);}},()=>{loadMap(null,6);});}
  useEffect(()=>{loadMap(null,6);},[]);
  const src=sel?SRC[sel.source]:null;
  return(
    <div style={{position:"relative",height:"calc(100vh - 68px)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",background:"white",borderBottom:"1.5px solid #e8ecf2",flexShrink:0}}>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:800}}>🗺️ {t.mapTitle}</h2>
        <button style={{border:"none",background:locGranted?"#f0fdf4":"#f0f9ff",color:locGranted?"#16a34a":"#0ea5e9",fontSize:12,fontWeight:600,fontFamily:"'DM Sans',sans-serif",padding:"6px 12px",borderRadius:20,cursor:"pointer"}} onClick={askLoc}>
          📍 {locGranted?t.nearYou:t.allowLocation}
        </button>
      </div>
      <div ref={mapDiv} style={{flex:1,background:"#e8f4fd",position:"relative"}}>
        {!ready&&(
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:14,background:"linear-gradient(160deg,#e0f2fe,#f0fdf4)",zIndex:10}}>
            <div style={{fontSize:60,animation:"mapPulse 1.5s ease infinite"}}>🗺️</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:"#1a1a2e"}}>{t.mapTitle}</div>
            <div style={{fontSize:13,color:"#64748b",textAlign:"center",padding:"0 20px"}}>{t.locationHint}</div>
            <button className="btn-main" style={{background:"#0ea5e9",padding:"12px 28px",borderRadius:14,fontSize:14,maxWidth:200}} onClick={askLoc}>📍 {t.allowLocation}</button>
          </div>
        )}
      </div>
      {ready&&!sel&&(
        <div style={{position:"absolute",top:70,left:16,background:"rgba(255,255,255,.95)",border:"1.5px solid #e8ecf2",borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:700,boxShadow:"0 2px 8px rgba(0,0,0,.1)",zIndex:10}}>
          {SELLERS.length} {t.sellers}
        </div>
      )}
      {sel&&(
        <div style={{position:"absolute",bottom:0,left:0,right:0,background:"white",borderRadius:"20px 20px 0 0",padding:"16px 16px 28px",boxShadow:"0 -4px 24px rgba(0,0,0,.12)",zIndex:20,animation:"sheetUp .3s ease both"}}>
          <button style={{position:"absolute",top:14,right:14,border:"none",background:"#f1f5f9",borderRadius:8,width:28,height:28,cursor:"pointer",fontSize:12,color:"#64748b"}} onClick={()=>setSel(null)}>✕</button>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <img src={IMG.logo(sel.id)} alt={sel.name} style={{width:52,height:52,borderRadius:14,objectFit:"cover",border:`2px solid ${sel.color}30`}} onError={e=>e.target.style.display="none"}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{sel.name}</div>
              <div style={{fontSize:12,color:"#64748b",marginTop:2}}>📍 {lang==="uz"?sel.districtName.uz:sel.districtName.ru}</div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginTop:4}}><Stars rating={Math.round(sel.rating)} size={12}/><span style={{fontSize:12,fontWeight:700}}>{sel.rating}</span><span style={{fontSize:11,color:"#94a3b8"}}>({sel.reviews})</span></div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:sel.color}}>{fmtP(sel.products[0].price)}</div>
              <div style={{fontSize:10,color:"#94a3b8"}}>{t.perBottle}</div>
              <div style={{fontSize:11,color:sel.fee===0?"#10b981":"#64748b",marginTop:2,fontWeight:600}}>{sel.fee===0?t.free:`+${fmtP(sel.fee)}`}</div>
            </div>
          </div>
          <div style={{display:"flex",gap:8,margin:"10px 0"}}><span className="source-chip" style={{background:`${sel.color}15`,color:sel.color}}>{src.icon} {src[lang]}</span><span style={{fontSize:11,color:"#94a3b8",padding:"3px 0"}}>{sel.dist} {t.kmAway}</span></div>
          <button className="btn-main" style={{background:sel.color,width:"100%",fontSize:14}} onClick={()=>{onOpenSeller(sel);setSel(null);}}>👁 {t.openSeller} — {sel.name}</button>
        </div>
      )}
      {ready&&!sel&&(
        <div style={{position:"absolute",bottom:0,left:0,right:0,background:"white",borderTop:"1px solid #e8ecf2",padding:"10px 16px 14px",display:"flex",gap:8,overflowX:"auto",zIndex:10,scrollbarWidth:"none"}}>
          {SELLERS.map(s=>(
            <button key={s.id} onClick={()=>{setSel(s);if(mapObj.current)mapObj.current.setCenter(s.coords,13);}} style={{border:`1.5px solid ${s.color}40`,background:"white",borderRadius:13,padding:"8px 10px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0,minWidth:130,transition:"border-color .15s"}}>
              <img src={IMG.logo(s.id)} alt={s.name} style={{width:32,height:32,borderRadius:8,objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>
              <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</div><div style={{fontSize:10,color:"#94a3b8"}}>{s.dist}km</div></div>
              <div style={{width:8,height:8,borderRadius:"50%",background:s.color,flexShrink:0}}/>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
