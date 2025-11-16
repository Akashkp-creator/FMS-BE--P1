import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js"; // ✅ Single centralized DB connection
import cors from "cors";
import cookieParser from "cookie-parser";

import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/auth.js";

// import authRoutes from "./routes/auth.js";
import leadRoutes from "./routes/leads.js";
import studentRoutes from "./routes/students.js";
import franchiseRoutes from "./routes/franchises.js";
import contactedLeadRoutes from "./routes/contactedLeadRoutes.js";
import installmentRoutes from "./routes/installment.js";

// import franchiseRoutes from "./routes/franchises.js";

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// ✅ Routes (uncomment as you build)
/// import franchiseRoutes from "./routes/franchiseRoutes.js";
// // Routes
// Register routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/student", studentRoutes);
// app.use("/api/students", studentRoutes);
app.use("/api/franchises", franchiseRoutes);
app.use("/api/contacted-leads", contactedLeadRoutes);
app.use("/api/installment", installmentRoutes);

// ✅ 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ✅ Connect to MongoDB first, then start the server
const startServer = async () => {
  try {
    await connectDB(); // calls mongoose.connect internally
    console.log("✅ MongoDB Connected");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
