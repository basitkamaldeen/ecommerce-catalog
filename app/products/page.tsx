"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, Grid, List } from "lucide-react";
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

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { addItem } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, selectedCategory, products]);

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

  function filterProducts() {
    let filtered = [...products];
    
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(p =>
        p.categories.includes(selectedCategory)
      );
    }
    
    setFilteredProducts(filtered);
  }

  // Get unique categories
  const categories = ["all", ...new Set(products.flatMap(p => p.categories))];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">All Products</h1>
          <p className="text-slate-600 mt-2">Discover our complete collection</p>
        </div>
        
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition ${viewMode === "grid" ? "bg-indigo-100 text-indigo-600" : "text-slate-400 hover:bg-slate-100"}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition ${viewMode === "list" ? "bg-indigo-100 text-indigo-600" : "text-slate-400 hover:bg-slate-100"}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Results count */}
        <div className="mb-6 text-slate-600">
          Found {filteredProducts.length} products
        </div>
        
        {/* Products Grid/List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl">
            <p className="text-slate-500 text-lg">No products found</p>
          </div>
        ) : viewMode === "grid" ? (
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
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl shadow-sm p-4 flex gap-4 hover:shadow-md transition">
                <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                  {product.images?.[0] && (
                    <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-semibold text-slate-900 hover:text-indigo-600 transition">
                      {product.title}
                    </h3>
                  </Link>
                  <p className="text-2xl font-bold text-indigo-600 mt-1">
                    ${product.price}
                  </p>
                  <Button
                    onClick={() => {
                      addItem({
                        id: product.id,
                        title: product.title,
                        price: product.salePrice && product.salePrice < product.price ? product.salePrice : product.price,
                        quantity: 1,
                        image: product.images?.[0],
                      });
                      toast.success(`Added ${product.title} to cart`);
                    }}
                    size="sm"
                    variant="primary"
                    className="mt-2"
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}