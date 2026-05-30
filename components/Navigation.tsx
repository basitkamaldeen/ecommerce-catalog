"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, User, LogIn, UserPlus } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { AuthModal } from "./AuthModal";

export function Navigation() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState(false);
  const { getTotalItems } = useCart();
  const itemCount = getTotalItems();
  
  // Don't show navigation on admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const response = await fetch("/api/auth/me");
      const data = await response.json();
      setIsLoggedIn(!!data.user);
      setUserRole(data.user?.role || "");
    } catch (error) {
      setIsLoggedIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setIsLoggedIn(false);
    setShowDropdown(false);
    window.location.href = "/";
  }

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-rose-500 bg-clip-text text-transparent">
              LuxeStore
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/" className="text-slate-700 hover:text-indigo-600 transition">Home</Link>
              <Link href="/products" className="text-slate-700 hover:text-indigo-600 transition">Shop</Link>
              <Link href="/about" className="text-slate-700 hover:text-indigo-600 transition">About</Link>
              <Link href="/contact" className="text-slate-700 hover:text-indigo-600 transition">Contact</Link>
            </div>
            
            {/* Right side icons */}
            <div className="flex items-center gap-2">
              {/* Cart Icon - Visible for everyone */}
              <Link href="/cart" className="relative p-2 rounded-lg hover:bg-slate-100 transition">
                <ShoppingBag className="w-6 h-6 text-slate-700" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                    {itemCount}
                  </span>
                )}
              </Link>
              
              {/* User Menu - Different for logged in vs logged out */}
              {isLoggedIn ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="p-2 rounded-lg hover:bg-slate-100 transition flex items-center gap-2"
                  >
                    <User className="w-5 h-5 text-slate-700" />
                    <span className="text-sm text-slate-700 hidden md:inline">
                      {userRole === "admin" ? "Admin" : "Account"}
                    </span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2">
                        {userRole === "admin" ? (
                          <Link
                            href="/admin/dashboard"
                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                            onClick={() => setShowDropdown(false)}
                          >
                            Admin Dashboard
                          </Link>
                        ) : (
                          <Link
                            href="/account"
                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                            onClick={() => setShowDropdown(false)}
                          >
                            My Orders
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-50 transition"
                        >
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                // Login/Signup Buttons for guests
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                  >
                    <LogIn className="w-4 h-4" />
                    Login
                  </button>
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    Sign Up
                  </button>
                </div>
              )}
              
              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition"
              >
                <Menu className="w-6 h-6 text-slate-700" />
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMenuOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-80 bg-white shadow-2xl z-50 p-6 overflow-y-auto">
            <button onClick={() => setIsMenuOpen(false)} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
            
            <div className="mt-12 space-y-6">
              {/* Navigation Links */}
              <div className="space-y-3">
                <Link href="/" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>Home</Link>
                <Link href="/products" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>Shop</Link>
                <Link href="/about" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>About</Link>
                <Link href="/contact" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>Contact</Link>
              </div>
              
              <div className="border-t pt-4">
                {isLoggedIn ? (
                  <>
                    <Link href="/cart" className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>
                      <ShoppingBag className="w-5 h-5" />
                      Cart ({itemCount})
                    </Link>
                    {userRole === "admin" ? (
                      <Link href="/admin/dashboard" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>
                        Admin Dashboard
                      </Link>
                    ) : (
                      <Link href="/account" className="block text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>
                        My Orders
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left text-red-600 hover:text-red-700 transition py-2"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="space-y-3">
                    <Link href="/cart" className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition py-2" onClick={() => setIsMenuOpen(false)}>
                      <ShoppingBag className="w-5 h-5" />
                      Cart ({itemCount})
                    </Link>
                    <button
                      onClick={() => {
                        setShowAuthModal(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition"
                    >
                      <LogIn className="w-4 h-4" />
                      Login
                    </button>
                    <button
                      onClick={() => {
                        setShowAuthModal(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setIsLoggedIn(true);
          window.location.reload();
        }}
      />
    </>
  );
}