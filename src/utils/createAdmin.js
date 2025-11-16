// import mongoose from "mongoose";
// // import bcrypt from "bcrypt";
// import bcrypt from "bcryptjs";

// import User from "../models/User.js";
// import dotenv from "dotenv";
// dotenv.config();

// // After DB connection
// mongoose.connect(process.env.MONGO_URI).then(async () => {
//   console.log("✅ MongoDB Connected");

//   // Check if admin already exists
//   const adminExists = await User.findOne({ role: "Admin" });
//   if (!adminExists) {
//     const passwordHash = await bcrypt.hash("admin123", 10); // default password
//     const adminUser = new User({
//       name: "Super Admin",
//       email: "admin@fms.com",
//       passwordHash,
//       role: "Admin",
//       isActive: true,
//     });

//     await adminUser.save();
//     console.log("👑 Default Admin user created:");
//     console.log("   Email: admin@fms.com");
//     console.log("   Password: admin123");
//   } else {
//     console.log("👑 Admin already exists.");
//   }
// });

import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("❌ Missing MONGO_URI in .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    const adminExists = await User.findOne({ role: "Admin" });
    if (!adminExists) {
      const passwordHash = await bcrypt.hash("admin123", 10);
      const adminUser = new User({
        name: "Super Admin",
        email: "admin@fms.com",
        passwordHash,
        role: "Admin",
        isActive: true,
      });

      await adminUser.save();
      console.log("👑 Default Admin user created:");
      console.log("   Email: admin@fms.com");
      console.log("   Password: admin123");
    } else {
      console.log("👑 Admin already exists.");
    }

    mongoose.connection.close();
  } catch (err) {
    console.error("❌ Error creating admin:", err.message);
    process.exit(1);
  }
};

createAdmin();
