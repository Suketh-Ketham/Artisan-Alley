import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Product from './src/models/Product.js';
import Review from './src/models/Review.js';
import Order from './src/models/Order.js';
import Inquiry from './src/models/Inquiry.js';

dotenv.config();

const artisans = [
  {
    name: 'Chitra Venkat',
    email: 'clara@artisan-alley.com',
    password: 'password123',
    role: 'artisan',
    bio: 'Dedicated ceramicist molding warm local clay into modern functional objects. Each piece is hand-thrown and kiln-fired in my heritage Puducherry studio, capturing natural textures.',
    location: 'Puducherry, India',
    specialty: 'Pottery & Ceramics',
    coverImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=1000'
  },
  {
    name: 'Harish Thakur',
    email: 'hiroshi@artisan-alley.com',
    password: 'password123',
    role: 'artisan',
    bio: 'Third-generation woodcarver and joiner. Practicing traditional wood carving, creating timeless items out of Indian Rosewood and Mango wood without nails.',
    location: 'Saharanpur, Uttar Pradesh, India',
    specialty: 'Woodwork & Carving',
    coverImage: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=1000'
  },
  {
    name: 'Ekta Rao',
    email: 'elena@artisan-alley.com',
    password: 'password123',
    role: 'artisan',
    bio: 'Fiber artist weaving natural organic fibers on a traditional floor loom. Passionate about plant-based dyes, local organic wool, and preserving centuries-old textile patterns.',
    location: 'Bhuj, Gujarat, India',
    specialty: 'Handwoven Textiles',
    coverImage: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=1000'
  }
];

const customers = [
  {
    name: 'Siddharth Mehta',
    email: 'sid@gmail.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Sneha Joshi',
    email: 'sneha@gmail.com',
    password: 'password123',
    role: 'customer'
  }
];

const productsData = [
  {
    title: 'Speckled Stoneware Clay Vase',
    description: 'A hand-thrown cylindrical vase crafted from rustic speckled stoneware. Features a raw sand-textured exterior base fading into a beautiful matte ivory glaze. Perfect for dried botanicals or fresh garden clippings.',
    price: 1499.00,
    category: 'Pottery & Ceramics',
    images: [
      'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 5,
    materials: ['Puducherry Clay', 'Matte Ivory Glaze'],
    dimensions: '4.5" W x 8.0" H',
    customizable: true,
    artisanEmail: 'clara@artisan-alley.com'
  },
  {
    title: 'Earth-Toned Coffee Dripper Set',
    description: 'Elevate your morning coffee ritual with this stoneware pour-over dripper and matching nesting server. Hand-thrown, with concentric ridges mimicking stone circles. Coated in a warm slip glaze of charcoal and rust.',
    price: 1899.00,
    category: 'Pottery & Ceramics',
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 3,
    materials: ['Iron-Rich Stoneware Clay', 'Ash Glaze', 'Teakwood Server Base'],
    dimensions: 'Dripper: 4" H, Server: 5" H (holds 500ml)',
    customizable: false,
    artisanEmail: 'clara@artisan-alley.com'
  },
  {
    title: 'Hand-Carved Teakwood Salad Bowl',
    description: 'A stunning decorative and functional centerpiece. Hand-carved from salvaged Indian Teakwood trunks. Smoothly sanded on the interior with detailed, faceted hand-chiseled texturing on the exterior. Finished with organic food-safe linseed oil.',
    price: 2499.00,
    category: 'Woodwork & Carving',
    images: [
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 2,
    materials: ['Salvaged Indian Teakwood', 'Linseed Oil'],
    dimensions: '11.5" Diameter x 4.0" H',
    customizable: true,
    artisanEmail: 'hiroshi@artisan-alley.com'
  },
  {
    title: 'Traditional Deodar Wood Desk Tray',
    description: 'Designed using Indian interlocking joinery techniques without any metal fasteners. Made from Himalayan Deodar Cedar, emitting a calming wood scent. Sleek geometric frame for keys, pens, or small trinkets.',
    price: 1249.00,
    category: 'Woodwork & Carving',
    images: [
      'https://images.unsplash.com/photo-1596073419667-9d77d59f033f?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 8,
    materials: ['Premium Himalayan Deodar Wood'],
    dimensions: '9.0" L x 5.0" W x 1.2" H',
    customizable: false,
    artisanEmail: 'hiroshi@artisan-alley.com'
  },
  {
    title: 'Indigo Dyed Hand-Woven Bhuj Runner',
    description: 'A breathtaking table runner woven on standard floor looms. Crafted from organic hand-spun Himalayan sheep wool. Colored exclusively with wild-harvested Kutch indigo. Incorporates ancient regional repeating diamond safety patterns.',
    price: 3499.00,
    category: 'Handwoven Textiles',
    images: [
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1606744824163-985d376605aa?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 4,
    materials: ['Organic Himalayan Wool', 'Organic Indigo Plant Dye'],
    dimensions: '72.0" L x 14.0" W',
    customizable: true,
    artisanEmail: 'elena@artisan-alley.com'
  },
  {
    title: 'Heavyweight Kutch Cotton Pillow Cover',
    description: 'Woven from thick organic hand-spun cotton fibers. Features thick chunky textures and beautiful, hand-tied fringe tassels. Earthy oat color that matches any living room.',
    price: 999.00,
    category: 'Handwoven Textiles',
    images: [
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 12,
    materials: ['Pure Organic Cotton', 'Cotton Tassels'],
    dimensions: '18.0" x 18.0"',
    customizable: false,
    artisanEmail: 'elena@artisan-alley.com'
  },
  {
    title: 'Silver Ginkgo Leaf Filigree Ring',
    description: 'An elegant, fluid statement piece. Made of Sterling Silver filigree wires, curved carefully to portray a ginkgo leaf. Hand-soldered and lightly oxidized to enhance the exquisite structural depth.',
    price: 2199.00,
    category: 'Fine Jewelry',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 4,
    materials: ['Sterling Silver 925'],
    dimensions: 'Adjustable Size (Indian Ring Size 12-14)',
    customizable: true,
    artisanEmail: 'elena@artisan-alley.com'
  },
  {
    title: 'Vegetable Tanned Leather Journal Shield',
    description: 'A beautiful distressed cover for standard A5 notebooks. Hand-stitched with waxed Indian cotton thread. Features thick, full-grain vegetable-tanned leather that acquires a rich dark amber patina over time.',
    price: 1599.00,
    category: 'Leathercraft',
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600'
    ],
    stock: 10,
    materials: ['Vegetable Tanned Leather', 'Waxed Indian Cotton Thread'],
    dimensions: '6.2" W x 8.8" H',
    customizable: true,
    artisanEmail: 'clara@artisan-alley.com'
  }
];

const seedDatabase = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/artisan-alley';
    console.log(`[Seed] Connecting to database at: ${mongoURI}`);
    await mongoose.connect(mongoURI);
    
    // Clear Collections
    console.log('[Seed] Wiping old collections...');
    await User.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Order.deleteMany({});
    await Inquiry.deleteMany({});
    
    console.log('[Seed] Inserting users...');
    
    // Save Users
    const insertedArtisans = [];
    for (const art of artisans) {
      const savedUser = await User.create(art);
      insertedArtisans.push(savedUser);
      console.log(`  Created Artisan: ${savedUser.name} (${savedUser.email})`);
    }

    const insertedCustomers = [];
    for (const cust of customers) {
      const savedUser = await User.create(cust);
      insertedCustomers.push(savedUser);
      console.log(`  Created Customer: ${savedUser.name} (${savedUser.email})`);
    }

    console.log('[Seed] Seeding product catalog...');
    
    // Save Products
    const clara = insertedArtisans.find(a => a.email === 'clara@artisan-alley.com');
    const hiroshi = insertedArtisans.find(a => a.email === 'hiroshi@artisan-alley.com');
    const elena = insertedArtisans.find(a => a.email === 'elena@artisan-alley.com');
    const sid = insertedCustomers.find(c => c.email === 'sid@gmail.com');
    const sneha = insertedCustomers.find(c => c.email === 'sneha@gmail.com');

    const createdProducts = [];
    for (const prod of productsData) {
      let artisanId;
      if (prod.artisanEmail === 'clara@artisan-alley.com') {
        artisanId = clara._id;
      } else if (prod.artisanEmail === 'hiroshi@artisan-alley.com') {
        artisanId = hiroshi._id;
      } else {
        artisanId = elena._id;
      }
      
      const newProd = await Product.create({
        ...prod,
        artisan: artisanId
      });
      createdProducts.push(newProd);
      console.log(`  Created Product: ${newProd.title}`);
    }

    console.log('[Seed] Seeding sample product reviews...');
    
    // Seed some reviews
    const reviewData = [
      {
        product: createdProducts[0]._id, // Speckled Vase
        user: sid._id,
        rating: 5,
        comment: 'Absolutely stunning! The texture of the raw clay base is beautiful and contrasting, and the glazing is flawless. Well worth the price!'
      },
      {
        product: createdProducts[0]._id, // Speckled Vase
        user: sneha._id,
        rating: 4,
        comment: 'Lovely hand-crafted shape. Glaze has very slight variance which adds to its authenticity. It looks wonderful on my solid wood credenza.'
      },
      {
        product: createdProducts[2]._id, // Teakwood Salad bowl
        user: sneha._id,
        rating: 5,
        comment: 'Stunning woodwork. The scent of Deodar and Teakwood is beautiful, and the faceted chisel marks on the outside feel amazing to touch. A true work of art!'
      },
      {
        product: createdProducts[4]._id, // Indigo Runner
        user: sid._id,
        rating: 5,
        comment: 'This runner is stunningly beautiful. Thick Himalayan wool, authentic indigo deep blue, and beautiful heavy weave. Will cherish it for years.'
      }
    ];

    for (const rev of reviewData) {
      await Review.create(rev);
      console.log(`  Added Review to product ID ${rev.product}`);
    }

    console.log('[Seed] Seed script successfully populated all databases!');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Seeding database failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
