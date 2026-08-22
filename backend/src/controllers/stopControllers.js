const prisma = require("../config/prisma");

// ============================================
// CREATE STOP
// ============================================

const createStop = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      tripId,
      order,
      city,
      startDate,
      endDate,
    } = req.body;

    // Required fields
    if (
      tripId === undefined ||
      order === undefined ||
      !city ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        message:
          "tripId, order, city, startDate and endDate are required",
      });
    }

    const parsedTripId = Number(tripId);
    const parsedOrder = Number(order);

    // Validate numbers
    if (
      !Number.isInteger(parsedTripId) ||
      !Number.isInteger(parsedOrder)
    ) {
      return res.status(400).json({
        message: "tripId and order must be valid integers",
      });
    }

    // Validate order
    if (parsedOrder < 1) {
      return res.status(400).json({
        message: "order must be greater than or equal to 1",
      });
    }
      if (typeof city !== "string" || city.trim().length === 0) {
      return res.status(400).json({
        message: "city must be a valid string",
      });
    }

    // Validate dates
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    if (
      Number.isNaN(parsedStartDate.getTime()) ||
      Number.isNaN(parsedEndDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid startDate or endDate",
      });
    }

    if (parsedEndDate < parsedStartDate) {
      return res.status(400).json({
        message: "endDate cannot be before startDate",
      });
    }

    // ============================================
    // CHECK TRIP OWNERSHIP
    // ============================================

    const trip = await prisma.trip.findFirst({
      where: {
        id: parsedTripId,
        userId,
      },
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you do not have access to it",
      });
    }   

    // ============================================
    // CHECK DUPLICATE ORDER
    // ============================================

    const existingOrder = await prisma.stop.findFirst({
      where: {
        tripId: parsedTripId,
        order: parsedOrder,
      },
    });

    if (existingOrder) {
      return res.status(409).json({
        message: `Order ${parsedOrder} is already used in this trip`,
      });
    }

    // ============================================
    // CREATE STOP
    // ============================================

    const stop = await prisma.stop.create({
      data: {
        tripId: parsedTripId,
        order: parsedOrder,
        city: city.trim(),
        startDate: parsedStartDate,
        endDate: parsedEndDate,
      },

      include: {
        activities: true,
      },
    });

    return res.status(201).json({
      message: "Stop created successfully",
      stop,
    });
  } catch (error) {
    console.error("Create stop error:", error);

    return res.status(500).json({
      message: "Failed to create stop",
      error: error.message,
    });
  }
};


// ============================================
// GET ALL STOPS FOR TRIP
// ============================================

const getStopsByTrip = async (req, res) => {
  try {
    const userId = req.user.userId;
    const tripId = Number(req.params.tripId);

    if (!Number.isInteger(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    // Check trip ownership
    const trip = await prisma.trip.findFirst({
      where: {
        id: tripId,
        userId,
      },
    });

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you do not have access to it",
      });
    }

    // Get stops
    const stops = await prisma.stop.findMany({
      where: {
        tripId,
      },

      orderBy: {
        order: "asc",
      },

      include: {
        activities: {
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    return res.status(200).json({
      tripId,
      stops,
    });
  } catch (error) {
    console.error("Get stops error:", error);

    return res.status(500).json({
      message: "Failed to fetch stops",
      error: error.message,
    });
  }
};


// ============================================
// GET SINGLE STOP
// ============================================

const getStopById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stopId = Number(req.params.id);

    if (!Number.isInteger(stopId)) {
      return res.status(400).json({
        message: "Invalid stop ID",
      });
    }

    const stop = await prisma.stop.findFirst({
      where: {
        id: stopId,

        trip: {
          userId,
        },
      },

      include: {
        activities: {
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    if (!stop) {
      return res.status(404).json({
        message: "Stop not found or you do not have access to it",
      });
    }

    return res.status(200).json({
      stop,
    });
  } catch (error) {
    console.error("Get stop error:", error);

    return res.status(500).json({
      message: "Failed to fetch stop",
      error: error.message,
    });
  }
};


// ============================================
// UPDATE STOP
// ============================================

const updateStop = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stopId = Number(req.params.id);

    if (!Number.isInteger(stopId)) {
      return res.status(400).json({
        message: "Invalid stop ID",
      });
    }

    const {
      order,
      city,
      startDate,
      endDate,
    } = req.body;

    // Check ownership
    const existingStop = await prisma.stop.findFirst({
      where: {
        id: stopId,

        trip: {
          userId,
        },
      },
    });

    if (!existingStop) {
      return res.status(404).json({
        message: "Stop not found or you do not have access to it",
      });
    }

    const updateData = {};

    // Order
    if (order !== undefined) {
      const parsedOrder = Number(order);

      if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
        return res.status(400).json({
          message: "order must be an integer greater than or equal to 1",
        });
      }

      // Check duplicate order
      const duplicateOrder = await prisma.stop.findFirst({
        where: {
          tripId: existingStop.tripId,
          order: parsedOrder,

          NOT: {
            id: stopId,
          },
        },
      });

      if (duplicateOrder) {
        return res.status(409).json({
          message: `Order ${parsedOrder} is already used in this trip`,
        });
      }

      updateData.order = parsedOrder;
    }

    // City
    if (city !== undefined) {
      if (!city.trim()) {
        return res.status(400).json({
          message: "city cannot be empty",
        });
      }

      updateData.city = city.trim();
    }

    // Start date
    if (startDate !== undefined) {
      const parsedStartDate = new Date(startDate);

      if (Number.isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({
          message: "Invalid startDate",
        });
      }

      updateData.startDate = parsedStartDate;
    }

    // End date
    if (endDate !== undefined) {
      const parsedEndDate = new Date(endDate);

      if (Number.isNaN(parsedEndDate.getTime())) {
        return res.status(400).json({
          message: "Invalid endDate",
        });
      }

      updateData.endDate = parsedEndDate;
    }

    // Final date validation
    const finalStartDate =
      updateData.startDate || existingStop.startDate;

    const finalEndDate =
      updateData.endDate || existingStop.endDate;

    if (finalEndDate < finalStartDate) {
      return res.status(400).json({
        message: "endDate cannot be before startDate",
      });
    }

    // Update
    const updatedStop = await prisma.stop.update({
      where: {
        id: stopId,
      },

      data: updateData,

      include: {
        activities: true,
      },
    });

    return res.status(200).json({
      message: "Stop updated successfully",
      stop: updatedStop,
    });
  } catch (error) {
    console.error("Update stop error:", error);

    return res.status(500).json({
      message: "Failed to update stop",
      error: error.message,
    });
  }
};


// ============================================
// DELETE STOP
// ============================================

const deleteStop = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stopId = Number(req.params.id);

    if (!Number.isInteger(stopId)) {
      return res.status(400).json({
        message: "Invalid stop ID",
      });
    }

    // Check ownership
    const existingStop = await prisma.stop.findFirst({
      where: {
        id: stopId,

        trip: {
          userId,
        },
      },
    });

    if (!existingStop) {
      return res.status(404).json({
        message: "Stop not found or you do not have access to it",
      });
    }

    // Delete
    await prisma.stop.delete({
      where: {
        id: stopId,
      },
    });

    return res.status(200).json({
      message: "Stop deleted successfully",
    });
  } catch (error) {
    console.error("Delete stop error:", error);

    return res.status(500).json({
      message: "Failed to delete stop",
      error: error.message,
    });
  }
};


// ============================================
// EXPORT
// ============================================

module.exports = {
  createStop,
  getStopsByTrip,
  getStopById,
  updateStop,
  deleteStop,
};