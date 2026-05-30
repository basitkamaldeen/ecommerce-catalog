"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

interface PriceProps {
  amount: number;
  className?: string;
}

export function Price({ amount, className = "" }: PriceProps) {
  const [formatted, setFormatted] = useState<string>("");
  
  useEffect(() => {
    setFormatted(formatPrice(amount));
  }, [amount]);
  
  // Show a placeholder during SSR to avoid hydration mismatch
  if (!formatted) {
    return (
      <span suppressHydrationWarning className={className}>
        ₦{amount.toLocaleString('en-NG')}
      </span>
    );
  }
  
  return (
    <span suppressHydrationWarning className={className}>
      {formatted}
    </span>
  );
}