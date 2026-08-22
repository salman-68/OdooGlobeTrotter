const prisma = require("../lib/prisma");

// GET /api/admin/stats
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalTrips = await prisma.trip.count();
    const totalStops = await prisma.stop.count();
    const totalActivities = await prisma.activity.count();
    const totalDestinations = await prisma.destination.count();
    const publicTripsCount = await prisma.trip.count({ where: { isPublic: true } });

    // Aggregate total budgets
    const trips = await prisma.trip.findMany({
      select: {
        id: true,
        title: true,
        destination: true,
        category: true,
        budget: true,
        status: true,
        isPublic: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: { stops: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalBudget = trips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0);

    // Trips by Category
    const categoryMap = {};
    trips.forEach((t) => {
      const cat = t.category || "General";
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });
    const tripsByCategory = Object.entries(categoryMap).map(([name, count]) => ({
      name,
      count,
    }));

    // Activities by Category
    const activities = await prisma.activity.findMany({
      select: { category: true, cost: true },
    });
    const activityMap = { Transport: 0, Stay: 0, Activity: 0, Food: 0 };
    const activityCountMap = { Transport: 0, Stay: 0, Activity: 0, Food: 0 };
    activities.forEach((a) => {
      const cat = a.category || "Activity";
      const cost = parseFloat(a.cost) || 0;
      if (activityMap[cat] !== undefined) {
        activityMap[cat] += cost;
        activityCountMap[cat] += 1;
      } else {
        activityMap["Activity"] += cost;
        activityCountMap["Activity"] += 1;
      }
    });

    const activityCategoryBreakdown = Object.entries(activityMap).map(([name, spend]) => ({
      name,
      spend,
      count: activityCountMap[name] || 0,
    }));

    // Top Destinations
    const destMap = {};
    trips.forEach((t) => {
      const d = t.destination || "Unknown";
      destMap[d] = (destMap[d] || 0) + 1;
    });
    const topDestinations = Object.entries(destMap)
      .map(([destination, count]) => ({ destination, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Users with trip counts
    const users = await prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        city: true,
        country: true,
        profilePhotoUrl: true,
        createdAt: true,
        _count: {
          select: { trips: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalUsers,
          totalTrips,
          totalStops,
          totalActivities,
          totalDestinations,
          publicTripsCount,
          totalBudget,
        },
        tripsByCategory,
        activityCategoryBreakdown,
        topDestinations,
        recentTrips: trips.slice(0, 10),
        users,
      },
    });
  } catch (error) {
    console.error("GET ADMIN STATS ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch admin stats" });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id: parseInt(id, 10) } });
    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("ADMIN DELETE USER ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to delete user" });
  }
};

module.exports = {
  getAdminStats,
  deleteUser,
};
