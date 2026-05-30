import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

// Try to import Cloudinary, but don't fail if not available
let cloudinary: any = null;
try {
  cloudinary = require('cloudinary').v2;
} catch (e) {
  console.log('Cloudinary module not available, using local uploads');
}

// Configure Cloudinary if credentials exist
if (cloudinary && process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('✅ Cloudinary configured');
} else {
  console.log('📁 Using local file uploads');
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Generate unique filename
    const ext = path.extname(file.name);
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`;
    
    let imageUrl: string;
    
    // Try Cloudinary first if configured
    if (cloudinary && process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
      try {
        const result = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            {
              folder: 'ecommerce-products',
              resource_type: 'auto',
              transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }],
            },
            (error: any, result: any) => {
              if (error) reject(error);
              else resolve(result);
            }
          ).end(buffer);
        });
        
        imageUrl = (result as any).secure_url;
        console.log('✅ Uploaded to Cloudinary:', imageUrl);
      } catch (cloudinaryError) {
        console.error('Cloudinary upload failed, falling back to local:', cloudinaryError);
        // Fall back to local upload
        imageUrl = await saveLocalFile(buffer, fileName);
      }
    } else {
      // Use local upload
      imageUrl = await saveLocalFile(buffer, fileName);
    }
    
    return NextResponse.json({ url: imageUrl });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}

async function saveLocalFile(buffer: Buffer, fileName: string): Promise<string> {
  // Create uploads directory if it doesn't exist
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  const filePath = path.join(uploadDir, fileName);
  fs.writeFileSync(filePath, buffer);
  console.log('✅ Saved locally:', filePath);
  
  return `/uploads/${fileName}`;
}