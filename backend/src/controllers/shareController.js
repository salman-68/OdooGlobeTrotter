const prisma = require("../lib/prisma");

// GET /api/share/:id - Public shared itinerary endpoint
const getSharedTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const tripId = parseInt(id, 10);

    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePhotoUrl: true,
            city: true,
            country: true,
          },
        },
        stops: {
          orderBy: { order: "asc" },
          include: {
            activities: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    if (!trip) {
      return res.status(404).json({ success: false, message: "Shared trip not found" });
    }

    // Must be public unless accessed by the trip owner
    if (!trip.isPublic && (!req.user || req.user.userId !== trip.userId)) {
      return res.status(403).json({
        success: false,
        message: "This trip is private and cannot be viewed publicly.",
      });
    }

    // Calculate budget breakdown
    let totalCost = 0;
    const breakdown = {
      Transport: 0,
      Stay: 0,
      Activity: 0,
      Food: 0,
    };

    trip.stops.forEach((stop) => {
      stop.activities.forEach((act) => {
        const cost = parseFloat(act.cost) || 0;
        totalCost += cost;
        const cat = act.category || "Activity";
        if (breakdown[cat] !== undefined) {
          breakdown[cat] += cost;
        } else {
          breakdown["Activity"] += cost;
        }
      });
    });

    return res.status(200).json({
      success: true,
      data: {
        ...trip,
        calculatedTotalCost: totalCost,
        breakdown,
      },
    });
  } catch (error) {
    console.error("GET SHARED TRIP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to load shared trip" });
  }
};

// POST /api/share/:id/clone - Clone a public trip into user's account
const cloneSharedTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const tripId = parseInt(id, 10);
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required to clone a trip" });
    }

    const sourceTrip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        stops: {
          include: { activities: true },
        },
      },
    });

    if (!sourceTrip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    // Duplicate trip
    const clonedTrip = await prisma.$transaction(async (tx) => {
      const newTrip = await tx.trip.create({
        data: {
          title: `${sourceTrip.title} (Copy)`,
          destination: sourceTrip.destination,
          description: sourceTrip.description,
          startDate: sourceTrip.startDate,
          endDate: sourceTrip.endDate,
          status: "Upcoming",
          category: sourceTrip.category,
          budget: sourceTrip.budget,
          coverImage: sourceTrip.coverImage,
          isPublic: false,
          userId,
        },
      });

      for (const stop of sourceTrip.stops) {
        const newStop = await tx.stop.create({
          data: {
            city: stop.city,
            country: stop.country,
            startDate: stop.startDate,
            endDate: stop.endDate,
            order: stop.order,
            tripId: newTrip.id,
          },
        });

        for (const act of stop.activities) {
          await tx.activity.create({
            data: {
              name: act.name,
              category: act.category,
              cost: act.cost,
              duration: act.duration,
              time: act.time,
              date: act.date,
              order: act.order,
              stopId: newStop.id,
            },
          });
        }
      }

      return newTrip;
    });

    return res.status(201).json({
      success: true,
      message: "Trip cloned to your account successfully!",
      data: clonedTrip,
    });
  } catch (error) {
    console.error("CLONE TRIP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to clone trip" });
  }
};

module.exports = {
  getSharedTrip,
  cloneSharedTrip,
};
