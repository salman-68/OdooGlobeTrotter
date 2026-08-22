const prisma = require("../config/prisma");

const createActivity = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      stopId,
      title,
      category,
      time,
      notes,
      cost,
    } = req.body;

    if (!stopId || !title || !category) {
      return res.status(400).json({
        message: "stopId, title and category are required",
      });
    }

    const stop = await prisma.stop.findFirst({
      where: {
        id: Number(stopId),
        trip: {
          userId,
        },
      },
    });

    if (!stop) {
      return res.status(404).json({
        message: "Stop not found or you do not have access to it",
      });
    }

    const activity = await prisma.activity.create({
      data: {
        stopId: Number(stopId),
        title,
        category,
        time: time || null,
        notes: notes || null,
        cost: cost !== undefined ? Number(cost) : 0,
      },
    });

    return res.status(201).json({
      message: "Activity created successfully",
      activity,
    });
  } catch (error) {
    console.error("Create activity error:", error);

    return res.status(500).json({
      message: "Failed to create activity",
      error: error.message,
    });
  }
};