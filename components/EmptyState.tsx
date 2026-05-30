"use client";

import { motion } from "framer-motion";
import { ShoppingBag, Package, Search, Filter } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  type: "cart" | "products" | "search" | "orders" | "filters";
  action?: () => void;
}

export function EmptyState({ type, action }: EmptyStateProps) {
  const config = {
    cart: {
      icon: ShoppingBag,
      title: "Your cart is empty",
      message: "Looks like you haven't added any items to your cart yet.",
      buttonText: "Start Shopping",
      buttonLink: "/products",
    },
    products: {
      icon: Package,
      title: "No products found",
      message: "We couldn't find any products matching your criteria.",
      buttonText: "Clear Filters",
      buttonLink: "/products",
    },
    search: {
      icon: Search,
      title: "No results found",
      message: "Try adjusting your search or filter to find what you're looking for.",
      buttonText: "Browse All Products",
      buttonLink: "/products",
    },
    orders: {
      icon: Package,
      title: "No orders yet",
      message: "You haven't placed any orders. Start shopping to see your orders here.",
      buttonText: "Start Shopping",
      buttonLink: "/products",
    },
    filters: {
      icon: Filter,
      title: "No products match",
      message: "Try removing some filters to see more products.",
      buttonText: "Reset Filters",
      buttonLink: "/products",
    },
  };

  const { icon: Icon, title, message, buttonText, buttonLink } = config[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-12 h-12 text-slate-400" />
      </div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 max-w-md mb-6">{message}</p>
      {action && (
        <Button onClick={action} variant="primary" size="lg">
          {buttonText}
        </Button>
      )}
    </motion.div>
  );
}