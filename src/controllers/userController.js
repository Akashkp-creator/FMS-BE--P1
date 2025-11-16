// src/controllers/userController.js
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Franchise from "../models/Franchise.js";
import ChannelPartner from "../models/ChannelPartner.js";

/**
 * @desc Create a new user (Franchise / ChannelPartner / Manager)
 * @route POST /api/users
 * @access Admin, Manager
 */
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, franchiseData, channelPartnerData } =
      req.body;

    // 🧠 Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already in use" });

    const creatorRole = req.user.role;

    // 🚫 Role permission checks
    if (creatorRole === "Manager" && ["Admin", "Manager"].includes(role)) {
      return res
        .status(403)
        .json({ message: "Managers cannot create Admins or other Managers." });
    }

    if (!["Admin", "Manager", "Franchise", "ChannelPartner"].includes(role)) {
      return res.status(400).json({ message: "Invalid role type." });
    }

    let franchiseId = null;
    let channelPartnerId = null;

    // 🏢 Franchise creation
    if (role === "Franchise") {
      if (!franchiseData)
        return res
          .status(400)
          .json({ message: "Franchise data is required for Franchise role." });

      const franchise = await Franchise.create({
        name: franchiseData.name,
        address: franchiseData.address,
        contact: franchiseData.contact,
        revenueSharePercent: franchiseData.revenueSharePercent || 0,
        managerId: ["Admin", "Manager"].includes(creatorRole)
          ? req.user._id
          : null,
        location: franchiseData.location,
      });
      franchiseId = franchise._id;
    }

    // 🤝 Channel Partner creation
    if (role === "ChannelPartner") {
      if (!channelPartnerData)
        return res.status(400).json({
          message: "Channel Partner data is required for ChannelPartner role.",
        });

      const partner = await ChannelPartner.create({
        name: channelPartnerData.name,
        contact: channelPartnerData.contact,
        address: channelPartnerData.address,
        commissionPercent: channelPartnerData.commissionPercent || 0,
        managerId: ["Admin", "Manager"].includes(creatorRole)
          ? req.user._id
          : null,
      });
      channelPartnerId = partner._id;
    }

    // 🔐 Password hash
    const passwordHash = await bcrypt.hash(password, 10);

    // 👤 Create user entry
    const newUser = await User.create({
      name,
      email,
      passwordHash,
      role,
      franchiseId,
      channelPartnerId,
      isActive: true,
    });

    await newUser.populate(["franchiseId", "channelPartnerId"]);

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        franchise: newUser.franchiseId,
        channelPartner: newUser.channelPartnerId,
      },
    });
  } catch (err) {
    console.error("❌ Error creating user:", err);
    res
      .status(500)
      .json({ message: "Error creating user", error: err.message });
  }
};

/**
 * @desc Get users (role-based)
 * @route GET /api/users
 * @access Admin, Manager
 */
export const getUsers = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "Manager") {
      const franchises = await Franchise.find({
        managerId: req.user._id,
      }).select("_id");
      const partners = await ChannelPartner.find({
        managerId: req.user._id,
      }).select("_id");

      filter = {
        $or: [
          { franchiseId: { $in: franchises.map((f) => f._id) } },
          { channelPartnerId: { $in: partners.map((p) => p._id) } },
        ],
      };
    }

    const users = await User.find(filter)
      .populate("franchiseId")
      .populate("channelPartnerId")
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res
      .status(500)
      .json({ message: "Error fetching users", error: error.message });
  }
};
