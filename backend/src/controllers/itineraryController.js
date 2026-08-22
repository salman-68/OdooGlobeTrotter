const prisma = require("../lib/prisma");

// GET /api/trips/:tripId/full
const getFullItinerary = async (req, res) => {
  try {
    const { tripId } = req.params;
    const id = parseInt(tripId, 10);

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            profilePhotoUrl: true,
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
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    // Calculate dynamic budget breakdown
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
    console.error("GET FULL ITINERARY ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch itinerary" });
  }
};

// POST /api/trips/full - Create trip + stops + activities in one atomic flow
const createFullItinerary = async (req, res) => {
  try {
    const {
      title,
      destination,
      description,
      startDate,
      endDate,
      status,
      category,
      budget,
      coverImage,
      isPublic,
      stops,
    } = req.body;

    if (!title || !destination) {
      return res.status(400).json({
        success: false,
        message: "Title and destination are required",
      });
    }

    const defaultImages = [
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80",
    ];

    const finalImage =
      coverImage && coverImage.trim()
        ? coverImage.trim()
        : defaultImages[Math.floor(Math.random() * defaultImages.length)];

    // Create in Prisma transaction
    const createdTrip = await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          title: title.trim(),
          destination: destination.trim(),
          description: description?.trim() || "",
          startDate: startDate || new Date().toISOString().split("T")[0],
          endDate: endDate || new Date().toISOString().split("T")[0],
          status: status || "Upcoming",
          category: category?.trim() || "Adventure",
          budget: budget ? parseFloat(budget) : null,
          coverImage: finalImage,
          isPublic: Boolean(isPublic),
          userId: req.user?.userId || null,
        },
      });

      if (Array.isArray(stops) && stops.length > 0) {
        for (let i = 0; i < stops.length; i++) {
          const s = stops[i];
          const createdStop = await tx.stop.create({
            data: {
              city: s.city || s.name || "Stop " + (i + 1),
              country: s.country || "",
              startDate: s.startDate ? new Date(s.startDate) : new Date(),
              endDate: s.endDate ? new Date(s.endDate) : new Date(),
              order: i + 1,
              tripId: trip.id,
            },
          });

          if (Array.isArray(s.activities) && s.activities.length > 0) {
            for (let j = 0; j < s.activities.length; j++) {
              const a = s.activities[j];
              await tx.activity.create({
                data: {
                  name: a.name || "Activity",
                  category: a.category || "Activity",
                  cost: a.cost ? parseFloat(a.cost) : 0,
                  duration: a.duration || null,
                  time: a.time || null,
                  date: a.date ? new Date(a.date) : null,
                  order: j + 1,
                  stopId: createdStop.id,
                },
              });
            }
          }
        }
      }

      return trip;
    });

    return res.status(201).json({
      success: true,
      message: "Full itinerary created successfully",
      data: createdTrip,
    });
  } catch (error) {
    console.error("CREATE FULL ITINERARY ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to create full itinerary" });
  }
};

// POST /api/trips/:tripId/stops - Add a stop
const addStop = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { city, country, startDate, endDate, order } = req.body;

    if (!city) {
      return res.status(400).json({ success: false, message: "City name is required" });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: parseInt(tripId, 10) },
    });

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const stop = await prisma.stop.create({
      data: {
        city: city.trim(),
        country: country?.trim() || "",
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(),
        order: order !== undefined ? parseInt(order, 10) : 0,
        tripId: trip.id,
      },
      include: {
        activities: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Stop added successfully",
      data: stop,
    });
  } catch (error) {
    console.error("ADD STOP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to add stop" });
  }
};

// DELETE /api/stops/:id - Delete a stop
const deleteStop = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.stop.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Stop removed successfully",
    });
  } catch (error) {
    console.error("DELETE STOP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to delete stop" });
  }
};

// POST /api/stops/:stopId/activities - Add activity to stop
const addActivity = async (req, res) => {
  try {
    const { stopId } = req.params;
    const { name, category, cost, duration, time, date, order } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Activity name is required" });
    }

    const stop = await prisma.stop.findUnique({ where: { id: stopId } });
    if (!stop) {
      return res.status(404).json({ success: false, message: "Stop not found" });
    }

    const validCategories = ["Transport", "Stay", "Activity", "Food"];
    const finalCategory = validCategories.includes(category) ? category : "Activity";

    const activity = await prisma.activity.create({
      data: {
        name: name.trim(),
        category: finalCategory,
        cost: cost ? parseFloat(cost) : 0.0,
        duration: duration?.trim() || null,
        time: time?.trim() || null,
        date: date ? new Date(date) : null,
        order: order !== undefined ? parseInt(order, 10) : 0,
        stopId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Activity added successfully",
      data: activity,
    });
  } catch (error) {
    console.error("ADD ACTIVITY ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to add activity" });
  }
};

// DELETE /api/activities/:id - Remove activity
const deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.activity.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Activity removed successfully",
    });
  } catch (error) {
    console.error("DELETE ACTIVITY ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to delete activity" });
  }
};

// PATCH /api/trips/:id/visibility - Toggle isPublic
const updateTripVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublic } = req.body;

    const tripId = parseInt(id, 10);
    const existing = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const updated = await prisma.trip.update({
      where: { id: tripId },
      data: {
        isPublic: Boolean(isPublic),
      },
    });

    return res.status(200).json({
      success: true,
      message: `Trip visibility updated to ${updated.isPublic ? "Public" : "Private"}`,
      data: updated,
    });
  } catch (error) {
    console.error("UPDATE VISIBILITY ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to update trip visibility" });
  }
};

module.exports = {
  getFullItinerary,
  createFullItinerary,
  addStop,
  deleteStop,
  addActivity,
  deleteActivity,
  updateTripVisibility,
};
