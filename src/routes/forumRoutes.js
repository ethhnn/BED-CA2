const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forumController');
const jwtMiddleware = require('../middlewares/jwtMiddleware');

// Public read access (or protect if you prefer)
router.get('/', forumController.getAllThreads);
router.get('/:id', forumController.getThreadDetails);

// Protected write access
router.post('/', jwtMiddleware.verifyToken, forumController.createNewThread);
router.post('/:id/reply', jwtMiddleware.verifyToken, forumController.postReply);

module.exports = router;