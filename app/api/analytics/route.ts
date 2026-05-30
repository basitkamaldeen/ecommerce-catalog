import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'month';
    
    // Get date range based on period
    const now = new Date();
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }
    
    // Get completed orders for sales calculation
    const completedOrders = await prisma.order.findMany({
      where: {
        status: { in: ['DELIVERED', 'PAID', 'SHIPPED'] },
        createdAt: { gte: startDate },
      },
    });
    
    const totalSales = completedOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = completedOrders.length;
    
    // Most popular products
    const orderItems = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });
    
    const popularProducts = await Promise.all(
      orderItems.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { id: true, title: true, price: true },
        });
        return {
          ...product,
          totalSold: item._sum.quantity || 0,
        };
      })
    );
    
    // Low stock products
    const lowStockProducts = await prisma.product.findMany({
      where: {
        stock: { lte: 10 },
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        title: true,
        stock: true,
        price: true,
      },
      orderBy: { stock: 'asc' },
    });
    
    // Orders by status
    const ordersByStatus = await prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });
    
    // Recent orders
    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        status: true,
        createdAt: true,
      },
    });
    
    return NextResponse.json({
      totalSales,
      totalOrders,
      popularProducts,
      lowStockProducts,
      ordersByStatus: ordersByStatus.map(s => ({ status: s.status, _count: { status: s._count.status } })),
      recentOrders,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}