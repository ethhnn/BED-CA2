//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Admin / Root Admin Authorisation Middleware
 * -------------------------------------------
 * Ensures the authenticated user has sufficient privileges
 * before allowing access to protected admin endpoints.
 *
 * This middleware:
 * 1) Retrieves the user's role from the database
 * 2) Allows access only if role is 'admin' or 'rootadmin'
 * 3) Blocks all other roles with 403 Forbidden
 */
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
