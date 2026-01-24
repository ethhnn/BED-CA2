const express = require('express');
const router = express.Router();

const jwtMiddleware = require("../middlewares/jwtMiddleware");
const checkAdminMiddleware = require("../middlewares/checkAdminMiddleware");
const wellnessChallengeController = require('../controllers/wellnessChallengeController');
const userCompletionController = require('../controllers/userCompletionController');

// =====================
// COLLECTION ROUTES
// =====================

router.post("/",
    jwtMiddleware.verifyToken,
    checkAdminMiddleware.verifyAdminOrRootAdmin,
    wellnessChallengeController.createNewChallenge
);

router.get('/',
  wellnessChallengeController.getAllChallenges //200
);

// =====================
// CHALLENGE ACTIONS
// =====================

router.post('/:challenge_id',
  jwtMiddleware.verifyToken,
  userCompletionController.checkUserExists,//404
  userCompletionController.checkChallengeExistsAndExtractPoints,//404
  userCompletionController.checkActiveCreatureAndExtractBenefit,//404
  userCompletionController.applyCreatureBenefitToPoints,
  userCompletionController.createCompletionRecord,
  userCompletionController.addPoints,
  userCompletionController.incrementEvoChallengeCount,
  userCompletionController.sendStatus//201
);

// =====================
// PARAMETER ROUTES
// =====================
// --- ADMIN-ONLY ROUTE ---
// Use this for the "Edit" button in your Admin Panel
router.get('/admin/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin, // Optional security
  userCompletionController.getChallengeById // Gets raw data even if 0 completions
);

router.get('/:challenge_id',
  userCompletionController.checkAttempts,//404
  userCompletionController.getChallengeById//200
);

router.put('/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  wellnessChallengeController.errorChecks, //400,404,403
  wellnessChallengeController.updateChallengeById//200
);

router.delete('/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userCompletionController.deleteCompletionById,
  wellnessChallengeController.deleteChallengeById//404,200
);

module.exports = router;