"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { 
  TrendingUp, 
  Package, 
  ShoppingBag, 
  AlertTriangle,
  DollarSign,
  Calendar,
  ArrowUp,
  ArrowDown
} from "lucide-react";

interface AnalyticsData {
  totalSales: number;
  totalOrders: number;
  popularProducts: Array<{
    id: string;
    title: string;
    price: number;
    totalSold: number;
  }>;
  lowStockProducts: Array<{
    id: string;
    title: string;
    stock: number;
    price: number;
  }>;
  ordersByStatus: Array<{
    status: string;
    _count: { status: number };
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  async function fetchAnalytics() {
    try {
      const response = await fetch(`/api/analytics?period=${period}`);
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const totalRevenue = analytics?.totalSales || 0;
  const totalOrders = analytics?.totalOrders || 0;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex gap-2">
          {["week", "month", "year"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p as any)}
              className={`px-4 py-2 rounded-lg capitalize ${
                period === p
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatPrice(totalRevenue)}
              </p>
            </div>
            <DollarSign className="w-12 h-12 text-green-500 opacity-50" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{totalOrders}</p>
            </div>
            <ShoppingBag className="w-12 h-12 text-blue-500 opacity-50" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Average Order Value</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatPrice(averageOrderValue)}
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500 opacity-50" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Low Stock Items</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {analytics?.lowStockProducts?.length || 0}
              </p>
            </div>
            <AlertTriangle className="w-12 h-12 text-yellow-500 opacity-50" />
          </div>
        </div>
      </div>

      {/* Orders by Status */}
      {analytics?.ordersByStatus && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Orders by Status</h2>
          <div className="space-y-3">
            {analytics.ordersByStatus.map((status) => (
              <div key={status.status} className="flex justify-between items-center">
                <span className="text-gray-600">{status.status}</span>
                <div className="flex-1 mx-4">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gray-900 rounded-full h-2"
                      style={{
                        width: `${(status._count.status / totalOrders) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="text-gray-900 font-semibold">
                  {status._count.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Popular Products */}
        {analytics?.popularProducts && analytics.popularProducts.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Top Selling Products
            </h2>
            <div className="space-y-4">
              {analytics.popularProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="flex justify-between items-center pb-4 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{product.title}</p>
                      <p className="text-sm text-gray-500">
                        Sold: {product.totalSold} units
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatPrice(product.price * product.totalSold)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatPrice(product.price)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Orders */}
        {analytics?.recentOrders && analytics.recentOrders.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Recent Orders
            </h2>
            <div className="space-y-3">
              {analytics.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatPrice(order.total)}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.status === "DELIVERED" ? "bg-green-100 text-green-800" :
                      order.status === "PENDING" ? "bg-yellow-100 text-yellow-800" :
                      "bg-blue-100 text-blue-800"
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Low Stock Products */}
      {analytics?.lowStockProducts && analytics.lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h2 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Low Stock Alert - Need to Restock
          </h2>
          <div className="space-y-3">
            {analytics.lowStockProducts.map((product) => (
              <div
                key={product.id}
                className="flex justify-between items-center bg-white rounded-lg p-4"
              >
                <div>
                  <p className="font-medium text-gray-900">{product.title}</p>
                  <p className="text-sm text-gray-600">
                    Current stock: {product.stock} units
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                  <a
                    href={`/admin/products/${product.id}/edit`}
                    className="inline-block mt-1 text-sm text-blue-600 hover:text-blue-800"
                  >
                    Update Stock →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}