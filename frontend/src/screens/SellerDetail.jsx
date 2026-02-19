import { useState, useEffect } from "react";
import { SRC } from "../data/constants";
import { IMG } from "../lib/images";
import { fmtP, fmtD } from "../lib/utils";
import PdfModal from "../components/ui/PdfModal";
import Stars from "../components/ui/Stars";
import { useSeller } from "../hooks/queries/useSellers";

export default function SellerDetail({seller: initialSeller,lang,t,onBack,onSubscribe}){
  const [tab,setTab]=useState("about");
  const [commentText,setCommentText]=useState("");
  const [commentRating,setCommentRating]=useState(5);
  const [comments,setComments]=useState([]);
  const [pdfUrl,setPdfUrl]=useState(null);

  // Use the hook to fetch full details. If initialSeller has everything, this will just confirm updates or fill in gaps if any.
  // Actually, HomeScreen might pass a partial seller object. The detail endpoint returns full info including certificates, etc.
  const { data: fullSeller, isLoading, error } = useSeller(initialSeller?.id);
  
  // Merge initial data with fetched data, prioritizing fetched data
  const sellerData = fullSeller || initialSeller;
  
  useEffect(() => {
    if (sellerData?.comments) {
      setComments(sellerData.comments);
    }
  }, [sellerData]);

  if (isLoading && !sellerData) {
    return (
       <div className="screen-inner" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
         <div className="spinner"></div>
       </div>
    );
  }

  if (error || !sellerData) {
     return (
       <div className="screen-inner" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column'}}>
         <p>Failed to load seller details.</p>
         <button className="btn-main" onClick={onBack} style={{marginTop: 20}}>Go Back</button>
       </div>
    );
  }

  // Map backend data to frontend structure if needed
  // This mapping logic should ideally be centralized or consistent with HomeScreen
  const seller = {
    ...sellerData,
    desc: sellerData.description,
    source: sellerData.waterSource,
    rating: 5.0, // mock
    reviews: 120, // mock
    dist: 2.4, // mock
    fee: Number(sellerData.deliveryFee),
    products: sellerData.products?.map(p => ({
        name: p.name,
        vol: Number(p.volume),
        price: Number(p.pricePerBottle),
        dep: Number(p.depositPerBottle)
    })) || [],
    regionName: { uz: "Toshkent", ru: "Ташкент" }, // mock
    districtName: { uz: "Yunusobod", ru: "Юнусабад" }, // mock
    locationAddr: { uz: sellerData.address || "Toshkent sh.", ru: sellerData.address || "г. Ташкент" }, // using address from DB if available
    comments: [], // mock
    certificates: sellerData.certificates?.map(c => ({
        type: c.type,
        issuedBy: c.issuedBy,
        validUntil: c.validUntil,
        docUrl: c.documentUrl
    })) || [],
    contacts: sellerData.contacts?.map(c => ({
        type: c.type,
        value: c.value
    })) || [],
    color: "#3b82f6", // mock
    badge: null,
    discountRules: sellerData.discountRules?.map(r => ({
        minBottles: r.minBottles,
        pct: Number(r.discountPercentage),
        gifts: r.giftRules?.map(gr => ({
            name: gr.gift.name,
            nameRu: gr.gift.name, // mock, need multilingual support in DB
            imgId: 1 // mock
        })) || []
    })) || []
  };


  const src=SRC[seller.source] || { icon: '💧', uz: 'Suv', ru: 'Вода' };

  function submitComment(){
    if(!commentText.trim())return;
    setComments(prev=>[{id:"c_"+Date.now(),author:lang==="uz"?"Siz":"Вы",avatar:"anew",rating:commentRating,text:commentText,date:new Date().toISOString().split("T")[0]},...prev]);
    setCommentText("");
  }

  return(
    <div className="screen-inner" style={{paddingBottom:100}}>
      {pdfUrl&&<PdfModal url={pdfUrl} title={t.viewCert} onClose={()=>setPdfUrl(null)}/>}
      {/* Hero */}
      <div style={{padding:"56px 20px 0",textAlign:"center",position:"relative",background:`linear-gradient(160deg,${seller.color}20,${seller.color}05)`}}>
        <div style={{position:"absolute",top:0,left:0,right:0,height:120,overflow:"hidden"}}>
          <img src={IMG.water(seller.id)} alt="" style={{width:"100%",height:"100%",objectFit:"cover",opacity:.25}} onError={e=>e.target.style.display="none"}/>
        </div>
        <button className="back-btn" onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M13 4L7 10l6 6"/></svg>
        </button>
        <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{position:"relative",display:"inline-block",marginBottom:12}}>
            <img src={IMG.logo(seller.id)} alt={seller.name} style={{width:80,height:80,borderRadius:22,border:`3px solid ${seller.color}50`,objectFit:"cover",background:`${seller.color}20`}} onError={e=>{e.target.onerror=null;e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23f0f9ff'/%3E%3Ctext x='40' y='50' text-anchor='middle' font-size='32'%3E💧%3C/text%3E%3C/svg%3E";}}/>
            {seller.badge&&<div style={{position:"absolute",top:-6,right:-6,background:seller.color,color:"white",fontSize:10,fontWeight:800,fontFamily:"'Syne',sans-serif",letterSpacing:.8,padding:"3px 8px",borderRadius:6}}>{seller.badge}</div>}
          </div>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,letterSpacing:"-.5px",marginBottom:10}}>{seller.name}</h1>
          <div style={{display:"flex",justifyContent:"center",gap:7,flexWrap:"wrap",marginBottom:14}}>
            <span className="source-chip" style={{background:`${seller.color}15`,color:seller.color}}>{src.icon} {src[lang]}</span>
            <span style={{fontSize:11,color:"#64748b",background:"#f1f5f9",padding:"4px 10px",borderRadius:7,border:"1px solid #e2e8f0"}}>📍 {lang==="uz"?seller.regionName.uz:seller.regionName.ru} · {lang==="uz"?seller.districtName.uz:seller.districtName.ru}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",background:"white",margin:"0 16px 0",borderRadius:14,border:"1.5px solid #e8ecf2",overflow:"hidden",width:"100%",maxWidth:380}}>
            {[{v:`⭐ ${seller.rating}`,l:`${seller.reviews} ${t.reviews}`},{v:seller.fee===0?t.free:fmtP(seller.fee),l:t.delivery,c:seller.fee===0?"#10b981":undefined},{v:`📍 ${seller.dist}km`,l:t.nearby}].map((s,i)=>(
              <div key={i} style={{flex:1,padding:"13px 8px",textAlign:"center",borderRight:i<2?"1px solid #e8ecf2":undefined}}>
                <span style={{display:"block",fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:s.c}}>{s.v}</span>
                <span style={{display:"block",fontSize:10,color:"#94a3b8",marginTop:2}}>{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Tabs */}
      <div style={{display:"flex",borderBottom:"1.5px solid #e8ecf2",background:"white",marginTop:16,position:"sticky",top:0,zIndex:40}}>
        {["about","products","contacts","comments"].map(tb=>(
          <button key={tb} style={{flex:1,border:"none",background:"transparent",padding:"12px 4px",fontSize:11.5,fontWeight:600,fontFamily:"'DM Sans',sans-serif",color:tab===tb?seller.color:"#94a3b8",cursor:"pointer",borderBottom:`2.5px solid ${tab===tb?seller.color:"transparent"}`,marginBottom:-1.5,transition:"color .15s"}} onClick={()=>setTab(tb)}>
            {tb==="about"?(lang==="uz"?"Haqida":"О нас"):tb==="products"?(lang==="uz"?"Narxlar":"Цены"):tb==="contacts"?(lang==="uz"?"Kontakt":"Контакт"):(lang==="uz"?"Sharh":"Отзывы")}
          </button>
        ))}
      </div>
      <div style={{padding:"16px 16px 4px"}}>
        {/* ABOUT */}
        {tab==="about"&&(
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}><p style={{fontSize:14,color:"#475569",lineHeight:1.65}}>{lang==="uz"?seller.description?.uz || seller.description:seller.description?.ru || seller.description}</p></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10}}>
              {[{icon:src.icon,lbl:t.waterSource,val:src[lang],col:seller.color},{icon:"🚚",lbl:t.delivery,val:seller.fee===0?t.free:fmtP(seller.fee),col:seller.fee===0?"#10b981":"#1a1a2e"},{icon:"⭐",lbl:lang==="uz"?"Reyting":"Рейтинг",val:seller.rating,col:"#f59e0b"},{icon:"📦",lbl:lang==="uz"?"Mahsulotlar":"Продукты",val:`${seller.products.length} ${lang==="uz"?"xil":"вида"}`,col:"#1a1a2e"}].map((d,i)=>(
                <div key={i} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:13,textAlign:"center"}}>
                  <div style={{fontSize:22,marginBottom:6}}>{d.icon}</div>
                  <div style={{fontSize:11,color:"#94a3b8",fontWeight:500,marginBottom:3}}>{d.lbl}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:d.col}}>{d.val}</div>
                </div>
              ))}
            </div>
            {seller.depositPolicy&&<div style={{background:"#fefce8",border:"1.5px solid #fde68a",borderRadius:13,padding:13}}><div style={{fontSize:12,fontWeight:700,color:"#92400e",marginBottom:5}}>💰 {t.deposit}</div><p style={{fontSize:13,color:"#78350f",lineHeight:1.55}}>{lang==="uz"?seller.depositPolicy.uz || seller.depositPolicy:seller.depositPolicy.ru || seller.depositPolicy}</p></div>}
            {seller.certificates?.length>0&&(
              <div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.certificates}</div>
                {seller.certificates.map((c,i)=>(
                  <button key={i} onClick={()=>setPdfUrl(c.docUrl)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 13px",background:"white",border:"1.5px solid #e8ecf2",borderRadius:12,cursor:"pointer",marginBottom:8,textAlign:"left",transition:"background .15s"}}>
                    <div style={{width:44,height:44,borderRadius:11,background:`${seller.color}12`,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
                      <span style={{fontSize:22}}>📜</span>
                    </div>
                    <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700}}>{c.type}</div><div style={{fontSize:12,color:"#94a3b8"}}>{c.issuedBy}</div></div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
                      <span style={{fontSize:11,color:"#10b981",fontWeight:600}}>✓ {new Date(c.validUntil).getFullYear()}</span>
                      <span style={{fontSize:10,color:seller.color,fontWeight:600}}>📄 PDF</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.address}</div>
              <div style={{display:"flex",alignItems:"center",gap:12,padding:"11px 13px",background:"white",border:"1.5px solid #e8ecf2",borderRadius:12}}>
                <span style={{fontSize:20}}>🏭</span>
                <div style={{flex:1,fontSize:13,color:"#475569"}}>{lang==="uz"?seller.locationAddr.uz:seller.locationAddr.ru}</div>
              </div>
            </div>
          </div>
        )}
        {/* PRODUCTS */}
        {tab==="products"&&(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <div style={{borderRadius:16,overflow:"hidden",height:150,position:"relative",marginBottom:4}}>
              <img src={IMG.water(seller.id)} alt={seller.name} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>
              <div style={{position:"absolute",inset:0,background:`linear-gradient(to right,${seller.color}cc,transparent)`,display:"flex",alignItems:"center",padding:16}}>
                <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:"white"}}>{seller.name}</div><div style={{fontSize:12,color:"rgba(255,255,255,.8)",marginTop:2}}>{src[lang]}</div></div>
              </div>
            </div>
            {seller.products.map(p=>(
              <div key={p.name} style={{background:"white",border:`1.5px solid ${seller.color}25`,borderRadius:13,padding:14}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:44,height:44,background:`${seller.color}12`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🫙</div>
                    <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{p.name}</div><div style={{fontSize:12,color:"#94a3b8"}}>{p.vol}L</div></div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700,color:seller.color}}>{fmtP(p.price)}</div>
                    <div style={{fontSize:11,color:"#94a3b8"}}>{t.perBottle}</div>
                  </div>
                </div>
                {p.dep>0&&<div style={{marginTop:10,background:"#fefce8",border:"1px solid #fde68a",borderRadius:9,padding:"7px 11px",fontSize:12,color:"#92400e"}}>🔒 {t.deposit}: {fmtP(p.dep)} — {t.depositNote}</div>}
              </div>
            ))}
            {seller.discountRules.length>0&&(
              <>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginTop:6,marginBottom:4}}>{t.discounts}</div>
                {seller.discountRules.map((r,i)=>(
                  <div key={i} style={{background:"white",border:"1.5px solid #bbf7d0",borderRadius:13,padding:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:r.gifts.length?12:0}}>
                      <span style={{fontSize:14,fontWeight:600}}>{r.minBottles}+ {t.bottlesCount}</span>
                      <span style={{background:"#dcfce7",color:"#16a34a",fontSize:13,fontWeight:700,padding:"4px 10px",borderRadius:7}}>-{r.pct}%</span>
                    </div>
                    {r.gifts.length>0&&(
                      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                        {r.gifts.map(g=>(
                          <div key={g.name} style={{display:"flex",alignItems:"center",gap:8}}>
                            <img src={IMG.gift(g.imgId)} alt={g.name} style={{width:40,height:40,borderRadius:10,objectFit:"cover",border:"1px solid #e2e8f0"}} onError={e=>e.target.style.display="none"}/>
                            <span style={{fontSize:12,fontWeight:600,color:"#16a34a"}}>{lang==="ru"?g.nameRu:g.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
        {/* CONTACTS */}
        {tab==="contacts"&&(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {seller.contacts.map((c,i)=>{
              const icons={PHONE:"📞",TELEGRAM:"✈️",INSTAGRAM:"📸",WEBSITE:"🌐"};
              const labels={PHONE:lang==="uz"?"Telefon":"Телефон",TELEGRAM:"Telegram",INSTAGRAM:"Instagram",WEBSITE:lang==="uz"?"Sayt":"Сайт"};
              return(
                <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:13,background:"white",border:"1.5px solid #e8ecf2",borderRadius:13}}>
                  <div style={{width:40,height:40,borderRadius:11,background:`${seller.color}12`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{icons[c.type]||"📋"}</div>
                  <div style={{flex:1}}><div style={{fontSize:11,color:"#94a3b8",fontWeight:600,marginBottom:2}}>{labels[c.type]||c.type}</div><div style={{fontSize:14,fontWeight:600}}>{c.value}</div></div>
                  <button style={{border:"none",background:`${seller.color}12`,color:seller.color,borderRadius:9,padding:"7px 13px",fontSize:12,fontWeight:700,fontFamily:"'DM Sans',sans-serif",cursor:"pointer"}}>{lang==="uz"?"Bog'lanish":"Написать"}</button>
                </div>
              );
            })}
          </div>
        )}
        {/* COMMENTS */}
        {tab==="comments"&&(
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.writeComment}</div>
              <div style={{display:"flex",gap:4,marginBottom:10}}>
                {[1,2,3,4,5].map(i=>(
                  <button key={i} style={{border:"none",background:"transparent",cursor:"pointer",padding:"2px 4px"}} onClick={()=>setCommentRating(i)}>
                    <svg width="22" height="22" viewBox="0 0 12 12" fill={i<=commentRating?"#f59e0b":"#e2e8f0"}><path d="M6 1l1.39 2.82L10.5 4.27l-2.25 2.19.53 3.09L6 7.77 3.22 9.55l.53-3.09L1.5 4.27l3.11-.45z"/></svg>
                  </button>
                ))}
              </div>
              <textarea className="wiz-input" style={{resize:"none",height:80,fontFamily:"'DM Sans',sans-serif"}} placeholder={t.yourComment} value={commentText} onChange={e=>setCommentText(e.target.value)}/>
              <button className="btn-main" style={{background:seller.color,marginTop:10,width:"100%"}} onClick={submitComment}>{t.submitComment}</button>
            </div>
            {comments.length===0?(
              <div className="empty-state"><div style={{fontSize:44}}>💬</div><div className="empty-title">{t.noComments}</div></div>
            ):comments.map(cm=>(
              <div key={cm.id} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}>
                <div style={{display:"flex",gap:10,marginBottom:8}}>
                  <img src={IMG.avatar(cm.avatar)} alt="" style={{width:40,height:40,borderRadius:"50%",objectFit:"cover",flexShrink:0}} onError={e=>{e.target.onerror=null;e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' rx='20' fill='%23f0f9ff'/%3E%3Ctext x='20' y='26' text-anchor='middle' font-size='18'%3E👤%3C/text%3E%3C/svg%3E%3C/svg%3E";}}/>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700}}>{cm.author}</span>
                      <span style={{fontSize:11,color:"#94a3b8"}}>{fmtD(cm.date)}</span>
                    </div>
                    <Stars rating={cm.rating} size={12}/>
                  </div>
                </div>
                <p style={{fontSize:13,color:"#475569",lineHeight:1.55}}>{cm.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Sticky CTA */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,padding:"12px 16px calc(12px + env(safe-area-inset-bottom))",background:"white",borderTop:"1px solid #e8ecf2",zIndex:100,boxShadow:"0 -4px 20px rgba(0,0,0,.08)"}}>
        <button className="btn-main" style={{background:seller.color,width:"100%",fontSize:15}} onClick={onSubscribe}>💧 {t.subscribe} — {seller.name}</button>
      </div>
    </div>
  );
}
