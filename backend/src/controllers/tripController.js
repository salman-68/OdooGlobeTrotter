const prisma = require("../lib/prisma");

// ==========================================
// CREATE TRIP
// ==========================================

const createTrip = async (req, res) => {
  try {
    const {
      name,
      startDate,
      endDate,
      description,
      coverPhoto,
      isPublic,
    } = req.body;

    // Validate required fields
    if (!name || !startDate || !endDate) {
      return res.status(400).json({
        message: "Name, start date and end date are required",
      });
    }

    // Get logged-in user's ID from JWT middleware
    const userId = req.user.userId;

    const trip = await prisma.trip.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        description: description || null,
        coverPhoto: coverPhoto?.trim() || null,
        isPublic: isPublic || false,
        userId,
      },
    });

    res.status(201).json({
      message: "Trip created successfully",
      trip,
    });
  } catch (error) {
    console.error("Create trip error:", error);

    res.status(500).json({
      message: "Failed to create trip",
    });
  }
};


// ==========================================
// GET ALL USER TRIPS
// ==========================================

const getTrips = async (req, res) => {
  try {
    const userId = req.user.userId;

    const trips = await prisma.trip.findMany({
      where: {
        userId,
      },
      orderBy: {
        startDate: "asc",
      },
    });

    res.status(200).json({
      trips,
    });
  } catch (error) {
    console.error("Get trips error:", error);

    res.status(500).json({
      message: "Failed to fetch trips",
    });
  }
};


// ==========================================
// GET SINGLE TRIP
// ==========================================

const getTripById = async (req, res) => {
  try {
    const tripId = Number(req.params.id);
    const userId = req.user.userId;

    if (isNaN(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    const trip = await prisma.trip.findFirst({
      where: {
        id: tripId,
        userId,
      },
      include: {
        stops: {
          include: {
            activities: true,
          },
        },
      },
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    res.status(200).json({
      trip,
    });
  } catch (error) {
    console.error("Get trip error:", error);

    res.status(500).json({
      message: "Failed to fetch trip",
    });
  }
};


// ==========================================
// UPDATE TRIP
// ==========================================

const updateTrip = async (req, res) => {
  try {
    const tripId = Number(req.params.id);
    const userId = req.user.userId;

    if (isNaN(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    const {
      name,
      startDate,
      endDate,
      description,
      coverPhoto,
      isPublic,
    } = req.body;

    // Check ownership
    const existingTrip = await prisma.trip.findFirst({
      where: {
        id: tripId,
        userId,
      },
    });

    if (!existingTrip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (startDate !== undefined || endDate !== undefined) {
      const start = startDate
        ? new Date(startDate)
        : existingTrip.startDate;

      const end = endDate
        ? new Date(endDate)
        : existingTrip.endDate;

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          message: "Invalid start date or end date",
        });
      }

      if (end < start) {
        return res.status(400).json({
          message: "End date cannot be before start date",
        });
      }
    }

    const trip = await prisma.trip.update({
      where: {
        id: tripId,
      },
      data: {
        ...(name !== undefined && { name }),

        ...(startDate !== undefined && {
          startDate: new Date(startDate),
        }),

        ...(endDate !== undefined && {
          endDate: new Date(endDate),
        }),

        ...(description !== undefined && {
          description,
        }),
        
        ...(coverPhoto !== undefined && {
          coverPhoto: coverPhoto?.trim() || null,
        }),

        ...(isPublic !== undefined && {
          isPublic,
        }),
      },
    });

    res.status(200).json({
      message: "Trip updated successfully",
      trip,
    });
  } catch (error) {
    console.error("Update trip error:", error);

    res.status(500).json({
      message: "Failed to update trip",
    });
  }
};


// ==========================================
// DELETE TRIP
// ==========================================

const deleteTrip = async (req, res) => {
  try {
    const tripId = Number(req.params.id);
    const userId = req.user.userId;

    if (isNaN(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    // Check ownership
    const existingTrip = await prisma.trip.findFirst({
      where: {
        id: tripId,
        userId,
      },
    });

    if (!existingTrip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    await prisma.trip.delete({
      where: {
        id: tripId,
      },
    });

    res.status(200).json({
      message: "Trip deleted successfully",
    });
  } catch (error) {
    console.error("Delete trip error:", error);

    res.status(500).json({
      message: "Failed to delete trip",
    });
  }
};


module.exports = {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
};