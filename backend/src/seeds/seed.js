require("dotenv").config();
const prisma = require("../lib/prisma");

async function main() {
  console.log("Seeding database with initial trips and regional selections...");

  // Seed Destinations (Top Regional Selections)
  const destinations = [
    {
      name: "Amalfi Coast",
      country: "Italy",
      region: "Europe",
      description: "Pastel-colored fishing villages clinging to dramatic coastal cliffs along the Mediterranean.",
      coverImage: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80",
      highlights: "Positano, Ravello, Cliffside drive, Lemon groves",
      featured: true,
    },
    {
      name: "Andes Mountains",
      country: "Peru",
      region: "South America",
      description: "Majestic misty peaks, ancient Incan ruins of Machu Picchu, and dramatic high-altitude landscapes.",
      coverImage: "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1000&q=80",
      highlights: "Machu Picchu, Cusco, Sacred Valley, Rainbow Mountain",
      featured: true,
    },
    {
      name: "Dubai Peninsula",
      country: "UAE",
      region: "Middle East",
      description: "Futuristic desert skyscrapers, luxury marina promenades, and golden dune adventures.",
      coverImage: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80",
      highlights: "Burj Khalifa, Desert Safari, Palm Jumeirah, Dubai Marina",
      featured: true,
    },
    {
      name: "Scottish Highlands",
      country: "UK",
      region: "Europe",
      description: "Misty lochs, rugged heather-covered mountains, ancient castles, and dramatic atmospheric weather.",
      coverImage: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1000&q=80",
      highlights: "Isle of Skye, Glen Coe, Loch Ness, Eilean Donan Castle",
      featured: true,
    },
  ];

  for (const dest of destinations) {
    const existing = await prisma.destination.findFirst({
      where: { name: dest.name },
    });
    if (!existing) {
      await prisma.destination.create({ data: dest });
    }
  }

  // Seed Initial Trips
  const trips = [
    {
      title: "Swiss Alps Escape",
      destination: "Swiss Alps, Switzerland",
      description: "A 7-day hiking expedition through the picturesque valleys and dramatic mountain peaks.",
      startDate: "Aug 12, 2023",
      endDate: "Aug 19, 2023",
      status: "Completed",
      category: "Hiking & Mountain",
      budget: 2400,
      coverImage: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=80",
    },
    {
      title: "Kyoto Culture Tour",
      destination: "Kyoto, Japan",
      description: "Exploring ancient temples, traditional tea houses, and bustling night markets.",
      startDate: "Apr 05, 2023",
      endDate: "Apr 15, 2023",
      status: "Completed",
      category: "Cultural Heritage",
      budget: 3100,
      coverImage: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80",
    },
    {
      title: "Maldives Retreat",
      destination: "Malé, Maldives",
      description: "Relaxation and scuba diving in an overwater bungalow surrounded by crystal clear waters.",
      startDate: "Jan 10, 2023",
      endDate: "Jan 17, 2023",
      status: "Completed",
      category: "Beach & Leisure",
      budget: 4500,
      coverImage: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80",
    },
  ];

  for (const trip of trips) {
    const existing = await prisma.trip.findFirst({
      where: { title: trip.title },
    });
    if (!existing) {
      await prisma.trip.create({ data: trip });
    }
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
