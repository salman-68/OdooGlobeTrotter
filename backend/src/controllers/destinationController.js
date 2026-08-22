const prisma = require("../lib/prisma");

// GET /api/destinations
const getDestinations = async (req, res) => {
  try {
    const { search, region, featured, sortBy } = req.query;

    const where = {};

    if (region && region !== "All") {
      where.region = region;
    }

    if (featured === "true") {
      where.featured = true;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { country: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { highlights: { contains: q, mode: "insensitive" } },
      ];
    }

    let orderBy = { createdAt: "asc" };
    if (sortBy === "name-asc") {
      orderBy = { name: "asc" };
    } else if (sortBy === "name-desc") {
      orderBy = { name: "desc" };
    } else if (sortBy === "country-asc") {
      orderBy = { country: "asc" };
    }

    const destinations = await prisma.destination.findMany({
      where,
      orderBy,
    });

    return res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations,
    });
  } catch (error) {
    console.error("GET DESTINATIONS ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch destinations" });
  }
};

// GET /api/destinations/:id
const getDestinationById = async (req, res) => {
  try {
    const { id } = req.params;
    const destination = await prisma.destination.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!destination) {
      return res.status(404).json({ success: false, message: "Destination not found" });
    }

    return res.status(200).json({ success: true, data: destination });
  } catch (error) {
    console.error("GET DESTINATION BY ID ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch destination" });
  }
};

// POST /api/destinations
const createDestination = async (req, res) => {
  try {
    const { name, country, region, coverImage, description, highlights, featured } = req.body;

    if (!name || !country || !coverImage) {
      return res.status(400).json({
        success: false,
        message: "Name, country, and coverImage are required",
      });
    }

    const newDest = await prisma.destination.create({
      data: {
        name: name.trim(),
        country: country.trim(),
        region: region?.trim() || "Global",
        coverImage: coverImage.trim(),
        description: description?.trim() || "",
        highlights: highlights?.trim() || "",
        featured: featured !== undefined ? featured : true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Destination created successfully",
      data: newDest,
    });
  } catch (error) {
    console.error("CREATE DESTINATION ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to create destination" });
  }
};

module.exports = {
  getDestinations,
  getDestinationById,
  createDestination,
};
