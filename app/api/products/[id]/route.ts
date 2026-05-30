import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// GET single product (public)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const product = await prisma.product.findUnique({
      where: { id },
    });
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    // Parse JSON strings safely
    let images = [];
    let categories = [];
    let tags = [];
    
    try {
      images = JSON.parse(product.images || '[]');
    } catch (e) {
      images = [];
    }
    
    try {
      categories = JSON.parse(product.categories || '[]');
    } catch (e) {
      categories = [];
    }
    
    try {
      tags = JSON.parse(product.tags || '[]');
    } catch (e) {
      tags = [];
    }
    
    return NextResponse.json({
      id: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      salePrice: product.salePrice,
      stock: product.stock,
      status: product.status,
      images: images,
      categories: categories,
      tags: tags,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    });
  } catch (error) {
    console.error('Get product error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT update product (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { id } = await params;
    const body = await request.json();
    const { title, description, price, salePrice, stock, status, images, categories, tags } = body;
    
    // Ensure images is an array
    const imageArray = Array.isArray(images) ? images : [];
    
    const product = await prisma.product.update({
      where: { id },
      data: {
        title,
        description,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        stock: parseInt(stock),
        status,
        images: JSON.stringify(imageArray),
        categories: JSON.stringify(Array.isArray(categories) ? categories : []),
        tags: JSON.stringify(Array.isArray(tags) ? tags : []),
      },
    });
    
    return NextResponse.json({
      id: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      salePrice: product.salePrice,
      stock: product.stock,
      status: product.status,
      images: imageArray,
      categories: Array.isArray(categories) ? categories : [],
      tags: Array.isArray(tags) ? tags : [],
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// DELETE product (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { id } = await params;
    
    await prisma.product.delete({
      where: { id },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}