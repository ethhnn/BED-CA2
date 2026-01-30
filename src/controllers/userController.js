//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const userModel = require("../models/userModel.js");
/**
 * User Controller
 * ---------------
 * Handles:
 * - user listing / retrieval
 * - profile updates (username, password, icon)
 * - admin updates (role, points, inventory edits)
 * - leaderboard claim pipeline (top 3 reward, once per day)
 */

// Validates username + blocks duplicates
module.exports.checkIfUserExists = (req, res, next) => {
    const { username } = req.body;
    const currentUserId = res.locals.userId; // Set by jwtMiddleware.verifyToken

    if (username == null) {
        return res.status(400).json({ message: "Missing username." });
    }

    const data = { username };

    const callback = (error, results) => {
        if (error) {
            console.error("Error checkIfUserExists:", error);
            return res.status(500).json({ message: "Internal server error" });
        } else {
            // Check if the username exists and belongs to SOMEONE ELSE
            if (results.length > 0 && results[0].user_id !== currentUserId) {
                return res.status(409).json({
                    message: "User Already Exists."
                });
            } else {
                // Either username doesn't exist, or it's the user's own current name
                next();
            }
        }
    };

    userModel.checkIfUserExists(data, callback);
};

// Retrieves all users
module.exports.getAllUser =(req,res)=>{ 
    const callback = (error, results) => {
        if (error) {
            console.error("Error getAllUser:", error);
            return res.status(500).json({message: "Internal server error"});
        }else{
            res.status(200).json(results);
        }
    }

    userModel.getAllUser(callback);
};

// Ensures user exists before continuing
module.exports.checkUserExists = (req, res, next) =>
{
    const data = {
        user_id: req.params.user_id
    }
    const callback = (error, results) => {
        if (error) {
            console.error("Error checkUserExists:", error);
            return res.status(500).json({message: "Internal server error"});
        } else {
            if(results.length == 0) 
            {
                res.status(404).json({
                    "message": "User Does Not Exist."
                });
            }
            else{
                next();
            }
        }
    }

    userModel.checkUserExists(data, callback);
};

// Returns user details
module.exports.getUserById =(req,res)=>{ 
    const data = {
        user_id: req.params.user_id
    }
    const callback = (error, results) => {
        if (error) {
            console.error("Error getUserById:", error);
            return res.status(500).json({message: "Internal server error"});
        }else{
            res.status(200).json(results);
        }
    }

    userModel.getUserById(data,callback);
};

// Updates username and points
module.exports.updateUserById = (req, res) =>
{
    const { username,points } = req.body;
    const data = {
        user_id: req.params.user_id,
        username,
        points
    }

    const callback = (error, results) => {
        if (error) {
            console.error("Error updateUserById:", error);
            return res.status(500).json({message: "Internal server error"});
        }
        else res.status(200).json({
            "user_id":req.params.user_id,
            "username":username,
            "points":points
        });
        }

    userModel.updateUserById(data, callback);
}
module.exports.checkUserExistsParam = (req, res, next) =>{
  const data = { user_id: req.params.user_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUserExistsBody:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "User Does Not Exist." });
    }

    req.user = results[0];
    next();
  };

  userModel.checkUserExists(data, callback);
}
// Middleware: ensure user exists using body user_id
// Also stores user row into req.user
module.exports.checkUserExistsBody = (req, res, next) =>
{
  const data = { user_id: res.locals.userId};

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUserExistsBody:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "User Does Not Exist." });
    }

    req.user = results[0];
    next();
  };

  userModel.checkUserExists(data, callback);
};

// Middleware: block claiming reward more than once per day
module.exports.checkNotClaimedToday = (req, res, next) => {
  
  const lastClaim = req.user.last_leaderboard_claim;
  // Build YYYY-MM-DD string for today's date
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  if (lastClaim && String(lastClaim).slice(0, 10) === todayStr) {
    return res.status(409).json({ message: "You have already claimed today's reward." });
  }

  next();
};

// Middleware: check if user is in top 3 today, decide reward item
module.exports.getTop3Users = (req, res, next) => {
  const callback = (error, results) => {
    if (error) {
      console.error("Error getTop3Users:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    // results: [{user_id, points}, ...]
    const top3 = results.map(r => Number(r.user_id));
    const uid = Number(res.locals.userId);

    // Find user's rank (0,1,2) or not found (-1)
    const rankIndex = top3.indexOf(uid);
    if (rankIndex === -1) {
      return res.status(403).json({ message: "You are not in today's top 3." });
    }

    // rank mapping: #1 -> item 3, #2 -> item 2, #3 -> item 1
    const itemMap = [3, 2, 1];
    req.rank = rankIndex + 1;
    req.rewardItemId = itemMap[rankIndex];

    next();
  };

  userModel.selectTop3UsersByPoints(callback);
};

// Middleware: give reward item (upsert into inventory)
module.exports.giveLeaderboardItem = (req, res, next) => {
  const data = {
    user_id: res.locals.userId,
    item_id: req.rewardItemId
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error giveLeaderboardItem:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    next();
  };

  userModel.addItemToInventoryUpsert(data, callback);
};

// Middleware: mark claim date as today (prevents repeated claiming)
module.exports.markClaimedToday = (req, res, next) => {
  const data = { user_id: res.locals.userId};

  const callback = (error, results) => {
    if (error) {
      console.error("Error markClaimedToday:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    next();
  };

  userModel.updateLastLeaderboardClaimToday(data, callback);
};

// Final handler: claim success response
module.exports.sendClaimSuccess = (req, res) => {
  return res.status(200).json({
    message: "Reward claimed.",
    rank: req.rank,
    item_id: req.rewardItemId
  });
};

// Retrieves inventory list
module.exports.getInventoryByUser = (req, res) => {
  const data = { user_id: req.params.user_id };

  const callback = (error, results) => {
    if (error) {
      return res.status(500).json({ message: "Internal server error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "Inventory is empty." });
    }
    res.status(200).json(results);
  };

  userModel.getInventoryByUser(data, callback);
};

// Retrieves top 10 users by points
module.exports.getTop10Users = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      return res.status(500).json({ message: "Internal server error" });
    }
    res.status(200).json(results);
  };

  userModel.selectTopUsers({ limit: 10 }, callback);
};

// Validate request body to ensure a valid, non-root role is provided for role updates
module.exports.validateRoleBody = (req, res, next) => {
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ message: "Missing role." });
  }

  const allowed = ["admin", "user"]; // intentionally NOT allowing 'rootadmin'
  if (!allowed.includes(role)) {
    return res.status(400).json({ message: "Invalid role. Allowed: admin, user." });
  }

  next();
};

// Update a user's role (admin-only operation, self-role changes are not allowed)
module.exports.updateUserRole = (req, res) => {
  const targetUserId = Number(req.params.user_id);
  const requesterUserId = Number(res.locals.userId);
  const { role } = req.body;

  //prevent rootadmin from changing their own role
  if (targetUserId === requesterUserId) {
    return res.status(403).json({ message: "You cannot change your own role." });
  }

  const data = {
    user_id: targetUserId,
    role
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error updateUserRole:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    return res.status(200).json({
      message: "User role updated.",
      user_id: targetUserId,
      role
    });
  };

  userModel.updateUserRoleById(data, callback);
};

// Delete a user account by user ID
module.exports.deleteUserById = (req, res) => {
  const data = { user_id: req.params.user_id };

  userModel.deleteUserById(data, (err, result) => {
    if (err) {
      console.error("deleteUserById:", err);
      return res.status(500).json({ message: "Internal server error" });
    }

    // safety check (normally already handled by checkUserExists middleware)
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(204).send();
  });
};

// Update the authenticated user's password
module.exports.updatePasswordById = (req, res) => {
    const data = {
        user_id: res.locals.userId,
        password_hash: res.locals.hash // Provided by bcryptMiddleware.hashPassword
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error updatePasswordById:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
        res.status(200).json({ message: "Security key updated successfully." });
    };

    userModel.updatePasswordById(data, callback);
};

// Update the authenticated user's profile picture selection
module.exports.updateProfilePic = (req, res) => {
    const { profile_pic } = req.body;
    const userId = res.locals.userId; // From JWT middleware

    // Validate input (Must be 1-5)
    if (!profile_pic || isNaN(profile_pic) || profile_pic < 1 || profile_pic > 5) {
        return res.status(400).json({ message: "Invalid profile picture selection." });
    }

    const data = {
        user_id: userId,
        profile_pic: profile_pic
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error updateProfilePic:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
        res.status(200).json({ message: "Profile picture updated." });
    };

    userModel.updateProfilePic(data, callback);
};

// Remove inventory item (Admin)
module.exports.removeUserItem = (req, res) => {
    const data = { user_id: req.params.user_id, item_id: req.params.item_id };
    const callback = (error, results) => {
        if (error) return res.status(500).json({message: "Internal Error"});
        res.status(204).send();
    };
    userModel.deleteInventoryItem(data, callback); 
};

// Update the quantity of a specific inventory item for a user (admin-only operation)
module.exports.updateUserItemQuantity = (req, res) => {
    const { quantity } = req.body; // Get quantity from the "body"
    const { user_id, item_id } = req.params; // Get IDs from the URL

    // Validate that quantity is a number
    if (quantity === undefined || quantity === null) {
        return res.status(400).json({ message: "Quantity is required." });
    }

    const data = {
        user_id: user_id,
        item_id: item_id,
        quantity: quantity
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error updating quantity:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        res.status(200).json({ message: "Quantity updated successfully." });
    };

    userModel.updateInventoryQty(data, callback);
};

// Update a user's points (admin-only operation)
module.exports.updateUserPoints = (req, res) => {
    const { points } = req.body;
    const { user_id } = req.params;

    // Basic validation
    if (points === undefined || points === null || isNaN(points)) {
        return res.status(400).json({ message: "Valid points value required." });
    }

    const data = {
        user_id: user_id,// Target user
        points: points// New points value
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error updateUserPoints:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
        // Points updated successfully
        res.status(200).json({ message: "Points updated successfully." });
    };

    userModel.updateUserPoints(data, callback);
};

// Creates a new user
module.exports.createNewUser = (req, res) => { //not used
    const { username } = req.body;

    const data = {username};

    const callback = (error, results) => {
        if (error) {
            console.error("Error createNewUser:", error);
            return res.status(500).json({message: "Internal server error"});
        }
        else{
            res.status(201).json({
                "user_id":results.insertId,
                "username":username,
                "points": 0
            });
        }

    };

    userModel.createNewUser(data, callback);
};