import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const [totalProducts, totalOrders, lowStock, allOrders] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.product.count({ where: { stock: { lt: 10 } } }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    
    // Calculate total sales
    const completedOrders = await prisma.order.findMany({
      where: { status: { in: ['DELIVERED', 'PAID', 'SHIPPED'] } },
    });
    const totalSales = completedOrders.reduce((sum, order) => sum + order.total, 0);
    
    const recentOrders = allOrders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    }));
    
    return NextResponse.json({
      totalProducts,
      totalOrders,
      lowStock,
      totalSales,
      recentOrders,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}