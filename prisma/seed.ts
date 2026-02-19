import "dotenv/config";
import { PrismaClient, PropertyType } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// ━━━ Unsplash image URLs (royalty-free) ━━━
const PROPERTY_IMAGES: Record<string, string[]> = {
  house: [
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80",
  ],
  apartment: [
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80",
  ],
  cabin: [
    "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800&q=80",
    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
    "https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800&q=80",
    "https://images.unsplash.com/photo-1618767689160-da3fb810aad7?w=800&q=80",
  ],
  villa: [
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
  ],
  loft: [
    "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80",
    "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800&q=80",
    "https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800&q=80",
    "https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?w=800&q=80",
  ],
  studio: [
    "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
    "https://images.unsplash.com/photo-1630699144867-37acec97df5a?w=800&q=80",
    "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80",
  ],
  penthouse: [
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
    "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80",
    "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80",
  ],
  cottage: [
    "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=80",
    "https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800&q=80",
    "https://images.unsplash.com/photo-1505916349660-8d91a9c0db44?w=800&q=80",
    "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=800&q=80",
  ],
  townhouse: [
    "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&q=80",
    "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80",
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80",
    "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=800&q=80",
  ],
};

const USER_IMAGES = [
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
];

// ━━━ Seed Data ━━━
const PROPERTIES_DATA = [
  {
    title: "Stunning Beachfront Villa with Infinity Pool",
    description:
      "Wake up to panoramic ocean views in this luxurious beachfront villa. Features an infinity pool overlooking the Pacific, a gourmet kitchen, private beach access, and a spacious outdoor terrace perfect for sunset dinners. The master suite boasts floor-to-ceiling windows and a rainfall shower.\n\nThe villa is designed with modern tropical architecture, blending indoor and outdoor living seamlessly. Each room is thoughtfully furnished with high-end amenities.",
    type: "VILLA" as PropertyType,
    price: 45000, // $450/night
    cleaningFee: 15000,
    country: "Mexico",
    state: "Quintana Roo",
    city: "Tulum",
    address: "Carretera Tulum-Boca Paila Km 7.5",
    latitude: 20.2,
    longitude: -87.465,
    guests: 8,
    bedrooms: 4,
    beds: 5,
    bathrooms: 4,
    amenities: ["wifi", "pool", "kitchen", "ac", "parking", "bbq", "balcony"],
    imageType: "villa",
  },
  {
    title: "Cozy Mountain Cabin with Hot Tub",
    description:
      "Escape to this charming A-frame cabin nestled in the heart of the mountains. Relax in the private hot tub under the stars, warm up by the wood-burning fireplace, or explore miles of hiking trails right from your doorstep.\n\nThe cabin features rustic wood interiors with modern comforts, a fully equipped kitchen, and a lofted bedroom with stunning mountain views through huge picture windows.",
    type: "CABIN" as PropertyType,
    price: 18500, // $185/night
    cleaningFee: 7500,
    country: "United States",
    state: "Colorado",
    city: "Aspen",
    address: "1250 Mountain View Road",
    latitude: 39.1911,
    longitude: -106.8175,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    amenities: [
      "wifi",
      "hot-tub",
      "fireplace",
      "kitchen",
      "heating",
      "parking",
      "pet-friendly",
    ],
    imageType: "cabin",
  },
  {
    title: "Modern Loft in Downtown Manhattan",
    description:
      "This sleek industrial loft in the heart of SoHo offers the quintessential New York experience. Exposed brick walls, 16-foot ceilings, and massive factory windows flooding the space with natural light.\n\nSteps from world-class restaurants, galleries, and shopping. The open-plan living area features designer furniture and a chef's kitchen with premium appliances.",
    type: "LOFT" as PropertyType,
    price: 32000, // $320/night
    cleaningFee: 10000,
    country: "United States",
    state: "New York",
    city: "New York",
    address: "127 Mercer Street",
    latitude: 40.7245,
    longitude: -73.9997,
    guests: 3,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: [
      "wifi",
      "kitchen",
      "ac",
      "tv",
      "washer",
      "dryer",
      "elevator",
      "workspace",
    ],
    imageType: "loft",
  },
  {
    title: "Charming Cottage in the English Countryside",
    description:
      "A picture-perfect stone cottage surrounded by rolling green hills and wildflower meadows. This 300-year-old cottage has been lovingly restored with modern amenities while preserving its original character.\n\nFeatures include a garden with a dining area, a cozy fireplace, beamed ceilings, and a farmhouse kitchen. Ideal for exploring the Cotswolds region.",
    type: "COTTAGE" as PropertyType,
    price: 15000, // $150/night
    cleaningFee: 6000,
    country: "United Kingdom",
    state: "Gloucestershire",
    city: "Cotswolds",
    address: "14 Sheep Street, Burford",
    latitude: 51.8083,
    longitude: -1.634,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    amenities: [
      "wifi",
      "fireplace",
      "kitchen",
      "heating",
      "garden",
      "parking",
      "pet-friendly",
    ],
    imageType: "cottage",
  },
  {
    title: "Luxury Penthouse with Panoramic City Views",
    description:
      "Experience breathtaking 360-degree views from this stunning penthouse in the sky. Floor-to-ceiling windows wrap around the entire unit, showcasing the glittering Miami skyline.\n\nThe penthouse features a private rooftop terrace with a jacuzzi, a state-of-the-art home theater, a wine room, and designer interiors throughout. Building amenities include concierge, pool, gym, and spa.",
    type: "PENTHOUSE" as PropertyType,
    price: 75000, // $750/night
    cleaningFee: 20000,
    country: "United States",
    state: "Florida",
    city: "Miami",
    address: "1000 Biscayne Blvd, PH",
    latitude: 25.7834,
    longitude: -80.1868,
    guests: 6,
    bedrooms: 3,
    beds: 3,
    bathrooms: 3,
    amenities: [
      "wifi",
      "pool",
      "hot-tub",
      "ac",
      "gym",
      "elevator",
      "tv",
      "kitchen",
      "balcony",
    ],
    imageType: "penthouse",
  },
  {
    title: "Artistic Studio in Montmartre",
    description:
      "Live like a Parisian artist in this beautifully designed studio apartment in the heart of Montmartre. Large windows look out onto the iconic rooftops of Paris, with the Sacré-Cœur just a 5-minute walk away.\n\nThe studio features original artwork, a compact but fully equipped kitchen, a luxurious queen bed, and a vintage clawfoot bathtub. Perfect for couples seeking romance.",
    type: "STUDIO" as PropertyType,
    price: 12000, // $120/night
    cleaningFee: 4000,
    country: "France",
    state: "Île-de-France",
    city: "Paris",
    address: "42 Rue Lepic, 75018",
    latitude: 48.8845,
    longitude: 2.3326,
    guests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["wifi", "kitchen", "heating", "washer", "tv", "workspace"],
    imageType: "studio",
  },
  {
    title: "Modern House with Garden in Tokyo",
    description:
      "A meticulously designed modern Japanese house that blends minimalist aesthetics with warm wooden interiors. Features a beautiful zen garden, a traditional hinoki wood bath, and a fully modern kitchen.\n\nLocated in the quiet residential neighborhood of Yanaka, yet just minutes from the vibrant Ueno district. Experience authentic Japanese living with all modern comforts.",
    type: "HOUSE" as PropertyType,
    price: 22000, // $220/night
    cleaningFee: 8000,
    country: "Japan",
    state: "Tokyo",
    city: "Tokyo",
    address: "3-15-7 Yanaka, Taito-ku",
    latitude: 35.7247,
    longitude: 139.7689,
    guests: 5,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    amenities: [
      "wifi",
      "kitchen",
      "ac",
      "heating",
      "washer",
      "dryer",
      "garden",
    ],
    imageType: "house",
  },
  {
    title: "Elegant Apartment on Las Ramblas",
    description:
      "A beautifully renovated apartment right on Barcelona's most famous boulevard. High ceilings with ornate moldings, a balcony overlooking Las Ramblas, and interiors that blend classic Catalan architecture with contemporary design.\n\nWalk to La Boqueria Market, the Gothic Quarter, and Gaudí's masterpieces. The apartment features two spacious bedrooms, a modern bathroom, and a fully equipped kitchen.",
    type: "APARTMENT" as PropertyType,
    price: 17500, // $175/night
    cleaningFee: 6500,
    country: "Spain",
    state: "Catalonia",
    city: "Barcelona",
    address: "La Rambla 78, 3º 1ª",
    latitude: 41.381,
    longitude: 2.1734,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    amenities: ["wifi", "kitchen", "ac", "washer", "tv", "elevator", "balcony"],
    imageType: "apartment",
  },
  {
    title: "Historic Townhouse in Georgetown",
    description:
      "A beautifully preserved Federal-style townhouse in one of Washington D.C.'s most desirable neighborhoods. Original hardwood floors, crown moldings, and multiple fireplaces create a warm and inviting atmosphere.\n\nThe house spans three levels with a private garden patio, a gourmet kitchen, and elegant living spaces. Walk to Georgetown's shops, restaurants, and the C&O Canal towpath.",
    type: "TOWNHOUSE" as PropertyType,
    price: 28000, // $280/night
    cleaningFee: 10000,
    country: "United States",
    state: "Washington D.C.",
    city: "Washington",
    address: "3210 N Street NW",
    latitude: 38.907,
    longitude: -77.0614,
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 3,
    amenities: [
      "wifi",
      "fireplace",
      "kitchen",
      "ac",
      "heating",
      "washer",
      "dryer",
      "garden",
      "parking",
    ],
    imageType: "townhouse",
  },
  {
    title: "Tropical Villa with Private Beach in Bali",
    description:
      "An exquisite Balinese villa set in lush tropical gardens with direct access to a secluded beach. The open-air living pavilion overlooks an infinity-edge pool surrounded by frangipani trees.\n\nTwo spacious bedroom suites with outdoor showers, a traditional Balinese kitchen, and a yoga deck make this the ultimate retreat. Complimentary breakfast and daily housekeeping included.",
    type: "VILLA" as PropertyType,
    price: 35000, // $350/night
    cleaningFee: 12000,
    country: "Indonesia",
    state: "Bali",
    city: "Ubud",
    address: "Jalan Raya Keliki, Gianyar",
    latitude: -8.4555,
    longitude: 115.37,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: [
      "wifi",
      "pool",
      "kitchen",
      "ac",
      "garden",
      "balcony",
      "parking",
    ],
    imageType: "villa",
  },
  {
    title: "Stylish Apartment in Copacabana",
    description:
      "A modern apartment just one block from the famous Copacabana Beach. Floor-to-ceiling windows offer stunning ocean views, and the rooftop pool provides the perfect spot for sundowners.\n\nThe apartment features sleek contemporary design, a full kitchen, comfortable living area, and a king-sized bed. Building amenities include gym, sauna, and 24-hour doorman.",
    type: "APARTMENT" as PropertyType,
    price: 9500, // $95/night
    cleaningFee: 4000,
    country: "Brazil",
    state: "Rio de Janeiro",
    city: "Rio de Janeiro",
    address: "Av. Atlântica 1702, Apt 801",
    latitude: -22.9711,
    longitude: -43.1822,
    guests: 3,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["wifi", "pool", "ac", "gym", "elevator", "tv", "kitchen"],
    imageType: "apartment",
  },
  {
    title: "Lakeside Cabin in Patagonia",
    description:
      "A rustic-luxe cabin on the shores of a crystal-clear lake surrounded by ancient forests and snow-capped peaks. The perfect base for hiking, fly fishing, and exploring Patagonia's wilderness.\n\nFeatures a wrap-around deck with lake views, a wood-burning stove, a modern kitchen, and warm interiors crafted from local woods. Stargazing from the hot tub is unforgettable.",
    type: "CABIN" as PropertyType,
    price: 21000, // $210/night
    cleaningFee: 8000,
    country: "Argentina",
    state: "Río Negro",
    city: "San Carlos de Bariloche",
    address: "Circuito Chico Km 18",
    latitude: -41.1167,
    longitude: -71.3103,
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    amenities: [
      "wifi",
      "hot-tub",
      "fireplace",
      "kitchen",
      "heating",
      "parking",
      "bbq",
      "pet-friendly",
    ],
    imageType: "cabin",
  },
  {
    title: "Bright House in Melbourne's Heart",
    description:
      "A spacious and light-filled Victorian terrace house in Melbourne's trendy Fitzroy neighborhood. Original period features meet modern Australian design with an open-plan living area flowing into a sun-drenched courtyard.\n\nSurrounded by Melbourne's best cafés, street art, live music venues, and vintage shops. The house features three bedrooms, two bathrooms, and a chef's kitchen.",
    type: "HOUSE" as PropertyType,
    price: 19500, // $195/night
    cleaningFee: 7500,
    country: "Australia",
    state: "Victoria",
    city: "Melbourne",
    address: "87 Brunswick Street, Fitzroy",
    latitude: -37.7978,
    longitude: 144.978,
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    amenities: [
      "wifi",
      "kitchen",
      "ac",
      "washer",
      "dryer",
      "garden",
      "parking",
      "bbq",
      "pet-friendly",
    ],
    imageType: "house",
  },
  {
    title: "Luxury Loft in Medellín",
    description:
      "A stunning industrial loft in El Poblado, Medellín's most vibrant neighborhood. Double-height ceilings, exposed concrete, and designer furniture create a sophisticated urban retreat.\n\nThe loft features a gourmet kitchen, rain shower, smart home technology, and a private balcony with mountain views. Walk to Parque Lleras restaurants and nightlife.",
    type: "LOFT" as PropertyType,
    price: 8500, // $85/night
    cleaningFee: 3500,
    country: "Colombia",
    state: "Antioquia",
    city: "Medellín",
    address: "Cra 35 #8A-25, El Poblado",
    latitude: 6.2086,
    longitude: -75.5695,
    guests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: [
      "wifi",
      "kitchen",
      "ac",
      "tv",
      "workspace",
      "gym",
      "balcony",
      "elevator",
    ],
    imageType: "loft",
  },
  {
    title: "Penthouse Suite in Dubai Marina",
    description:
      "An ultra-luxurious penthouse in the heart of Dubai Marina with breathtaking views of the Palm Jumeirah and the Arabian Gulf. This designer residence features imported Italian marble, custom lighting, and a private pool on the terrace.\n\nBuilding amenities include valet parking, private beach, world-class gym and spa, and concierge service. Minutes from The Walk, JBR Beach, and Dubai's top attractions.",
    type: "PENTHOUSE" as PropertyType,
    price: 120000, // $1200/night
    cleaningFee: 30000,
    country: "United Arab Emirates",
    state: "Dubai",
    city: "Dubai",
    address: "Dubai Marina Walk, Tower B, PH1",
    latitude: 25.0786,
    longitude: 55.1383,
    guests: 8,
    bedrooms: 4,
    beds: 5,
    bathrooms: 4,
    amenities: [
      "wifi",
      "pool",
      "hot-tub",
      "ac",
      "gym",
      "elevator",
      "tv",
      "kitchen",
      "parking",
      "balcony",
    ],
    imageType: "penthouse",
  },
  {
    title: "Cozy Studio in the Latin Quarter",
    description:
      "A charming and newly renovated studio in one of Paris's oldest and most vibrant neighborhoods. High ceilings, French windows, and a view of the Seine create an unforgettable Parisian ambiance.\n\nLocated steps from Notre-Dame, Shakespeare and Company bookshop, and countless bistros. The studio includes a kitchenette, comfortable double bed, and a modern bathroom with rainfall shower.",
    type: "STUDIO" as PropertyType,
    price: 11000, // $110/night
    cleaningFee: 3500,
    country: "France",
    state: "Île-de-France",
    city: "Paris",
    address: "5 Rue de la Huchette, 75005",
    latitude: 48.8522,
    longitude: 2.3466,
    guests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["wifi", "kitchen", "heating", "washer", "tv"],
    imageType: "studio",
  },
];

const REVIEW_COMMENTS = [
  "Absolutely stunning property! Everything was exactly as described. The host was incredibly responsive and made us feel welcome from the moment we arrived. Can't wait to come back!",
  "Perfect location and beautifully decorated. We loved every minute of our stay. The kitchen was fully stocked and the beds were super comfortable.",
  "What an amazing experience! The views were breathtaking and the amenities were top-notch. Highly recommend for couples or families.",
  "Great place, very clean and well-maintained. The neighborhood is fantastic with plenty of restaurants nearby. Would definitely stay again.",
  "One of the best stays we've had. The attention to detail is remarkable — from the welcome basket to the locally sourced toiletries. A true gem!",
  "Wonderful host and a fantastic property. The photos don't do it justice — it's even more beautiful in person. The check-in process was seamless.",
  "Incredible value for money. Spacious, modern, and in a prime location. The rooftop view at sunset was the highlight of our trip.",
  "A magical place to unwind. So peaceful and private, yet close to everything we wanted to see. The pool area was our favorite spot.",
  "Really enjoyed our stay here. Clean, comfortable, and great communication from the host. The local tips they provided were really helpful.",
  "Beautiful property with all the comforts of home. The kids loved the garden and we loved the quiet evenings on the terrace. Perfect family getaway.",
];

const USER_NAMES = [
  "Maria García",
  "James Wilson",
  "Akiko Tanaka",
  "Pierre Dubois",
  "Sofia Müller",
];

async function main() {
  console.log("🌱 Starting seed...\n");

  // Clean existing data
  console.log("🧹 Cleaning existing data...");
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  // Don't delete all users — keep existing OAuth users
  // Only delete seed users
  await prisma.user.deleteMany({
    where: {
      email: { in: USER_NAMES.map((_, i) => `user${i + 1}@staybnb.demo`) },
    },
  });
  await prisma.user.deleteMany({
    where: { email: "demo@staybnb.com" },
  });

  // ━━━ Create Demo User (you can log in with this) ━━━
  console.log("👤 Creating demo user...");
  const hashedPassword = await bcrypt.hash("demo1234", 12);
  const demoUser = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@staybnb.com",
      hashedPassword,
      image: USER_IMAGES[0],
    },
  });
  console.log(`   ✅ Demo user: demo@staybnb.com / demo1234\n`);

  // ━━━ Create Host Users ━━━
  console.log("👥 Creating host users...");
  const hosts = [];
  for (let i = 0; i < USER_NAMES.length; i++) {
    const host = await prisma.user.create({
      data: {
        name: USER_NAMES[i],
        email: `user${i + 1}@staybnb.demo`,
        hashedPassword: await bcrypt.hash("password123", 12),
        image: USER_IMAGES[i],
      },
    });
    hosts.push(host);
    console.log(`   ✅ ${USER_NAMES[i]}`);
  }
  console.log("");

  // ━━━ Create Properties ━━━
  console.log("🏠 Creating properties...");
  const properties = [];
  for (let i = 0; i < PROPERTIES_DATA.length; i++) {
    const data = PROPERTIES_DATA[i];
    const host = hosts[i % hosts.length]; // Round-robin assign hosts
    const images = PROPERTY_IMAGES[data.imageType] || PROPERTY_IMAGES.house;

    const property = await prisma.property.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        price: data.price,
        cleaningFee: data.cleaningFee,
        country: data.country,
        state: data.state,
        city: data.city,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        guests: data.guests,
        bedrooms: data.bedrooms,
        beds: data.beds,
        bathrooms: data.bathrooms,
        amenities: data.amenities,
        isPublished: true,
        hostId: host.id,
        images: {
          create: images.map((url, idx) => ({
            url,
            key: `seed-${i}-${idx}`,
            altText: `${data.title} - Photo ${idx + 1}`,
            order: idx,
          })),
        },
      },
    });

    properties.push(property);
    console.log(
      `   ✅ ${data.title.slice(0, 50)}... (${data.city}, ${data.country})`,
    );
  }
  console.log("");

  // ━━━ Create Reviews ━━━
  console.log("⭐ Creating reviews...");
  let reviewCount = 0;
  const allReviewers = [demoUser, ...hosts];

  for (const property of properties) {
    // Each property gets 2-4 reviews from random users (not the host)
    const numReviews = 2 + Math.floor(Math.random() * 3);
    const eligibleReviewers = allReviewers.filter(
      (u) => u.id !== property.hostId,
    );

    for (let r = 0; r < Math.min(numReviews, eligibleReviewers.length); r++) {
      const reviewer = eligibleReviewers[r];
      const rating = 4 + Math.floor(Math.random() * 2); // 4 or 5 stars
      const comment =
        REVIEW_COMMENTS[(reviewCount + r) % REVIEW_COMMENTS.length];

      try {
        await prisma.review.create({
          data: {
            rating,
            comment,
            userId: reviewer.id,
            propertyId: property.id,
          },
        });
        reviewCount++;
      } catch {
        // Skip if unique constraint (same user already reviewed this property)
      }
    }
  }
  console.log(`   ✅ ${reviewCount} reviews created\n`);

  // ━━━ Create some Favorites for demo user ━━━
  console.log("❤️ Creating favorites for demo user...");
  const favoriteProperties = properties.slice(0, 5);
  for (const prop of favoriteProperties) {
    await prisma.favorite.create({
      data: {
        userId: demoUser.id,
        propertyId: prop.id,
      },
    });
  }
  console.log(`   ✅ ${favoriteProperties.length} favorites\n`);

  // ━━━ Create a sample reservation for demo user ━━━
  console.log("📅 Creating sample reservation...");
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 30);
  const endDate = new Date(futureDate);
  endDate.setDate(endDate.getDate() + 5);

  const sampleProperty = properties[0];
  const nights = 5;
  const nightlyPrice = sampleProperty.price;
  const cleaningFee = 15000;
  const serviceFee = Math.round(nightlyPrice * nights * 0.12);
  const totalPrice = nightlyPrice * nights + cleaningFee + serviceFee;

  await prisma.reservation.create({
    data: {
      startDate: futureDate,
      endDate: endDate,
      totalPrice,
      nightlyPrice,
      cleaningFee,
      serviceFee,
      nights,
      guests: 2,
      status: "CONFIRMED",
      userId: demoUser.id,
      propertyId: sampleProperty.id,
    },
  });
  console.log(
    `   ✅ Reservation at "${sampleProperty.title.slice(0, 40)}..." (5 nights)\n`,
  );

  // ━━━ Summary ━━━
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ Seed completed successfully!\n");
  console.log("📊 Summary:");
  console.log(
    `   • ${hosts.length + 1} users (1 demo + ${hosts.length} hosts)`,
  );
  console.log(`   • ${properties.length} properties`);
  console.log(`   • ${reviewCount} reviews`);
  console.log(`   • ${favoriteProperties.length} favorites`);
  console.log(`   • 1 reservation\n`);
  console.log("🔑 Login credentials:");
  console.log("   Email: demo@staybnb.com");
  console.log("   Password: demo1234");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
