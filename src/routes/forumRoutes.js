//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const express = require('express');
const router = express.Router();
const validationMiddleware = require("../middlewares/validationMiddleware");
const forumController = require('../controllers/forumController');
const jwtMiddleware = require('../middlewares/jwtMiddleware');

/* =========================
   PUBLIC ROUTES (READ ONLY)
   ========================= */

router.get('/', forumController.getAllThreads);
router.get('/:id',validationMiddleware.validateIdParam, forumController.getThreadDetails);

/* =========================
   PROTECTED ROUTES (WRITE)
   ========================= */
router.post('/', jwtMiddleware.verifyToken,validationMiddleware.validateThread, forumController.createNewThread);
router.post('/:id/reply', jwtMiddleware.verifyToken,validationMiddleware.validateIdParam,validationMiddleware.validateReply, forumController.postReply);

module.exports = router;