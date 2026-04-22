import mongoose from 'mongoose';
import User     from './models/User.js';

await mongoose.connect('mongodb://localhost:27017/videogamesdb');

// Delete existing users first
await User.deleteMany();

// Create an admin user
await User.create({
  username: 'admin',
  password: 'admin123',
  role:     'admin',
});

// Create a regular user
await User.create({
  username: 'user1',
  password: 'user123',
  role:     'user',
});

console.log('✅ Users created!');
console.log('   admin / admin123  (can do everything)');
console.log('   user1 / user123   (can read and add, cannot delete)');

await mongoose.disconnect();