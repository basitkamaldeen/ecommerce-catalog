import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
  
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
  
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedAdminPassword,
      name: 'Admin User',
      role: 'admin',
    },
  });
  
  console.log('✅ Admin user created');
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}`);
  
  // Create sample customer
  const customerEmail = 'customer@example.com';
  const customerPassword = 'Customer123!';
  const hashedCustomerPassword = await bcrypt.hash(customerPassword, 10);
  
  await prisma.user.upsert({
    where: { email: customerEmail },
    update: {},
    create: {
      email: customerEmail,
      password: hashedCustomerPassword,
      name: 'John Doe',
      role: 'customer',
    },
  });
  
  console.log('✅ Customer user created');
  console.log(`   Email: ${customerEmail}`);
  console.log(`   Password: ${customerPassword}`);
  
  // Create sample product with Naira price
  const productCount = await prisma.product.count();
  
  if (productCount === 0) {
    await prisma.product.create({
      data: {
        title: 'Sample Product',
        description: 'This is a sample product to help you get started with your store.',
        price: 29999, // ₦29,999
        stock: 50,
        status: 'PUBLISHED',
        images: JSON.stringify([]),
        categories: JSON.stringify(['Sample']),
        tags: JSON.stringify(['new']),
      },
    });
    console.log('✅ Sample product created (₦29,999)');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });