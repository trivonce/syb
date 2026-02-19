import { useState, useEffect } from "react";
import "./index.css";
import { T } from "./data/translations";
import RegionOnboarding from "./components/onboarding/RegionOnboarding";
import SellerDetail from "./screens/SellerDetail";
import SubscribePage from "./screens/SubscribePage";
import HomeScreen from "./screens/HomeScreen";
import SubsScreen from "./screens/SubsScreen";
import OrdersScreen from "./screens/OrdersScreen";
import MapScreen from "./screens/MapScreen";
import ProfileScreen from "./screens/ProfileScreen";
import { HomeIco, SubsIco, OrdIco, MapIco, ProfIco } from "./components/icons";

export default function App(){
  const [lang,setLang]=useState("uz");
  const [region,setRegion]=useState(null);
  const [tab,setTab]=useState("home");
  const [activeSeller,setActiveSeller]=useState(null);
  const [subscribeSeller,setSubscribeSeller]=useState(null);
  const [mounted,setMounted]=useState(false);
  const t=T[lang];
  useEffect(()=>setMounted(true),[]);

  const navItems=[
    {k:"home",  Ic:HomeIco, l:t.navHome},
    {k:"subs",  Ic:SubsIco, l:t.navSubs},
    {k:"orders",Ic:OrdIco,  l:t.navOrders},
    {k:"map",   Ic:MapIco,  l:t.navMap},
    {k:"profile",Ic:ProfIco,l:t.navProfile},
  ];

  return(
    <div className={`app${mounted?" on":""}`}>
      {!region&&<RegionOnboarding lang={lang} setLang={setLang} onComplete={r=>setRegion(r)}/>}
      {region&&(
        <>
          {/* Seller detail overlay */}
          {activeSeller&&!subscribeSeller&&(
            <div style={{position:"fixed",inset:0,zIndex:300,background:"#f5f7fa",overflowY:"auto",maxWidth:430,margin:"0 auto"}}>
              <SellerDetail seller={activeSeller} lang={lang} t={t} onBack={()=>setActiveSeller(null)} onSubscribe={()=>setSubscribeSeller(activeSeller)}/>
            </div>
          )}
          {/* Subscribe full page */}
          {subscribeSeller&&(
            <SubscribePage seller={subscribeSeller} lang={lang} onBack={()=>setSubscribeSeller(null)} onSuccess={()=>{setSubscribeSeller(null);setActiveSeller(null);setTab("subs");}}/>
          )}
          {/* Main tabs */}
          <div key={tab} style={{flex:1,overflow:tab==="map"?"hidden":"auto"}}>
            {tab==="home"    &&<HomeScreen    lang={lang} t={t} region={region} setRegion={setRegion} onOpenSeller={s=>setActiveSeller(s)}/>}
            {tab==="subs"    &&<SubsScreen    lang={lang} t={t} onGoHome={()=>setTab("home")}/>}
            {tab==="orders"  &&<OrdersScreen  lang={lang} t={t}/>}
            {tab==="map"     &&<MapScreen     lang={lang} t={t} onOpenSeller={s=>{setActiveSeller(s);setTab("home");}}/>}
            {tab==="profile" &&<ProfileScreen lang={lang} setLang={setLang} t={t} region={region} setRegion={setRegion}/>}
          </div>
          {/* Bottom nav */}
          <nav className="bottom-nav">
            {navItems.map(({k,Ic,l})=>(
              <button key={k} className={`nav-btn${tab===k?" nav-a":""}`} onClick={()=>setTab(k)}>
                <Ic a={tab===k}/>
                <span className="nav-lbl">{l}</span>
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
