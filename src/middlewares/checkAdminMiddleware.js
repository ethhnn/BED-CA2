const userModel = require("../models/userModel");
module.exports.verifyAdminOrRootAdmin = (req, res, next) => {
    const data = { user_id: res.locals.userId };

    const callback = (error, results) => {
        if (error) {
            console.error("Error verifyAdminOrRootAdmin:", error);
            return res.status(500).json({ message: "Internal server error" });
        }

        // Check if results exists AND has at least one user
        if (!results || results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        const role = results[0].role;
        if (role !== "admin" && role !== "rootadmin") {
            return res.status(403).json({ message: "Admin access required." });
        }

        res.locals.role = role;
        next();
    };

    userModel.selectUserRoleById(data, callback);
};

module.exports.verifyRootAdmin = (req, res, next) => {
  const data = { user_id: res.locals.userId };

  const callback = (error, results) => {
    if (error) {
      console.error("Error verifyRootAdmin:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const role = results[0].role;
    if (role !== "rootadmin") {
      return res.status(403).json({ message: "Root admin access required." });
    }

    res.locals.role = role;
    next();
  };

  userModel.selectUserRoleById(data, callback);
};