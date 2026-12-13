import React from "react";
import "./Skeleton.css";

interface SkeletonProps {
  width?: string;
  height?: string;
  borderRadius?: string;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = "100%",
  height = "16px",
  borderRadius = "8px",
  className = "",
}) => (
  <div
    className={`skeleton-box ${className}`.trim()}
    style={{ width, height, borderRadius }}
    aria-hidden="true"
  />
);

export const CardsSkeletonGrid: React.FC<{ count?: number }> = ({
  count = 6,
}) => (
  <div className="skeleton-cards-grid" aria-busy="true" aria-label="Cargando contenido">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="skeleton-card">
        <Skeleton width="35%" height="20px" borderRadius="999px" />
        <Skeleton width="80%" height="24px" />
        <Skeleton width="55%" height="14px" />
        <Skeleton width="100%" height="48px" />
        <Skeleton width="100%" height="38px" borderRadius="10px" />
      </div>
    ))}
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div className="dashboard-page" aria-busy="true" aria-label="Cargando panel">
    <div className="skeleton-header-row">
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "260px" }}>
        <Skeleton width="85%" height="32px" />
        <Skeleton width="100%" height="16px" />
      </div>
      <Skeleton width="120px" height="42px" borderRadius="10px" />
    </div>
    <div className="dashboard-layout-grid">
      <div className="main-column">
        <div className="skeleton-card" style={{ gap: "16px" }}>
          <Skeleton width="30%" height="16px" />
          <Skeleton width="65%" height="30px" />
          <Skeleton width="85%" height="16px" />
          <Skeleton width="210px" height="42px" borderRadius="10px" />
        </div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-card" style={{ padding: "18px" }}>
              <Skeleton width="44px" height="44px" borderRadius="12px" />
              <Skeleton width="50%" height="22px" />
              <Skeleton width="70%" height="14px" />
            </div>
          ))}
        </div>
      </div>
      <div className="side-column">
        <div className="skeleton-card" style={{ alignItems: "center" }}>
          <Skeleton width="60%" height="20px" />
          <Skeleton width="120px" height="120px" borderRadius="50%" />
          <Skeleton width="50%" height="14px" />
        </div>
        <div className="skeleton-card">
          <Skeleton width="70%" height="20px" />
          <Skeleton width="100%" height="28px" />
          <Skeleton width="100%" height="28px" />
          <Skeleton width="100%" height="28px" />
        </div>
      </div>
    </div>
  </div>
);
