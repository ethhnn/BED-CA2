//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const forumModel = require('../models/forumModel');
/**
 * Forum Controller
 * ----------------
 * Handles forum thread and reply operations:
 * - retrieving threads
 * - retrieving thread details
 * - creating new threads
 * - posting replies
 *
 * This controller follows a simple request–response pattern
 * (no multi-step middleware chains required).
 */

// Retrieve all forum threads
module.exports.getAllThreads = (req, res) => {
    forumModel.getAllThreads((err, results) => {
        if (err) return res.status(500).json({ message: "Server Error" });
        res.status(200).json(results);
    });
};

// Retrieve a single forum thread and its replies by thread ID
module.exports.getThreadDetails = (req, res) => {
    const data = { thread_id: req.params.id };
    forumModel.getThreadById(data, (err, result) => {
        if (err) return res.status(500).json({ message: "Server Error" });
        if (!result) return res.status(404).json({ message: "Thread not found" });
        res.status(200).json(result);
    });
};

// Create a new forum thread (authenticated users only)
module.exports.createNewThread = (req, res) => {
    if (!req.body.title || !req.body.content) {
        return res.status(400).json({ message: "Title and Content required" });
    }
    const data = {
        user_id: res.locals.userId, // From JWT Middleware
        title: req.body.title,
        content: req.body.content
    };
    forumModel.createThread(data, (err, result) => {
        if (err) return res.status(500).json({ message: "Server Error" });
        res.status(201).json({ message: "Thread created", threadId: result.insertId });
    });
};

// Post a reply to an existing forum thread (authenticated users only)
module.exports.postReply = (req, res) => {
    if (!req.body.content) {
        return res.status(400).json({ message: "Content required" });
    }
    const data = {
        thread_id: req.params.id,
        user_id: res.locals.userId,
        content: req.body.content
    };
    forumModel.createReply(data, (err, result) => {
        if (err) return res.status(500).json({ message: "Server Error" });
        res.status(201).json({ message: "Reply posted" });
    });
};