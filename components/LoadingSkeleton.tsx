"use client";

import { motion } from "framer-motion";

export function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-white rounded-2xl overflow-hidden shadow-sm"
        >
          <div className="relative animate-pulse">
            <div className="aspect-square bg-gradient-to-br from-slate-200 to-slate-300" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="p-5 space-y-3 animate-pulse">
            <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
            <div className="h-7 bg-slate-200 rounded-lg w-1/2" />
            <div className="flex gap-2">
              <div className="h-4 bg-slate-200 rounded w-16" />
              <div className="h-4 bg-slate-200 rounded w-16" />
            </div>
            <div className="h-10 bg-slate-200 rounded-xl w-full" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}