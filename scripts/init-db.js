const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Read DATABASE_URL from .env.local
let DATABASE_URL = null;

try {
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/DATABASE_URL="?(.+?)"?\n/);
    if (match) {
      DATABASE_URL = match[1].trim();
      console.log('✓ Found DATABASE_URL in .env.local');
    }
  }
} catch (e) {
  console.error('Error reading .env.local:', e.message);
}

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not found in .env.local');
  console.error('Please add: DATABASE_URL="your-postgresql-url"');
  process.exit(1);
}

console.log('Connecting to database...');

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

async function init() {
  console.log('🔄 Creating tables...\n');
  
  try {
    // Test connection
    await pool.query('SELECT NOW()');
    console.log('✓ Database connected\n');

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'admin',
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Users table ready');

    // Create products table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        "salePrice" DECIMAL(10,2),
        stock INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'DRAFT',
        images TEXT,
        categories TEXT,
        tags TEXT,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Products table ready');

    // Create orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(255) PRIMARY KEY,
        "orderNumber" VARCHAR(255) UNIQUE NOT NULL,
        "customerName" VARCHAR(255) NOT NULL,
        "customerEmail" VARCHAR(255) NOT NULL,
        "customerAddress" TEXT NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'PENDING',
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Orders table ready');

    // Create order_items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR(255) PRIMARY KEY,
        "orderId" VARCHAR(255) REFERENCES orders(id) ON DELETE CASCADE,
        "productId" VARCHAR(255) REFERENCES products(id),
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL
      )
    `);
    console.log('✓ Order items table ready');

    // Create admin user
    const adminCheck = await pool.query('SELECT * FROM users WHERE email = $1', ['admin@example.com']);
    
    if (adminCheck.rows.length === 0) {
      const hashedPassword = bcrypt.hashSync('Admin123!', 10);
      await pool.query(
        'INSERT INTO users (id, email, password, name, role) VALUES ($1, $2, $3, $4, $5)',
        ['admin-1', 'admin@example.com', hashedPassword, 'Admin User', 'admin']
      );
      console.log('✓ Admin user created');
    }

    // Create sample product
    const productCheck = await pool.query('SELECT * FROM products LIMIT 1');
    
    if (productCheck.rows.length === 0) {
      await pool.query(
        `INSERT INTO products (id, title, description, price, stock, status, images, categories, tags) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          'sample-1',
          'Sample Product',
          'This is a sample product to demonstrate the store functionality. You can edit or delete this product from the admin panel.',
          29.99,
          50,
          'PUBLISHED',
          JSON.stringify([]),
          JSON.stringify(['Sample']),
          JSON.stringify(['new'])
        ]
      );
      console.log('✓ Sample product created');
    }

    console.log('\n✅ Database initialized successfully!');
    console.log('\n📋 Admin Login:');
    console.log('   URL: http://localhost:3000/admin/login');
    console.log('   Email: admin@example.com');
    console.log('   Password: Admin123!');
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

init();