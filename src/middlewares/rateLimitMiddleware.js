//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Login Rate Limiter Middleware
 * -----------------------------
 * Protects the login endpoint against brute-force attacks
 * by limiting the number of login attempts per IP address.
 *
 * Configuration:
 * - Time window: 15 minutes
 * - Maximum attempts: 5 per IP within the window
 *
 * If the limit is exceeded, the request is blocked and
 * a 429 Too Many Requests response is returned.
 *
 * Intended usage:
 * Applied ONLY to authentication routes such as /login.
 */
const rateLimit = require('express-rate-limit');

module.exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,                   // 5 tries per IP in 15 min
    message: { message: "Too many login attempts. Try again later." }
});