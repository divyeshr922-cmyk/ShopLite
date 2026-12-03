require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Product.deleteMany();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password@123',
      role: 'admin',
    });

    const sales = await User.create({
      name: 'Sales Person',
      email: 'sales@example.com',
      password: 'Password@123',
      role: 'sales',
    });

    await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'Password@123',
      role: 'user',
    });

    const sampleProducts = [
      {
        title: 'Wireless Noise-Cancelling Headphones',
        description: 'Comfortable over-ear headphones with 30-hour battery life and crisp audio.',
        price: 4999,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
        stock: 25,
        seller: sales._id,
      },
      {
        title: 'Minimalist Mechanical Keyboard',
        description: 'Compact 75% wireless mechanical keyboard with tactile switches and white backlight.',
        price: 3499,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',
        stock: 18,
        seller: sales._id,
      },
      {
        title: 'Classic Cotton Crewneck T-Shirt',
        description: '100% combed cotton breathable everyday t-shirt in slate gray.',
        price: 799,
        category: 'Clothing',
        imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
        stock: 50,
        seller: sales._id,
      },
      {
        title: 'Canvas Everyday Backpack',
        description: 'Durable water-resistant 20L backpack with padded 15-inch laptop sleeve.',
        price: 1899,
        category: 'Accessories',
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
        stock: 30,
        seller: admin._id,
      },
      {
        title: 'Ceramic Pour-Over Coffee Dripper',
        description: 'Handcrafted matte ceramic coffee dripper for clean morning brews.',
        price: 1299,
        category: 'Home',
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600',
        stock: 20,
        seller: sales._id,
      },
      {
        title: 'Stainless Steel Insulated Bottle',
        description: 'Double-wall vacuum insulated 750ml bottle keeps drinks cold for 24 hours.',
        price: 899,
        category: 'Accessories',
        imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',
        stock: 40,
        seller: admin._id,
      },
    ];

    await Product.insertMany(sampleProducts);

    console.log('Seeded 3 users and 6 sample products successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
