export default function PdfModal({url,title,onClose}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",zIndex:900,display:"flex",alignItems:"flex-end",justifyContent:"center",animation:"bgFadeIn .2s ease"}} onClick={onClose}>
      <div style={{width:"100%",maxWidth:430,height:"82vh",background:"white",borderRadius:"20px 20px 0 0",display:"flex",flexDirection:"column",animation:"sheetUp .35s ease both"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid #e8ecf2",flexShrink:0}}>
          <span style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700}}>{title}</span>
          <button style={{border:"none",background:"#f1f5f9",borderRadius:8,width:32,height:32,cursor:"pointer",fontSize:14,color:"#64748b"}} onClick={onClose}>✕</button>
        </div>
        <div style={{flex:1,overflow:"hidden",borderRadius:"0 0 20px 20px"}}>
          <iframe src={`https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`} width="100%" height="100%" style={{border:"none"}} title={title}/>
        </div>
      </div>
    </div>
  );
}
