export default function Stars({rating,size=13}){
  return <span style={{display:"flex",gap:2}}>{[1,2,3,4,5].map(i=><svg key={i} width={size} height={size} viewBox="0 0 12 12" fill={i<=rating?"#f59e0b":"#e2e8f0"}><path d="M6 1l1.39 2.82L10.5 4.27l-2.25 2.19.53 3.09L6 7.77 3.22 9.55l.53-3.09L1.5 4.27l3.11-.45z"/></svg>)}</span>;
}
