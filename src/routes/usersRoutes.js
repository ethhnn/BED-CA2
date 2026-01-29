const express = require('express');
const router = express.Router();

const jwtMiddleware = require("../middlewares/jwtMiddleware");
const bcryptMiddleware = require("../middlewares/bcryptMiddleware");
const checkAdminMiddleware = require("../middlewares/checkAdminMiddleware");
const userController = require('../controllers/userController');
const userCompletionController = require('../controllers/userCompletionController');

const attachMeUserIdParam = (req, res, next) => {
  req.params.user_id = res.locals.userId;
  next();
};

// =====================
// FIXED / SPECIFIC ROUTES
// =====================

router.put("/claim",
  jwtMiddleware.verifyToken,
  userController.checkUserExistsBody,      // 404
  userController.checkNotClaimedToday,     // 409
  userController.getTop3Users,             // 403
  userController.giveLeaderboardItem,      
  userController.markClaimedToday,       
  userController.sendClaimSuccess          // 200
);

router.get("/leaderboard/top10",
  userController.getTop10Users //200
);



/* =====================
   /ME ROUTES (AUTH USER)
   ===================== */
router.get("/me",
  jwtMiddleware.verifyToken,
  attachMeUserIdParam,
  userController.checkUserExists,//404
  userController.getUserById//200
);

router.get("/me/inventory",
  jwtMiddleware.verifyToken,
  attachMeUserIdParam,
  userController.checkUserExists,//404
  userController.getInventoryByUser//200
);

router.put("/me/password",
  jwtMiddleware.verifyToken,
  attachMeUserIdParam,
  userController.checkUserExists,
  bcryptMiddleware.hashPassword, // Hashes the 'password' field in req.body
  userController.updatePasswordById // New controller method
);

router.put("/me/icon",
    jwtMiddleware.verifyToken,
    userController.updateProfilePic
);

router.delete("/me",
  jwtMiddleware.verifyToken,
  attachMeUserIdParam,
  userController.checkUserExists,   // uses req.params.user_id
  userController.deleteUserById     // you will implement
);
// =====================
// COLLECTION ROUTES
// =====================
// router.post('/',  // not used
//   userController.checkIfUserExists,//409
//   userController.createNewUser//201
// );

router.get('/',
  userController.getAllUser//200
);


// =====================
// USER-SCOPED SUB-ROUTES
// =====================
router.get("/:user_id/completions",
  jwtMiddleware.verifyToken,     
  userController.checkUserExists,  
  userCompletionController.getCompletionsByUserId 
);
router.get("/:user_id/inventory",
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userController.checkUserExists,
  userController.getInventoryByUser
);
router.put("/:user_id/inventory/:item_id", 
    jwtMiddleware.verifyToken, 
    checkAdminMiddleware.verifyAdminOrRootAdmin,
    userController.updateUserItemQuantity
);
router.delete("/:user_id/inventory/:item_id", 
    jwtMiddleware.verifyToken, 
    checkAdminMiddleware.verifyAdminOrRootAdmin,
    userController.removeUserItem
);
router.put("/:user_id/role",
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userController.validateRoleBody,
  userController.checkUserExists,
  userController.updateUserRole
);
router.put("/:user_id/points",
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userController.checkUserExists,
  userController.updateUserPoints
);
// router.get("/me/completions",  //not used
//   jwtMiddleware.verifyToken,
//   attachMeUserIdParam,
//   userController.checkUserExists,//404
//   userCompletionController.getCompletionsByUserId//200
// );

// =====================
// PARAMETER ROUTES
// =====================
router.get("/:user_id",
  userController.checkUserExistsParam, // Ensures the user exists
  userController.getUserById      // Returns the data
);
router.delete("/:user_id",
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userController.checkUserExists,
  userController.deleteUserById
);
// router.put("/:user_id",  //not used
//   jwtMiddleware.verifyToken,
//   attachMeUserIdParam,
//   userController.checkUserExists,//404 
//   userController.checkIfUserExists,//409 & 400
//   userController.updateUserById//200
// );
// router.put("/me",  //not used
//   jwtMiddleware.verifyToken,
//   attachMeUserIdParam,
//   userController.checkUserExists,//404 
//   userController.checkIfUserExists,//409 & 400
//   userController.updateUserById//200
// );


module.exports = router;