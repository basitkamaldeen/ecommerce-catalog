"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ArrowRight, Sparkles, Shield, Truck, RefreshCw } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import toast from "react-hot-toast";
import { ProductCard } from "@/components/ProductCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Button } from "@/components/Button";

interface Product {
  id: string;
  title: string;
  price: number;
  salePrice: number | null;
  stock: number;
  images: string[];
  categories: string[];
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const response = await fetch("/api/products?status=published");
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-rose-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-rose-500 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20 animate-pulse animation-delay-1000" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium">Limited Time Offer</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold">
              Discover Luxury,
              <span className="bg-gradient-to-r from-indigo-600 to-rose-500 bg-clip-text text-transparent block mt-2">Shop with Confidence</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-200 leading-relaxed">
              Explore our curated collection of premium products. Free shipping on orders over ₦50,000.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/register">
                <Button size="lg" variant="primary" className="shadow-xl">
                  Join Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  View Collections
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Bar */}
      <section className="bg-white border-b border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Truck, title: "Free Shipping", desc: "On orders over ₦50,000" },
              { icon: Shield, title: "Secure Payment", desc: "100% protected" },
              { icon: RefreshCw, title: "Easy Returns", desc: "30-day guarantee" },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition">
                <feature.icon className="w-10 h-10 text-indigo-600" />
                <div>
                  <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-sm text-slate-600">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Products Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Featured Products</h2>
              <p className="text-slate-600 mt-2">Hand-picked just for you</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-64"
              />
            </div>
          </div>
          
          {loading ? (
            <LoadingSkeleton />
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  title={product.title}
                  price={product.price}
                  salePrice={product.salePrice}
                  image={product.images?.[0] || ""}
                  stock={product.stock}
                  onAddToCart={() => {
                    if (product.stock > 0) {
                      addItem({
                        id: product.id,
                        title: product.title,
                        price: product.salePrice && product.salePrice < product.price ? product.salePrice : product.price,
                        quantity: 1,
                        image: product.images?.[0],
                      });
                      toast.success(`Added ${product.title} to cart`);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Newsletter */}
      <section className="bg-gradient-to-r from-indigo-600 to-indigo-800 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl font-bold text-white">Stay in the Loop</h2>
          <p className="text-indigo-100">Get exclusive offers and new arrivals straight to your inbox</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <input
              type="email"
              placeholder="Enter your email"
              className="px-6 py-3 rounded-xl focus:ring-2 focus:ring-white focus:border-transparent w-full sm:w-96 text-slate-900"
            />
            <Button variant="secondary" size="lg" className="bg-white text-indigo-600 hover:bg-slate-100">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}