export function formatPrice(price: number): string {
  // Use a consistent format that doesn't vary between server/client
  const nairaAmount = Math.round(price);
  return `₦${nairaAmount.toLocaleString('en-NG')}`;
}

export function generateOrderNumber(): string {
  return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

export function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}