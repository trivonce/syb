import React from 'react';

export default function SkeletonSellerCard() {
  return (
    <div className="card" style={{ animation: 'pulse 1.5s infinite ease-in-out' }}>
      {/* Banner Skeleton */}
      <div style={{ margin: "-16px -16px 14px", height: 95, backgroundColor: "#e2e8f0", position: "relative" }}>
        <div style={{ position: "absolute", bottom: 10, left: 14, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, backgroundColor: "#cbd5e1" }} />
          <div>
            <div style={{ width: 100, height: 16, backgroundColor: "#cbd5e1", marginBottom: 4, borderRadius: 4 }} />
            <div style={{ width: 60, height: 11, backgroundColor: "#cbd5e1", borderRadius: 4 }} />
          </div>
        </div>
      </div>

      {/* Rating & Dist Skeleton */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
        <div style={{ width: 80, height: 13, backgroundColor: "#e2e8f0", borderRadius: 4 }} />
        <div style={{ marginLeft: "auto", width: 60, height: 11, backgroundColor: "#e2e8f0", borderRadius: 4 }} />
      </div>

      {/* Price Skeleton */}
      <div className="price-band">
        <div>
          <div style={{ width: 80, height: 14, backgroundColor: "#e2e8f0", marginBottom: 4, borderRadius: 4 }} />
          <div style={{ width: 60, height: 16, backgroundColor: "#e2e8f0", borderRadius: 4 }} />
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ width: 60, height: 14, backgroundColor: "#e2e8f0", marginBottom: 4, borderRadius: 4 }} />
          <div style={{ width: 40, height: 16, backgroundColor: "#e2e8f0", borderRadius: 4 }} />
        </div>
      </div>

      {/* Button Skeleton */}
      <div className="card-actions" style={{ marginTop: 12 }}>
         <div style={{ flex: 1, height: 40, backgroundColor: "#e2e8f0", borderRadius: 12 }} />
      </div>
    </div>
  );
}
