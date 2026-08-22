const prisma = require("../lib/prisma");

// GET /api/trips
const getTrips = async (req, res) => {
  try {
    const { status, search, category, sortBy, groupBy } = req.query;

    const where = {};

    // Filter by status (e.g. "Completed", "Upcoming", "In Progress")
    if (status && status !== "All") {
      where.status = status;
    }

    // Filter by category
    if (category && category !== "All") {
      where.category = category;
    }

    // Search query matching title, destination, or description
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { destination: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    // Order By
    let orderBy = { createdAt: "desc" };
    if (sortBy === "title-asc") {
      orderBy = { title: "asc" };
    } else if (sortBy === "title-desc") {
      orderBy = { title: "desc" };
    } else if (sortBy === "date-asc") {
      orderBy = { startDate: "asc" };
    } else if (sortBy === "date-desc") {
      orderBy = { startDate: "desc" };
    } else if (sortBy === "budget-desc") {
      orderBy = { budget: "desc" };
    }

    // Fetch trips (if user logged in, get user's trips + public ones, or all)
    let trips;
    if (req.user?.userId) {
      trips = await prisma.trip.findMany({
        where: {
          ...where,
          OR: [
            { userId: req.user.userId },
            { userId: null },
          ],
        },
        orderBy,
      });
    } else {
      trips = await prisma.trip.findMany({
        where,
        orderBy,
      });
    }

    // If groupBy is requested (e.g. by status, category, or destination)
    if (groupBy === "status") {
      const grouped = trips.reduce((acc, trip) => {
        const key = trip.status || "Other";
        if (!acc[key]) acc[key] = [];
        acc[key].push(trip);
        return acc;
      }, {});
      return res.status(200).json({ success: true, grouped: true, count: trips.length, data: grouped });
    }

    if (groupBy === "category") {
      const grouped = trips.reduce((acc, trip) => {
        const key = trip.category || "Uncategorized";
        if (!acc[key]) acc[key] = [];
        acc[key].push(trip);
        return acc;
      }, {});
      return res.status(200).json({ success: true, grouped: true, count: trips.length, data: grouped });
    }

    return res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    console.error("GET TRIPS ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch trips" });
  }
};

// GET /api/trips/:id
const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await prisma.trip.findUnique({
      where: { id: parseInt(id, 10) },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    return res.status(200).json({ success: true, data: trip });
  } catch (error) {
    console.error("GET TRIP BY ID ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch trip" });
  }
};

// POST /api/trips
const createTrip = async (req, res) => {
  try {
    const {
      title,
      description,
      destination,
      startDate,
      endDate,
      status,
      category,
      budget,
      coverImage,
    } = req.body;

    if (!title || !destination) {
      return res.status(400).json({
        success: false,
        message: "Title and destination are required",
      });
    }

    // Default image if none provided
    const defaultImages = [
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
    ];
    const finalCoverImage =
      coverImage && coverImage.trim()
        ? coverImage.trim()
        : defaultImages[Math.floor(Math.random() * defaultImages.length)];

    const newTrip = await prisma.trip.create({
      data: {
        title: title.trim(),
        description: description?.trim() || "",
        destination: destination.trim(),
        startDate: startDate || new Date().toISOString().split("T")[0],
        endDate: endDate || new Date().toISOString().split("T")[0],
        status: status || "Completed",
        category: category?.trim() || "General",
        budget: budget ? parseFloat(budget) : null,
        coverImage: finalCoverImage,
        userId: req.user?.userId || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Trip created successfully",
      data: newTrip,
    });
  } catch (error) {
    console.error("CREATE TRIP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to create trip" });
  }
};

// PUT /api/trips/:id
const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      destination,
      startDate,
      endDate,
      status,
      category,
      budget,
      coverImage,
    } = req.body;

    const tripId = parseInt(id, 10);
    const existing = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const updatedTrip = await prisma.trip.update({
      where: { id: tripId },
      data: {
        title: title !== undefined ? title.trim() : undefined,
        description: description !== undefined ? description?.trim() : undefined,
        destination: destination !== undefined ? destination.trim() : undefined,
        startDate: startDate !== undefined ? startDate : undefined,
        endDate: endDate !== undefined ? endDate : undefined,
        status: status !== undefined ? status : undefined,
        category: category !== undefined ? category?.trim() : undefined,
        budget: budget !== undefined ? (budget ? parseFloat(budget) : null) : undefined,
        coverImage: coverImage !== undefined ? coverImage : undefined,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Trip updated successfully",
      data: updatedTrip,
    });
  } catch (error) {
    console.error("UPDATE TRIP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to update trip" });
  }
};

// DELETE /api/trips/:id
const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const tripId = parseInt(id, 10);
    await prisma.trip.delete({ where: { id: tripId } });

    return res.status(200).json({
      success: true,
      message: "Trip deleted successfully",
    });
  } catch (error) {
    console.error("DELETE TRIP ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to delete trip" });
  }
};

module.exports = {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
};
