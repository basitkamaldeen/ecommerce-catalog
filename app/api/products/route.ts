import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// GET all products
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    const where = status === 'published' 
      ? { status: 'PUBLISHED' }
      : {};
    
    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    
    // Parse JSON strings back to arrays safely
    const parsedProducts = products.map(product => {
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
      
      return {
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
      };
    });
    
    return NextResponse.json(parsedProducts);
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json([], { status: 500 });
  }
}

// POST create product (admin only)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { title, description, price, salePrice, stock, status, images, categories, tags } = body;
    
    // Validate required fields
    if (!title || !description || !price || stock === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, price, stock' },
        { status: 400 }
      );
    }
    
    // Ensure images is an array
    const imageArray = Array.isArray(images) ? images : [];
    
    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        stock: parseInt(stock),
        status: status || 'DRAFT',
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
    console.error('Create product error:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}