"use client";

import Image from "next/image";
import { useState } from "react";

// Simple placeholder SVG
const PLACEHOLDER_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f1f5f9'/%3E%3Ctext x='200' y='200' text-anchor='middle' dy='.3em' fill='%2394a3b8' font-size='16'%3ENo Image%3C/text%3E%3C/svg%3E";

interface OptimizedImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  sizes?: string;
  width?: number;
  height?: number;
}

export function OptimizedImage({ src, alt, fill = false, className = "", sizes = "100vw", width, height }: OptimizedImageProps) {
  const [error, setError] = useState(false);

  // If no src or error, show placeholder
  if (!src || src === '' || error) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={PLACEHOLDER_SVG}
          alt={alt}
          className="w-full h-full object-contain p-4"
          loading="lazy"
        />
      </div>
    );
  }

  // For fill mode
  if (fill) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setError(true)}
          loading="lazy"
        />
      </div>
    );
  }

  // For fixed dimensions
  return (
    <img
      src={src}
      alt={alt}
      width={width || 400}
      height={height || 400}
      className={`object-cover ${className}`}
      onError={() => setError(true)}
      loading="lazy"
    />
  );
}