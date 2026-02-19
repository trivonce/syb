export default function SubBadge({status,t}){
  const m={ACTIVE:{l:t.subActive,bg:"#dcfce7",c:"#16a34a"},CANCELLATION_REQUESTED:{l:t.subPending,bg:"#fef9c3",c:"#ca8a04"},CANCELLED:{l:t.subCancelled,bg:"#fee2e2",c:"#dc2626"},SELLER_APPROVED:{l:t.subActive,bg:"#dcfce7",c:"#16a34a"},SELLER_REJECTED:{l:t.subRejected,bg:"#fee2e2",c:"#dc2626"}};
  const s=m[status]||m.CANCELLED;
  return <span style={{background:s.bg,color:s.c,fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:6}}>{s.l}</span>;
}
