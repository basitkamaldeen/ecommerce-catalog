"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart, Heart, Share2, ChevronDown, ChevronUp } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { Price } from "@/components/Price";
import toast from "react-hot-toast";
import { AuthModal } from "@/components/AuthModal";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: string;
  images: string[];
  categories: string[];
  tags: string[];
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchProduct();
  }, [params.id]);

  async function checkAuth() {
    try {
      const response = await fetch("/api/auth/me");
      const data = await response.json();
      setIsLoggedIn(!!data.user);
    } catch (error) {
      setIsLoggedIn(false);
    }
  }

  async function fetchProduct() {
    try {
      const response = await fetch(`/api/products/${params.id}`);
      if (!response.ok) throw new Error("Product not found");
      const data = await response.json();
      setProduct(data);
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Product not found");
      router.push("/");
    } finally {
      setLoading(false);
    }
  }

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
      toast.error("Please login to add items to cart");
      return;
    }
    
    if (!product) return;
    if (product.stock < quantity) {
      toast.error(`Only ${product.stock} items available`);
      return;
    }
    
    addItem({
      id: product.id,
      title: product.title,
      price: product.salePrice && product.salePrice < product.price ? product.salePrice : product.price,
      quantity,
      image: product.images[0],
    });
    
    toast.success(`Added ${quantity} × ${product.title} to cart`);
  };

  const handleBuyNow = () => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
      toast.error("Please login to purchase");
      return;
    }
    
    handleAddToCart();
    router.push("/cart");
  };

  // Strip HTML tags for plain text preview (optional)
  const stripHtml = (html: string) => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <>
      <div className="min-h-screen bg-slate-50 pb-24 md:pb-12 overflow-x-hidden">
        {/* Back Button - Mobile Optimized */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-100 md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className="p-2 rounded-full hover:bg-slate-100 transition"
              >
                <Heart className={`w-5 h-5 transition ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`} />
              </button>
              <button className="p-2 rounded-full hover:bg-slate-100 transition">
                <Share2 className="w-5 h-5 text-slate-700" />
              </button>
            </div>
          </div>
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-8">
          {/* Desktop Back Button */}
          <button
            onClick={() => router.back()}
            className="hidden md:flex items-center gap-2 text-slate-600 hover:text-indigo-600 mb-6 transition"
          >
            <ArrowLeft size={20} />
            Back to Store
          </button>

          <div className="flex flex-col md:grid md:grid-cols-2 gap-6 md:gap-12">
            {/* Image Gallery - Properly Sized for Mobile */}
            <div className="w-full">
              {/* Main Image */}
              <div className="relative w-full aspect-square bg-white rounded-2xl overflow-hidden">
                {product.images[selectedImage] ? (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.title}
                    fill
                    className="object-contain p-2 md:p-4"
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    No image available
                  </div>
                )}
              </div>
              
              {/* Thumbnails - Horizontal Scroll */}
              {product.images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-3 scrollbar-hide">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden flex-shrink-0 transition-all ${
                        selectedImage === idx
                          ? "ring-2 ring-indigo-600 shadow-md"
                          : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image src={img} alt={`${product.title} ${idx + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-4 md:space-y-6">
              {/* Title & Price */}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
                  {product.title}
                </h1>
                
                {product.categories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {product.categories.map(cat => (
                      <span key={cat} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-full">
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="mt-3 md:mt-4">
                  {product.salePrice && product.salePrice < product.price ? (
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <Price amount={product.salePrice} className="text-3xl md:text-4xl font-bold text-indigo-600" />
                      <span className="text-lg md:text-xl text-slate-400 line-through">
                        ₦{product.price.toLocaleString('en-NG')}
                      </span>
                      <span className="px-2 py-1 bg-rose-100 text-rose-600 text-xs font-semibold rounded-full">
                        Save ₦{(product.price - product.salePrice).toLocaleString('en-NG')}
                      </span>
                    </div>
                  ) : (
                    <Price amount={product.price} className="text-3xl md:text-4xl font-bold text-indigo-600" />
                  )}
                </div>
              </div>

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className={`text-sm font-medium ${product.stock > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
                </span>
              </div>

              {/* Quantity Selector */}
              {product.stock > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-700">Quantity:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl bg-white">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 md:p-2 hover:bg-slate-50 transition rounded-l-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={18} />
                    </button>
                    <span className="w-12 text-center font-medium text-slate-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="p-3 md:p-2 hover:bg-slate-50 transition rounded-r-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {product.stock > 0 && (
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 md:py-4 rounded-xl hover:bg-indigo-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed font-medium"
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 md:py-4 rounded-xl hover:bg-emerald-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed font-medium"
                  >
                    Buy Now
                  </button>
                </div>
              )}

              {/* Description - Enhanced for Mobile */}
              <div className="border-t border-slate-200 pt-4 md:pt-6">
                <button
                  onClick={() => setDescriptionExpanded(!descriptionExpanded)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <h3 className="text-base md:text-lg font-semibold text-slate-900">Product Description</h3>
                  <span className="text-slate-400">
                    {descriptionExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </span>
                </button>
                
                {/* Description Content - Mobile Friendly */}
                <div className={`mt-3 transition-all duration-300 overflow-hidden ${
                  descriptionExpanded ? 'max-h-[2000px]' : 'max-h-24 md:max-h-none'
                }`}>
                  <div 
                    className={`prose prose-sm md:prose-base prose-slate max-w-none ${
                      !descriptionExpanded && 'md:block'
                    }`}
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                </div>
                
                {!descriptionExpanded && (
                  <button
                    onClick={() => setDescriptionExpanded(true)}
                    className="mt-2 text-indigo-600 text-sm font-medium md:hidden flex items-center gap-1"
                  >
                    Read more <ChevronDown size={14} />
                  </button>
                )}
                
                {descriptionExpanded && (
                  <button
                    onClick={() => setDescriptionExpanded(false)}
                    className="mt-2 text-indigo-600 text-sm font-medium md:hidden flex items-center gap-1"
                  >
                    Show less <ChevronUp size={14} />
                  </button>
                )}
              </div>

              {/* Tags */}
              {product.tags.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-sm font-medium text-slate-700 mb-2">Tags:</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar - Mobile Only */}
      {product.stock > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 md:hidden shadow-lg z-20">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Price amount={product.salePrice && product.salePrice < product.price ? product.salePrice : product.price} className="text-xl font-bold text-indigo-600" />
              <p className="text-xs text-slate-500">Total: ₦{((product.salePrice && product.salePrice < product.price ? product.salePrice : product.price) * quantity).toLocaleString('en-NG')}</p>
            </div>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-medium active:scale-95 transition"
            >
              Add to Cart · {quantity}
            </button>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setIsLoggedIn(true);
          toast.success("Welcome! You can now add items to cart.");
        }}
      />
    </>
  );
}