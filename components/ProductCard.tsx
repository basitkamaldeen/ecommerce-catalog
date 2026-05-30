"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "./Button";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  salePrice?: number | null;
  image: string;
  stock: number;
  onAddToCart: () => void;
}

export function ProductCard({ 
  id, 
  title, 
  price, 
  salePrice, 
  image, 
  stock, 
  onAddToCart
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  const displayPrice = salePrice && salePrice < price ? salePrice : price;
  const originalPrice = salePrice && salePrice < price ? price : null;
  
  // Placeholder image - a gray box with "No Image" text
  const placeholderImage = "https://placehold.co/400x400/f1f5f9/94a3b8?text=No+Image";
  
  // Use placeholder if no image or image failed to load
  const imageUrl = (!image || image === '' || imgError) ? placeholderImage : image;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badge */}
      {salePrice && salePrice < price && (
        <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-rose-500 to-orange-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-lg">
          SALE
        </div>
      )}
      
      {/* Image Container */}
      <Link href={`/product/${id}`}>
        <div className="relative aspect-square bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
          
          {/* Quick view overlay */}
          <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <Button size="sm" variant="ghost" className="bg-white/90 text-slate-900">
              <Eye className="w-4 h-4" />
              Quick View
            </Button>
          </div>
        </div>
      </Link>
      
      {/* Content */}
      <div className="p-5 space-y-3">
        <Link href={`/product/${id}`}>
          <h3 className="font-semibold text-slate-900 line-clamp-1 hover:text-indigo-600 transition">
            {title}
          </h3>
        </Link>
        
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-indigo-600">
            ₦{displayPrice.toLocaleString('en-NG')}
          </span>
          {originalPrice && (
            <span className="text-sm text-slate-400 line-through">
              ₦{originalPrice.toLocaleString('en-NG')}
            </span>
          )}
        </div>
        
        {/* Stock indicator */}
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${stock > 10 ? 'bg-emerald-500' : stock > 0 ? 'bg-yellow-500' : 'bg-red-500'}`} />
          <span className={`text-xs ${stock > 10 ? 'text-emerald-600' : stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
            {stock > 10 ? `${stock} in stock` : stock > 0 ? `Only ${stock} left` : 'Out of stock'}
          </span>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                </svg>
              ))}
            </div>
            <span className="text-xs text-slate-500">(24)</span>
          </div>
          
          <button
            onClick={() => {
              setIsLiked(!isLiked);
              toast.success(isLiked ? "Removed from wishlist" : "Added to wishlist");
            }}
            className="p-2 rounded-full hover:bg-slate-100 transition"
          >
            <Heart className={`w-5 h-5 transition-colors ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
          </button>
        </div>
        
        <Button
          onClick={onAddToCart}
          disabled={stock === 0}
          size="sm"
          variant="primary"
          className="w-full"
          icon={ShoppingCart}
        >
          {stock === 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </motion.div>
  );
}