import { useState, useEffect, useRef } from "react";
import { T } from "../../data/translations";
import { API_KEY } from "../../data/constants";

export default function YMapPicker({lang,onSelect,existingCoords,existingAddress}){
  const mapDiv=useRef(null);
  const mapObj=useRef(null);
  const isProgrammatic = useRef(false);
  const [ready,setReady]=useState(false);
  const [addr,setAddr]=useState(existingAddress||"");
  const [dragging,setDragging]=useState(false);
  const [sq,setSq]=useState("");
  const [searchOpen,setSearchOpen]=useState(false);
  const inputRef=useRef(null);
  const [fullScreen,setFullScreen]=useState(false);
  const [locating,setLocating]=useState(false);
  const t=T[lang];

  useEffect(()=>{
     if(searchOpen&&inputRef.current) inputRef.current.focus();
  },[searchOpen]);

  useEffect(()=>{
    if(existingAddress) setAddr(existingAddress);
  },[existingAddress]);

  useEffect(()=>{
     if(mapObj.current && existingCoords){
         const c=mapObj.current.getCenter();
         if(Math.abs(c[0]-existingCoords[0])>0.00001 || Math.abs(c[1]-existingCoords[1])>0.00001){
             isProgrammatic.current = true;
             mapObj.current.setCenter(existingCoords, 17, {duration: 300}).then(()=>{
                 isProgrammatic.current = false;
             });
         }
     }
  },[existingCoords]);

  function geocode(c){
      if(!window.ymaps) return;
      window.ymaps.geocode(c,{results:1}).then(res=>{
        const f=res.geoObjects.get(0);
        if(f){
          const a=f.getAddressLine();
          setAddr(a);
          onSelect({coords:c,address:a});
        }
      });
  }

  useEffect(()=>{
    function init(){
      if(!mapDiv.current||mapObj.current)return;
      const c=existingCoords||[41.2995,69.2401];
      // Remove default zoom control for cleaner mobile UI
      const map=new window.ymaps.Map(mapDiv.current,{center:c,zoom:17,controls:[]},{suppressMapOpenBlock:true});
      mapObj.current=map;
      
      if(existingAddress) setAddr(existingAddress);
      else geocode(c);

      map.events.add("actionbegin",()=>{
          if(!isProgrammatic.current) setDragging(true);
      });
      map.events.add("actionend",()=>{
        if(isProgrammatic.current) return;
        setDragging(false);
        geocode(map.getCenter());
      });
      
      setReady(true);
    }

    if(window.ymaps){window.ymaps.ready(init);return;}
    if(document.querySelector('script[data-ym="picker"]')){
      const i=setInterval(()=>{
        if(window.ymaps){clearInterval(i);window.ymaps.ready(init);}
      },100);
      return;
    }
    const s=document.createElement("script");
    s.src=`https://api-maps.yandex.ru/2.1/?apikey=${API_KEY}&lang=${lang==="ru"?"ru_RU":"uz_UZ"}`;
    s.dataset.ym="picker";
    s.async=true;
    s.onload=()=>window.ymaps.ready(init);
    document.head.appendChild(s);
    
    return ()=>{
        if(mapObj.current){
            mapObj.current.destroy();
            mapObj.current=null;
        }
    };
  },[]);

  function search(){
    if(!sq.trim()||!mapObj.current)return;
    window.ymaps.geocode(sq,{results:1}).then(res=>{
      const f=res.geoObjects.get(0);
      if(f){
        const c=f.geometry.getCoordinates();
        isProgrammatic.current = true;
        mapObj.current.setCenter(c,16, {duration: 300}).then(()=>{
            isProgrammatic.current = false;
        });
        geocode(c);
      }
    });
  }

  function toggleFullScreen(){
    setFullScreen(f=>!f);
    setTimeout(()=>{
       if(mapObj.current) mapObj.current.container.fitToViewport();
    },100);
  }

  function myLocation(){
    setLocating(true);
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(pos=>{
            const c=[pos.coords.latitude, pos.coords.longitude];
            if(mapObj.current){
                isProgrammatic.current = true;
                mapObj.current.setCenter(c, 17, {duration: 300}).then(()=>{
                    isProgrammatic.current = false;
                });
                geocode(c);
            }
            setLocating(false);
        }, (err)=>{
            console.error(err);
            setLocating(false);
            alert(t.locationError||"Location error");
        }, {enableHighAccuracy:true, timeout:10000});
    } else {
        setLocating(false);
    }
  }

  const containerStyle = fullScreen ? {
      position:"fixed",inset:0,zIndex:1000,background:"white",padding:0
  } : {
      position:"relative",height:260,borderRadius:16,overflow:"hidden",boxShadow:"0 2px 10px rgba(0,0,0,.05)",border:"2px solid #e2e8f0"
  };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={containerStyle}>
        <div ref={mapDiv} style={{width:"100%",height:"100%",background:"#f1f5f9"}}/>
        
        {/* Floating Search Bar (Animated) */}
        <div style={{position:"absolute",top:12,left:12,right:12,zIndex:30,pointerEvents:"none"}}>
           <div 
             onClick={()=>{if(!searchOpen)setSearchOpen(true)}}
             style={{
                 pointerEvents:"auto",
                 background:"white",
                 borderRadius:14,
                 height:44,
                 display:"flex",
                 alignItems:"center",
                 boxShadow:"0 4px 20px rgba(0,0,0,0.08)",
                 border:"1px solid rgba(0,0,0,0.05)",
                 width: searchOpen ? "100%" : 44,
                 transition: "width 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
                 overflow:"hidden"
             }}
           >
              <div style={{width:44,height:44,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,cursor:"pointer"}}>
                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              </div>
              
              <input 
                  ref={inputRef}
                  style={{
                      flex:1,border:"none",padding:"12px 0",outline:"none",fontSize:14,fontFamily:"inherit",
                      background:"transparent",fontWeight:500,color:"#1e293b",
                      opacity: searchOpen ? 1 : 0,
                      transition: "opacity 0.2s 0.1s",
                      minWidth: 0
                  }} 
                  placeholder={t.searchAddress} 
                  value={sq} 
                  onChange={e=>setSq(e.target.value)} 
                  onKeyDown={e=>e.key==="Enter"&&search()}
              />
              
              {searchOpen && (
                  <button 
                      onClick={(e)=>{e.stopPropagation();setSearchOpen(false);setSq("");}} 
                      style={{
                          width:44,height:44,border:"none",background:"transparent",
                          color:"#94a3b8",cursor:"pointer",
                          display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
                          animation:"bgFadeIn .2s"
                      }}
                  >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
              )}
           </div>
        </div>

        {/* Full Screen Close Button */}
        {fullScreen&&(
            <button onClick={toggleFullScreen} style={{position:"absolute",top:64,left:12,background:"white",border:"none",borderRadius:12,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 12px rgba(0,0,0,0.15)",zIndex:20,cursor:"pointer",color:"#334155"}}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
        )}
        
        {/* Controls Overlay */}
        <div style={{position:"absolute",bottom:fullScreen?110:20,right:12,display:"flex",flexDirection:"column",gap:10,zIndex:20}}>
            <button onClick={toggleFullScreen} style={{width:36,height:36,background:"white",border:"none",borderRadius:10,boxShadow:"0 2px 8px rgba(0,0,0,0.1)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#334155"}}>
               {fullScreen ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
               ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
               )}
            </button>
            <button onClick={myLocation} style={{width:36,height:36,background:"white",border:"none",borderRadius:10,boxShadow:"0 2px 8px rgba(0,0,0,0.1)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:locating?"#94a3b8":"#0ea5e9"}}>
               {locating ? (
                  <svg className="spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v2"/><path d="M12 20v2"/><path d="M2 12h2"/><path d="M20 12h2"/><circle cx="12" cy="12" r="8" strokeOpacity="0.2"/><path d="M12 4a8 8 0 0 1 8 8" strokeLinecap="round"/></svg>
               ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/></svg>
               )}
            </button>
        </div>

        {/* Center Shadow (Fixed on ground to show target) */}
        <div style={{
            position:"absolute",top:"50%",left:"50%",
            width:10,height:5,background:"rgba(0,0,0,0.5)",borderRadius:"50%",
            transform:`translate(-50%,-50%) scale(${dragging?0.8:1})`,
            filter:"blur(1px)",opacity:dragging?0.5:0.3,
            transition:"all .2s cubic-bezier(0.4,0,0.2,1)",
            zIndex:9
        }}/>

        {/* Center Pin (Moves up) */}
        <div style={{position:"absolute",top:"50%",left:"50%",transform:`translate(-50%,${dragging?"-120%":"-100%"})`,pointerEvents:"none",zIndex:10,transition:"transform .3s cubic-bezier(0.4,0,0.2,1)",filter:"drop-shadow(0 8px 12px rgba(0,0,0,0.15))"}}>
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5C7.30558 2.5 3.5 6.30558 3.5 11C3.5 16.5 12 23 12 23C12 23 20.5 16.5 20.5 11C20.5 6.30558 16.6944 2.5 12 2.5Z" fill="#0ea5e9" stroke="white" strokeWidth="1.5"/>
            <path d="M12 6.5C12 6.5 14.5 9 14.5 10.5C14.5 11.8807 13.3807 13 12 13C10.6193 13 9.5 11.8807 9.5 10.5C9.5 9 12 6.5 12 6.5Z" fill="white"/>
          </svg>
        </div>

        {/* Floating Address Bar in Full Screen */}
        {fullScreen && addr && (
            <div style={{position:"absolute",bottom:40,left:20,right:20,background:"white",padding:16,borderRadius:16,boxShadow:"0 4px 20px rgba(0,0,0,0.15)",zIndex:20,textAlign:"center"}}>
                <div style={{fontSize:12,color:"#64748b",marginBottom:4,textTransform:"uppercase",fontWeight:700}}>{t.addressConfirmed}</div>
                <div style={{fontSize:16,fontWeight:600}}>{addr}</div>
                <button onClick={toggleFullScreen} style={{marginTop:12,width:"100%",background:"#0ea5e9",color:"white",border:"none",padding:12,borderRadius:12,fontWeight:700,fontSize:15}}>{lang==="uz"?"Tanlash":"Выбрать"}</button>
            </div>
        )}

        {/* Loading Overlay */}
        {!ready&&<div style={{position:"absolute",inset:0,background:"#f8fafc",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",color:"#64748b"}}><span style={{fontSize:32,marginBottom:10}}>🗺️</span>{lang==="uz"?"Xarita yuklanmoqda...":"Загрузка карты..."}</div>}
      </div>

      {!fullScreen && (
        <div style={{background:"#f0f9ff",border:"1.5px solid #bae6fd",borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"flex-start",gap:10,animation:"fadeDown .3s ease"}}>
          <div style={{fontSize:20}}>📍</div>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:"#0284c7",marginBottom:2,textTransform:"uppercase",letterSpacing:.5}}>{t.addressConfirmed}</div>
            <div style={{fontSize:14,fontWeight:500,lineHeight:1.4}}>{addr||(lang==="uz"?"Joylashuv aniqlanmoqda...":"Определение адреса...")}</div>
          </div>
        </div>
      )}
    </div>
  );
}
