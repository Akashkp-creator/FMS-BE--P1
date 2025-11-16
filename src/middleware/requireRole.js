// // src/middleware/requireRole.js
// export const requireRole =
//   (...allowedRoles) =>
//   (req, res, next) => {
//     const { user } = req;
//     if (!user) return res.status(401).json({ message: "Not authenticated" });
//     if (!allowedRoles.includes(user.role))
//       return res.status(403).json({ message: "Forbidden" });
//     next();
//   };
// ?===========================================
// export const requireRole =
//   (...allowedRoles) =>
//   (req, res, next) => {
//     const { user } = req;

//     console.log("🧑‍💻 Authenticated user:", user?._id);
//     console.log("🎭 User role:", user?.role);
//     console.log("✅ Allowed roles:", allowedRoles);

//     if (!user) return res.status(401).json({ message: "Not authenticated" });

//     if (!allowedRoles.includes(user.role)) {
//       console.log("⛔ Access denied!");
//       return res.status(403).json({
//         message: "Forbidden",
//         userRole: user.role,
//         allowedRoles,
//       });
//     }

//     console.log("✅ Access granted!");
//     next();
//   };
// src/middleware/requireRole.js
export const requireRole =
  (...allowedRoles) =>
  (req, res, next) => {
    const { user, method, originalUrl } = req;

    // 🧠 Support both: requireRole("Admin", "Manager") OR requireRole(["Admin", "Manager"])
    const roles =
      Array.isArray(allowedRoles[0]) && allowedRoles.length === 1
        ? allowedRoles[0]
        : allowedRoles;

    // 🪵 Debug logging
    console.log("🧑‍💻 Authenticated user:", user?._id);
    console.log("🎭 User role:", user?.role);
    console.log("🚀 Request:", method, originalUrl);
    console.log("✅ Allowed roles:", roles);

    if (!user) {
      console.log("❌ Access denied: No user found in request.");
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!roles.includes(user.role)) {
      console.log("⛔ Access denied: Role not allowed.");
      return res.status(403).json({ message: "Forbidden" });
    }

    console.log("✅ Access granted.");
    next();
  };
