import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'customer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    const transformedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      items: order.orderItems.map(item => ({
        quantity: item.quantity,
        price: item.price,
        product: {
          title: item.product.title,
        },
      })),
    }));
    
    return NextResponse.json(transformedOrders);
  } catch (error) {
    console.error('Get my orders error:', error);
    return NextResponse.json([], { status: 500 });
  }
}