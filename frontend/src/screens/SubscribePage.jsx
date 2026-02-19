import { useState, useEffect, useRef } from "react";
import { T } from "../data/translations";
import { IMG } from "../lib/images";
import { fmtP } from "../lib/utils";
import PdfModal from "../components/ui/PdfModal";
import PhoneInput from "../components/ui/PhoneInput";
import YMapPicker from "../components/map/YMapPicker";

export default function SubscribePage({seller,lang,onBack,onSuccess}){
  const t=T[lang];
  const [step,setStep]=useState(1);
  const [contractAgreed,setContractAgreed]=useState(false);
  const [contractErr,setContractErr]=useState(false);
  
  // Step 2 & 3 Form
  const [form,setForm]=useState({name:"",phone:"",address:"",coords:null,label:""});
  
  // Step 4 Plan
  const [customQty,setCustomQty]=useState(2);
  const [errors,setErrors]=useState({});
  const [done,setDone]=useState(false);
  const [pdfUrl,setPdfUrl]=useState(null);
  
  // Long press logic
  const timer=useRef(null);
  const interval=useRef(null);
  function startHold(fn){
    fn(); // Immediate
    timer.current=setTimeout(()=>{
      interval.current=setInterval(fn,100);
    },400);
  }
  function stopHold(){
    if(timer.current) clearTimeout(timer.current);
    if(interval.current) clearInterval(interval.current);
  }

  const CONTRACT_URL="https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF8";
  const mp=seller.products[0];
  
  // Derived Plan Logic
  const activeRule = seller.discountRules.slice().reverse().find(r => customQty >= r.minBottles) || {pct:0, gifts:[]};
  const unitPrice = mp.price;
  const totalPrice = Math.round(unitPrice * customQty * (1 - activeRule.pct/100));

  const plans=[{bottles:20,pct:0,gifts:[],tag:null},...seller.discountRules.map((r,i)=>({bottles:r.minBottles,pct:r.pct,gifts:r.gifts,tag:r.minBottles===100?t.mostPopular:i===seller.discountRules.length-1?t.recommended:null}))];

  function goNext(){
    if(step===1){if(!contractAgreed){setContractErr(true);return;}}
    if(step===2){
      const e={};
      if(!form.name.trim())e.name=t.nameRequired;
      if(!form.phone.trim())e.phone=t.phoneRequired;
      else if(form.phone.replace(/\D/g,"").length<12)e.phone=t.phoneInvalid;
      if(Object.keys(e).length){setErrors(e);return;}
    }
    if(step===3){
      if(!form.address){setErrors({address:t.addressRequired});return;}
    }
    
    // Step 4 is always valid as long as qty > 0
    if(step===4 && customQty < 1) return;

    if(step<5){setStep(s=>s+1);setErrors({});}
    else {setDone(true);}
  }

  function goBack(){
    if(step===1) onBack();
    else setStep(s=>s-1);
  }

  const stepLabels=[t.step1,t.step2,t.step3,t.step4,lang==="uz"?"Tasdiqlash":"Confirm"];

  if(done)return(
    <div className="sub-page">
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,padding:"60px 24px 40px",minHeight:"80vh"}}>
        <div style={{fontSize:80,animation:"bounce 1.4s ease infinite"}}>🎉</div>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,textAlign:"center"}}>{t.successTitle}</h2>
        <p style={{fontSize:15,color:"#64748b",textAlign:"center",lineHeight:1.6}}>{t.successMsg}</p>
        
        <div style={{background:"white",border:`1.5px solid ${seller.color}30`,borderRadius:18,padding:"20px",width:"100%",boxShadow:"0 4px 20px rgba(0,0,0,.04)"}}>
          <div style={{textAlign:"center",marginBottom:12,borderBottom:"1px solid #f1f5f9",paddingBottom:12}}>
            <div style={{fontSize:12,color:"#94a3b8",textTransform:"uppercase",letterSpacing:1,fontWeight:700}}>{t.totalCost}</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:800,color:seller.color}}>{fmtP(totalPrice)}</div>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:6}}>
            <span style={{color:"#64748b"}}>{t.bottlesCount}</span>
            <span style={{fontWeight:700}}>{customQty} x {mp.name}</span>
          </div>
          {activeRule.pct>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:6}}>
            <span style={{color:"#64748b"}}>{t.discountLabel}</span>
            <span style={{fontWeight:700,color:"#10b981"}}>-{activeRule.pct}%</span>
          </div>}
          <div style={{display:"flex",justifyContent:"space-between",fontSize:14}}>
             <span style={{color:"#64748b"}}>{t.address}</span>
             <span style={{fontWeight:700,maxWidth:"50%",textAlign:"right",fontSize:12}}>{form.label?`${form.label} (${form.address})`:form.address}</span>
          </div>
        </div>

        <button className="btn-main" style={{background:seller.color,width:"100%",fontSize:16,padding:16}} onClick={onSuccess}>{t.backHome}</button>
      </div>
    </div>
  );

  return(
    <div className="sub-page">
      {pdfUrl&&<PdfModal url={pdfUrl} title={t.contractTitle} onClose={()=>setPdfUrl(null)}/>}
      
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",background:"white",borderBottom:`1.5px solid ${seller.color}20`,flexShrink:0}}>
        <button className="back-btn" style={{position:"static",boxShadow:"none",background:"#f1f5f9",width:40,height:40}} onClick={goBack}>
          <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M13 4L7 10l6 6"/></svg>
        </button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{t.wizTitle}</div>
          <div style={{fontSize:12,color:"#94a3b8"}}>{seller.name}</div>
        </div>
        <img src={IMG.logo(seller.id)} alt={seller.name} style={{width:38,height:38,borderRadius:10,objectFit:"cover",border:`2px solid ${seller.color}30`}} onError={e=>e.target.style.display="none"}/>
      </div>

      {/* Progress */}
      <div style={{padding:"12px 20px 0"}}>
        <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:6}}>
           {[1,2,3,4,5].map(i=>(
             <div key={i} style={{flex:1,height:4,borderRadius:2,background:i<=step?seller.color:"#e2e8f0",transition:"all .3s"}}/>
           ))}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,fontWeight:600,color:"#64748b"}}>
          <span>{lang==="uz"?"Qadam":"Step"} {step}/5</span>
          <span>{stepLabels[step-1]}</span>
        </div>
      </div>

      {/* Body */}
      <div style={{flex:1,overflowY:"auto",padding:"0 20px 100px"}}>

        {/* STEP 1: Contract */}
        {step===1&&(
          <div style={{display:"flex",flexDirection:"column",gap:16,paddingTop:20}}>
            <div style={{textAlign:"center",padding:"10px 0"}}>
              <div style={{fontSize:48,marginBottom:10}}>📄</div>
              <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700}}>{t.contractTitle}</h3>
              <p style={{fontSize:14,color:"#64748b",lineHeight:1.5}}>{t.readContract}</p>
            </div>
            
            <button style={{display:"flex",alignItems:"center",gap:14,padding:16,border:`2px dashed ${seller.color}50`,borderRadius:16,background:`${seller.color}05`,cursor:"pointer",textAlign:"left"}} onClick={()=>setPdfUrl(CONTRACT_URL)}>
               <div style={{width:48,height:48,background:"white",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,border:`1.5px solid ${seller.color}20`}}>📑</div>
               <div>
                 <div style={{fontWeight:700,fontSize:15}}>{t.contractTitle}</div>
                 <div style={{fontSize:12,color:"#64748b",marginTop:2}}>{lang==="uz"?"Ommaviy oferta (PDF)":"Публичная оферта (PDF)"}</div>
               </div>
            </button>

            <button style={{display:"flex",alignItems:"center",gap:14,padding:16,border:`2px solid ${contractAgreed?seller.color:"#e2e8f0"}`,borderRadius:16,background:contractAgreed?`${seller.color}08`:"white",cursor:"pointer",transition:"all .2s",textAlign:"left"}} onClick={()=>{setContractAgreed(a=>!a);setContractErr(false);}}>
              <div style={{width:24,height:24,borderRadius:7,background:contractAgreed?seller.color:"transparent",border:`2px solid ${contractAgreed?seller.color:"#cbd5e1"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s"}}>
                {contractAgreed&&<span style={{color:"white",fontSize:14,fontWeight:800}}>✓</span>}
              </div>
              <span style={{fontSize:14,fontWeight:500,color:contractErr?"#ef4444":"#1e293b"}}>{t.contractAgree}</span>
            </button>
            {contractErr&&<div style={{color:"#ef4444",fontSize:13,textAlign:"center",fontWeight:500}}>{t.contractRequired}</div>}
          </div>
        )}

        {/* STEP 2: Personal Info */}
        {step===2&&(
          <div style={{display:"flex",flexDirection:"column",gap:16,paddingTop:20}}>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,textAlign:"center",marginBottom:6}}>{t.step2}</h3>
            
            <div>
              <label style={{display:"block",marginBottom:6,fontSize:13,fontWeight:700,color:"#475569"}}>{t.fullName}</label>
              <input className={`wiz-input${errors.name?" wiz-err-inp":""}`} placeholder="Alisher Karimov" value={form.name} onChange={e=>{setForm(f=>({...f,name:e.target.value}));setErrors(x=>({...x,name:""}));}}/>
            </div>
            
            <div>
              <label style={{display:"block",marginBottom:6,fontSize:13,fontWeight:700,color:"#475569"}}>{t.phone}</label>
              <PhoneInput value={form.phone} onChange={v=>{setForm(f=>({...f,phone:v}));setErrors(x=>({...x,phone:""}));}} placeholder={t.phonePlaceholder} hasError={!!errors.phone}/>
            </div>
          </div>
        )}

        {/* STEP 3: Address */}
        {step===3&&(
          <div style={{display:"flex",flexDirection:"column",gap:20,paddingTop:20}}>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,textAlign:"center",marginBottom:6}}>{t.step3}</h3>
            
            <div>
               <label style={{fontSize:13,fontWeight:700,color:"#475569",marginBottom:10,display:"block"}}>{lang==="uz"?"Saqlangan manzillar":"Сохраненные адреса"}</label>
               <div style={{display:"flex",gap:10,overflowX:"auto",paddingBottom:8,scrollbarWidth:"none"}}>
                  <button onClick={()=>setForm(f=>({...f, address: "Toshkent, Yunusobod 14, 4-uy", coords:[41.3644, 69.2882], label:"🏠 Uy"}))} style={{border:`1.5px solid ${form.label==="🏠 Uy"?"#0ea5e9":"#e2e8f0"}`,borderRadius:14,padding:"10px 14px",background:form.label==="🏠 Uy"?"#f0f9ff":"white",flexShrink:0,textAlign:"left",width:150,cursor:"pointer",transition:"all .2s"}}>
                     <div style={{fontSize:13,fontWeight:700,marginBottom:4}}>🏠 Uy</div>
                     <div style={{fontSize:11,color:form.label==="🏠 Uy"?"#0284c7":"#64748b",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",lineHeight:1.3}}>Toshkent, Yunusobod 14, 4-uy</div>
                  </button>
                  <button onClick={()=>setForm(f=>({...f, address: "Toshkent, Chilonzor 5, 22-dom", coords:[41.2858, 69.2045], label:"🏢 Ofis"}))} style={{border:`1.5px solid ${form.label==="🏢 Ofis"?"#0ea5e9":"#e2e8f0"}`,borderRadius:14,padding:"10px 14px",background:form.label==="🏢 Ofis"?"#f0f9ff":"white",flexShrink:0,textAlign:"left",width:150,cursor:"pointer",transition:"all .2s"}}>
                     <div style={{fontSize:13,fontWeight:700,marginBottom:4}}>🏢 Ofis</div>
                     <div style={{fontSize:11,color:form.label==="🏢 Ofis"?"#0284c7":"#64748b",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",lineHeight:1.3}}>Toshkent, Chilonzor 5, 22-dom</div>
                  </button>
                  <button style={{border:"1.5px dashed #cbd5e1",borderRadius:14,padding:"10px 14px",background:"#f8fafc",flexShrink:0,textAlign:"center",minWidth:60,cursor:"not-allowed",color:"#94a3b8",fontWeight:600}} disabled>
                     +
                  </button>
               </div>
            </div>

            <YMapPicker lang={lang} existingCoords={form.coords} existingAddress={form.address} onSelect={({coords,address})=>{setForm(f=>({...f,address,coords}));setErrors(x=>({...x,address:""}));}}/>
            
            <div>
               <label style={{fontSize:13,fontWeight:700,color:"#475569",marginBottom:6,display:"block"}}>{lang==="uz"?"Joylashuv nomi":"Название адреса"}</label>
               <input className="wiz-input" placeholder={lang==="uz"?"Masalan: Uy, Ofis":"Например: Дом, Офис"} value={form.label} onChange={e=>setForm(f=>({...f,label:e.target.value}))}/>
            </div>

            {errors.address&&<div style={{color:"#ef4444",fontSize:13,textAlign:"center"}}>{errors.address}</div>}
          </div>
        )}

        {/* STEP 4: Plan */}
        {step===4&&(
          <div style={{display:"flex",flexDirection:"column",gap:20,paddingTop:20}}>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,textAlign:"center"}}>{t.step4}</h3>
            
            <div style={{background:"white",border:`1.5px solid ${seller.color}30`,borderRadius:20,padding:"20px",textAlign:"center",boxShadow:"0 4px 20px rgba(0,0,0,.04)"}}>
               <div style={{fontSize:14,color:"#64748b",marginBottom:8}}>{lang==="uz"?"Nechta idish kerak?":"Сколько бутылей нужно?"}</div>
               
               <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:16,marginBottom:20}}>
                  <button style={{width:44,height:44,borderRadius:12,background:"#f1f5f9",border:"none",fontSize:20,cursor:"pointer",userSelect:"none"}}
                     onPointerDown={(e)=>{e.target.setPointerCapture(e.pointerId);startHold(()=>setCustomQty(q=>Math.max(1,Number(q)-1)))}}
                     onPointerUp={(e)=>{e.target.releasePointerCapture(e.pointerId);stopHold()}}
                     onPointerLeave={stopHold}
                  >-</button>
                  <input 
                    type="number" 
                    value={customQty} 
                    onChange={e=>{const v=e.target.value;setCustomQty(v===""?"":parseInt(v))}}
                    onBlur={()=>{if(customQty===""||customQty<1)setCustomQty(1)}}
                    style={{fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:800,width:80,textAlign:"center",border:"none",borderBottom:"2px dashed #cbd5e1",background:"transparent",outline:"none",color:"#0f172a",padding:0}} 
                  />
                  <button style={{width:44,height:44,borderRadius:12,background:"#f1f5f9",border:"none",fontSize:20,cursor:"pointer",userSelect:"none"}}
                     onPointerDown={(e)=>{e.target.setPointerCapture(e.pointerId);startHold(()=>setCustomQty(q=>Number(q)+1))}}
                     onPointerUp={(e)=>{e.target.releasePointerCapture(e.pointerId);stopHold()}}
                     onPointerLeave={stopHold}
                  >+</button>
               </div>
               
               <div style={{background:"#f8fafc",borderRadius:12,padding:"14px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                     <span style={{fontSize:13,color:"#64748b"}}>{mp.name} (x{customQty})</span>
                     <span style={{fontWeight:700}}>{fmtP(unitPrice*customQty)}</span>
                  </div>
                  {activeRule.pct>0&&<div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                     <span style={{fontSize:13,color:"#64748b"}}>{t.discounts} (-{activeRule.pct}%)</span>
                     <span style={{fontWeight:700,color:"#10b981"}}>-{fmtP(unitPrice*customQty*activeRule.pct/100)}</span>
                  </div>}
                  <div style={{display:"flex",justifyContent:"space-between",borderTop:"1.5px dashed #cbd5e1",paddingTop:10,marginTop:6}}>
                     <span style={{fontWeight:700}}>{t.totalCost}</span>
                     <span style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:seller.color}}>{fmtP(totalPrice)}</span>
                  </div>
               </div>

               {activeRule.gifts.length>0&&(
                  <div style={{marginTop:16,textAlign:"left"}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#16a34a",marginBottom:6,textTransform:"uppercase"}}>🎁 {t.youGet}</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                       {activeRule.gifts.map(g=>(
                         <div key={g.name} style={{display:"flex",alignItems:"center",gap:6,background:"#dcfce7",padding:"4px 8px",borderRadius:8}}>
                           <img src={IMG.gift(g.imgId)} style={{width:20,height:20}}/>
                           <span style={{fontSize:12,fontWeight:700,color:"#15803d"}}>{lang==="ru"?g.nameRu:g.name}</span>
                         </div>
                       ))}
                    </div>
                  </div>
               )}
            </div>
            
            <div>
               <div style={{fontSize:14,fontWeight:700,color:"#475569",marginBottom:10,marginLeft:4}}>{lang==="uz"?"Tavsiya etilgan rejalar":"Рекомендуемые планы"}</div>
               <div style={{display:"flex",flexDirection:"column",gap:10}}>
                 {plans.map(pl=>(
                    <button key={pl.bottles} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px",background:"white",border:`1.5px solid ${customQty===pl.bottles?seller.color:"#e8ecf2"}`,borderRadius:14,cursor:"pointer",transition:"all .2s"}} onClick={()=>setCustomQty(pl.bottles)}>
                       <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:32,height:32,background:customQty===pl.bottles?seller.color:"#f1f5f9",color:customQty===pl.bottles?"white":"#64748b",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700}}>{pl.bottles}</div>
                          <div style={{textAlign:"left"}}>
                             <div style={{fontSize:14,fontWeight:700}}>{pl.bottles} {t.bottlesCount}</div>
                             {pl.pct>0&&<div style={{fontSize:11,color:"#10b981",fontWeight:600}}>-{pl.pct}% {t.discountLabel}</div>}
                          </div>
                       </div>
                       <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"#0f172a"}}>
                          {fmtP(Math.round(unitPrice*pl.bottles*(1-pl.pct/100)))}
                       </div>
                    </button>
                 ))}
               </div>
            </div>
          </div>
        )}

        {/* STEP 5: Confirm */}
        {step===5&&(
           <div style={{display:"flex",flexDirection:"column",gap:20,paddingTop:20}}>
             <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700,textAlign:"center"}}>{lang==="uz"?"Tasdiqlash":"Подтверждение"}</h3>
             
             <div style={{background:"white",borderRadius:18,padding:"20px",border:"1px solid #e2e8f0",boxShadow:"0 2px 12px rgba(0,0,0,.03)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,alignItems:"center"}}>
                   <h4 style={{fontSize:15,fontWeight:700}}>{t.step2}</h4>
                   <button style={{fontSize:12,color:seller.color,border:"none",background:"transparent",fontWeight:600,cursor:"pointer"}} onClick={()=>setStep(2)}>{lang==="uz"?"Tahrirlash":"Изменить"}</button>
                </div>
                <div style={{fontSize:14,color:"#475569",marginBottom:4}}>👤 {form.name}</div>
                <div style={{fontSize:14,color:"#475569"}}>📞 {form.phone}</div>
             </div>

             <div style={{background:"white",borderRadius:18,padding:"20px",border:"1px solid #e2e8f0",boxShadow:"0 2px 12px rgba(0,0,0,.03)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,alignItems:"center"}}>
                   <h4 style={{fontSize:15,fontWeight:700}}>{t.step3}</h4>
                   <button style={{fontSize:12,color:seller.color,border:"none",background:"transparent",fontWeight:600,cursor:"pointer"}} onClick={()=>setStep(3)}>{lang==="uz"?"Tahrirlash":"Изменить"}</button>
                </div>
                <div style={{fontSize:14,color:"#475569",lineHeight:1.5}}>📍 {form.address}</div>
                {form.label&&<div style={{fontSize:13,color:"#94a3b8",marginTop:6}}>🏷️ {form.label}</div>}
             </div>

             <div style={{background:`${seller.color}10`,borderRadius:18,padding:"20px",border:`1.5px solid ${seller.color}30`}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,alignItems:"center"}}>
                   <h4 style={{fontSize:15,fontWeight:700}}>{t.step4}</h4>
                   <button style={{fontSize:12,color:seller.color,border:"none",background:"transparent",fontWeight:600,cursor:"pointer"}} onClick={()=>setStep(4)}>{lang==="uz"?"Tahrirlash":"Изменить"}</button>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                   <span style={{fontSize:14}}>{customQty} x {mp.name}</span>
                   <span style={{fontWeight:700}}>{fmtP(totalPrice)}</span>
                </div>
                {activeRule.gifts.length>0&&(
                   <div style={{display:"flex",gap:6,marginTop:10}}>
                      {activeRule.gifts.map(g=>(
                        <div key={g.name} style={{fontSize:11,background:"white",padding:"4px 8px",borderRadius:6,border:`1px solid ${seller.color}30`}}>🎁 {lang==="ru"?g.nameRu:g.name}</div>
                      ))}
                   </div>
                )}
             </div>
           </div>
        )}

      </div>

      {/* Footer Nav */}
      <div style={{padding:"10px 16px 20px",background:"white",borderTop:"1px solid #e8ecf2",display:"flex",gap:10,zIndex:100}}>
        {step>1&&(
           <button style={{flex:1,border:"1.5px solid #e2e8f0",background:"white",borderRadius:14,padding:14,fontSize:15,fontWeight:600,color:"#64748b",cursor:"pointer"}} onClick={goBack}>{lang==="uz"?"Ortga":"Назад"}</button>
        )}
        <button className="btn-main" style={{flex:2,background:seller.color,padding:14,fontSize:15,borderRadius:14}} onClick={goNext}>
          {step===5?(lang==="uz"?"Tasdiqlash":"Подтвердить"):`${t.next} →`}
        </button>
      </div>
    </div>
  );
}
