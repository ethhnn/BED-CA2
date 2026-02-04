//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const express = require('express');
const router = express.Router();

const jwtMiddleware = require("../middlewares/jwtMiddleware");
const checkAdminMiddleware = require("../middlewares/checkAdminMiddleware");
const wellnessChallengeController = require('../controllers/wellnessChallengeController');
const userCompletionController = require('../controllers/userCompletionController');

// ==========================================
// 1. COLLECTION / STATIC ROUTES 
// ==========================================

router.get('/',
  wellnessChallengeController.getAllChallenges // 200
);

router.post("/",
    jwtMiddleware.verifyToken,
    checkAdminMiddleware.verifyAdminOrRootAdmin,
    wellnessChallengeController.createNewChallenge
);

// ==========================================
// 2. SPECIFIC PARAMETER ROUTES
// ==========================================

router.get('/admin/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin, 
  wellnessChallengeController.getChallengeById
);

// ==========================================
// 3. GENERIC PARAMETER ROUTES
// ==========================================

router.get('/:challenge_id',
  userCompletionController.checkAttempts, // 404
  userCompletionController.getChallengeById // 200
);

router.post('/:challenge_id',
  jwtMiddleware.verifyToken,
  userCompletionController.checkUserExists,
  userCompletionController.checkChallengeExistsAndExtractPoints,
  userCompletionController.checkActiveCreatureAndExtractBenefit,
  userCompletionController.applyCreatureBenefitToPoints,
  userCompletionController.createCompletionRecord,
  userCompletionController.addPoints,
  userCompletionController.incrementEvoChallengeCount,
  userCompletionController.sendStatus // 201
);

router.put('/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  wellnessChallengeController.errorChecks, 
  wellnessChallengeController.updateChallengeById
);

router.delete('/:challenge_id',
  jwtMiddleware.verifyToken,
  checkAdminMiddleware.verifyAdminOrRootAdmin,
  userCompletionController.deleteCompletionById,
  wellnessChallengeController.deleteChallengeById
);

module.exports = router;