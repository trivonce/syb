export default function OrdBadge({status,t}){
  const m={PENDING:{l:t.orderPending,bg:"#fef9c3",c:"#ca8a04"},CONFIRMED:{l:t.orderConfirmed,bg:"#dbeafe",c:"#2563eb"},DELIVERED:{l:t.orderDelivered,bg:"#dcfce7",c:"#16a34a"},CANCELLED:{l:t.orderCancelled,bg:"#fee2e2",c:"#dc2626"}};
  const s=m[status]||m.PENDING;
  return <span style={{background:s.bg,color:s.c,fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:6}}>{s.l}</span>;
}
