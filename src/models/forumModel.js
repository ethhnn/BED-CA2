//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const pool = require('../services/db');

// Get all threads (latest first)
module.exports.getAllThreads = (callback) => {
    const SQL = `
        SELECT t.*, u.username, u.profile_pic,
        (SELECT COUNT(*) FROM ForumReply WHERE thread_id = t.thread_id) as reply_count
        FROM ForumThread t
        JOIN User u ON t.user_id = u.user_id
        ORDER BY t.created_at DESC;
    `;
    pool.query(SQL, callback);
};

// Get single thread with its replies
module.exports.getThreadById = (data, callback) => {
    
    const threadSQL = `
        SELECT t.*, u.username, u.profile_pic 
        FROM ForumThread t
        JOIN User u ON t.user_id = u.user_id
        WHERE t.thread_id = ?`;
    
    pool.query(threadSQL, [data.thread_id], (err, results) => {
        if (err) return callback(err, null);
        if (results.length === 0) return callback(null, null);

        const thread = results[0];
        
        const replySQL = `
            SELECT r.*, u.username, u.profile_pic
            FROM ForumReply r
            JOIN User u ON r.user_id = u.user_id
            WHERE r.thread_id = ?
            ORDER BY r.created_at ASC`;
            
        pool.query(replySQL, [data.thread_id], (err, replies) => {
            if (err) return callback(err, null);
            thread.replies = replies; // Attach replies to the thread object
            callback(null, thread);
        });
    });
};

// Insert a new forum thread (stores the author user_id, title, and content)
module.exports.createThread = (data, callback) => {
    const SQL = `INSERT INTO ForumThread (user_id, title, content) VALUES (?, ?, ?)`;
    pool.query(SQL, [data.user_id, data.title, data.content], callback);
};

// Insert a new reply under an existing thread (stores thread_id, author user_id, and reply content)
module.exports.createReply = (data, callback) => {
    const SQL = `INSERT INTO ForumReply (thread_id, user_id, content) VALUES (?, ?, ?)`;
    pool.query(SQL, [data.thread_id, data.user_id, data.content], callback);
};