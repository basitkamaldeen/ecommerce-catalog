import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
    
    const parsedProducts = products.map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      categories: JSON.parse(p.categories || '[]'),
      tags: JSON.parse(p.tags || '[]'),
    }));
    
    return NextResponse.json(parsedProducts);
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { title, description, price, salePrice, stock, status, images, categories, tags } = body;
    
    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        stock: parseInt(stock),
        status,
        images: JSON.stringify(images || []),
        categories: JSON.stringify(categories || []),
        tags: JSON.stringify(tags || []),
      },
    });
    
    return NextResponse.json({
      ...product,
      images: JSON.parse(product.images),
      categories: JSON.parse(product.categories),
      tags: JSON.parse(product.tags),
    });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}