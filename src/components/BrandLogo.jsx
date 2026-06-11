import React from "react";
import { Link } from "react-router-dom";

const LOGO_URL = "https://customer-assets.emergentagent.com/job_vehicle-gear-4/artifacts/tpqtd1gv_logospeed.jpg";

export default function BrandLogo({ size = "md", linked = true, className = "" }) {
  // Use mix-blend-mode to remove the white background, since the source is a JPG.
  const heights = { sm: "h-10", md: "h-12", lg: "h-16" };
  const h = heights[size] || heights.md;

  const content = (
    <img
      src={LOGO_URL}
      alt="Speed Zone"
      className={`${h} w-auto object-contain ${className}`}
      style={{ mixBlendMode: "multiply" }}
    />
  );

  if (!linked) return content;
  return (
    <Link to="/" data-testid="brand-link" aria-label="Speed Zone home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
