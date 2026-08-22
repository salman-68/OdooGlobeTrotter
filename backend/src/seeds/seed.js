require("dotenv").config();
const prisma = require("../lib/prisma");

async function main() {
  console.log("Seeding database with rich itineraries, stops, activities, and destinations...");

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

  // Seed Detailed Trips with Stops and Activities
  const tripsData = [
    {
      title: "Swiss Alps Escape",
      destination: "Interlaken & Zermatt, Switzerland",
      description: "A 7-day hiking expedition through the picturesque valleys and dramatic mountain peaks.",
      startDate: "2024-08-12",
      endDate: "2024-08-19",
      status: "Completed",
      category: "Hiking & Mountain",
      budget: 2800,
      isPublic: true,
      coverImage: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=80",
      stops: [
        {
          city: "Interlaken",
          country: "Switzerland",
          startDate: new Date("2024-08-12"),
          endDate: new Date("2024-08-15"),
          order: 1,
          activities: [
            { name: "Scenic Train from Zurich to Interlaken", category: "Transport", cost: 95, duration: "2 hours", time: "09:00 AM" },
            { name: "Alpine View Lodge Check-in", category: "Stay", cost: 420, duration: "3 nights", time: "01:00 PM" },
            { name: "Harder Kulm Panoramic Hike", category: "Activity", cost: 45, duration: "3 hours", time: "03:30 PM" },
            { name: "Traditional Swiss Fondue Dinner", category: "Food", cost: 65, duration: "2 hours", time: "07:30 PM" },
            { name: "Jungfraujoch Top of Europe Excursion", category: "Activity", cost: 180, duration: "5 hours", time: "10:00 AM" },
          ],
        },
        {
          city: "Zermatt",
          country: "Switzerland",
          startDate: new Date("2024-08-16"),
          endDate: new Date("2024-08-19"),
          order: 2,
          activities: [
            { name: "Matterhorn Express Gondola", category: "Transport", cost: 70, duration: "1 hour", time: "10:30 AM" },
            { name: "Chalet Hotel Zermatt", category: "Stay", cost: 550, duration: "3 nights", time: "02:00 PM" },
            { name: "Gornergrat Glacier Hiking Trail", category: "Activity", cost: 60, duration: "4 hours", time: "11:00 AM" },
            { name: "Raclette & Wine Tasting", category: "Food", cost: 85, duration: "2 hours", time: "08:00 PM" },
          ],
        },
      ],
    },
    {
      title: "Kyoto Culture Tour",
      destination: "Kyoto & Nara, Japan",
      description: "Exploring ancient temples, traditional tea houses, and bustling night markets.",
      startDate: "2024-04-05",
      endDate: "2024-04-15",
      status: "Completed",
      category: "Cultural Heritage",
      budget: 3400,
      isPublic: true,
      coverImage: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80",
      stops: [
        {
          city: "Kyoto",
          country: "Japan",
          startDate: new Date("2024-04-05"),
          endDate: new Date("2024-04-10"),
          order: 1,
          activities: [
            { name: "Shinkansen Bullet Train Tokyo to Kyoto", category: "Transport", cost: 130, duration: "2.5 hours", time: "08:30 AM" },
            { name: "Traditional Machiya Ryokan Stay", category: "Stay", cost: 680, duration: "5 nights", time: "03:00 PM" },
            { name: "Fushimi Inari Shrine Morning Walk", category: "Activity", cost: 0, duration: "3 hours", time: "07:00 AM" },
            { name: "Gion Kaiseki Tasting Menu", category: "Food", cost: 120, duration: "2 hours", time: "07:00 PM" },
            { name: "Arashiyama Bamboo Forest & Monkey Park", category: "Activity", cost: 25, duration: "4 hours", time: "10:00 AM" },
          ],
        },
        {
          city: "Nara",
          country: "Japan",
          startDate: new Date("2024-04-11"),
          endDate: new Date("2024-04-15"),
          order: 2,
          activities: [
            { name: "Kintetsu Line Express to Nara", category: "Transport", cost: 15, duration: "45 mins", time: "09:30 AM" },
            { name: "Nara Deer Park & Todai-ji Temple Tour", category: "Activity", cost: 20, duration: "3 hours", time: "11:00 AM" },
            { name: "Kagariya Craft Beer & Yakitori", category: "Food", cost: 45, duration: "2 hours", time: "06:30 PM" },
          ],
        },
      ],
    },
    {
      title: "Maldives Retreat",
      destination: "North Malé Atoll, Maldives",
      description: "Relaxation and scuba diving in an overwater bungalow surrounded by crystal clear waters.",
      startDate: "2024-01-10",
      endDate: "2024-01-17",
      status: "Completed",
      category: "Beach & Leisure",
      budget: 4500,
      isPublic: true,
      coverImage: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80",
      stops: [
        {
          city: "Malé Atoll",
          country: "Maldives",
          startDate: new Date("2024-01-10"),
          endDate: new Date("2024-01-17"),
          order: 1,
          activities: [
            { name: "Speedboat Transfer from Airport", category: "Transport", cost: 150, duration: "45 mins", time: "11:00 AM" },
            { name: "Overwater Villa Luxury Resort", category: "Stay", cost: 2200, duration: "7 nights", time: "02:00 PM" },
            { name: "Guided Coral Reef Scuba Diving", category: "Activity", cost: 240, duration: "4 hours", time: "09:00 AM" },
            { name: "Sunset Catamaran Cruise & Drinks", category: "Activity", cost: 120, duration: "2.5 hours", time: "05:30 PM" },
            { name: "Undersea Seafood Dining Experience", category: "Food", cost: 280, duration: "2 hours", time: "08:00 PM" },
          ],
        },
      ],
    },
  ];

  for (const t of tripsData) {
    const existing = await prisma.trip.findFirst({
      where: { title: t.title },
      include: { stops: { include: { activities: true } } },
    });

    if (existing) {
      // If stops not added yet, add them
      if (!existing.stops || existing.stops.length === 0) {
        for (const s of t.stops) {
          const createdStop = await prisma.stop.create({
            data: {
              city: s.city,
              country: s.country,
              startDate: s.startDate,
              endDate: s.endDate,
              order: s.order,
              tripId: existing.id,
            },
          });
          for (const a of s.activities) {
            await prisma.activity.create({
              data: {
                name: a.name,
                category: a.category,
                cost: a.cost,
                duration: a.duration,
                time: a.time,
                stopId: createdStop.id,
              },
            });
          }
        }
      }
    } else {
      const createdTrip = await prisma.trip.create({
        data: {
          title: t.title,
          destination: t.destination,
          description: t.description,
          startDate: t.startDate,
          endDate: t.endDate,
          status: t.status,
          category: t.category,
          budget: t.budget,
          isPublic: t.isPublic,
          coverImage: t.coverImage,
        },
      });

      for (const s of t.stops) {
        const createdStop = await prisma.stop.create({
          data: {
            city: s.city,
            country: s.country,
            startDate: s.startDate,
            endDate: s.endDate,
            order: s.order,
            tripId: createdTrip.id,
          },
        });
        for (const a of s.activities) {
          await prisma.activity.create({
            data: {
              name: a.name,
              category: a.category,
              cost: a.cost,
              duration: a.duration,
              time: a.time,
              stopId: createdStop.id,
            },
          });
        }
      }
    }
  }

  console.log("Database seeded with full stops and activities successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
