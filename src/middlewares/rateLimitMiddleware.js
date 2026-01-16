const rateLimit = require('express-rate-limit');

module.exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,                   // 5 tries per IP in 15 min
    message: { message: "Too many login attempts. Try again later." }
});