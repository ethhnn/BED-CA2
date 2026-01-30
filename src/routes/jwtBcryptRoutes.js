//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const express = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");

const validationMiddleware = require("../middlewares/validationMiddleware");
const bcryptMiddleware = require("../middlewares/bcryptMiddleware");
const jwtMiddleware = require("../middlewares/jwtMiddleware");

const jwtBcryptController = require("../controllers/jwtBcryptController");

const router = express.Router();

//////////////////////////////////////////////////////
// LOGIN RATE LIMITER
//////////////////////////////////////////////////////
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts. Try again later." }
});

//////////////////////////////////////////////////////
// REGISTER
// validate -> check email/username unique -> hash -> insert -> generate token -> send token
//////////////////////////////////////////////////////
router.post("/register",
  body("username").notEmpty().withMessage("username is required."),
  body("email").isEmail().withMessage("email must be valid."),
  body("password").isLength({ min: 8 }).withMessage("password must be at least 8 characters."),
  validationMiddleware.handleValidationErrors,

  jwtBcryptController.checkRegisterUnique,
  bcryptMiddleware.hashPassword,
  jwtBcryptController.registerUser,
  jwtMiddleware.generateToken,
  jwtMiddleware.sendToken
);

//////////////////////////////////////////////////////
// LOGIN
// limiter -> validate -> select user -> compare -> generate token -> send token
//////////////////////////////////////////////////////
router.post("/login",
  loginLimiter,
  body("username").notEmpty().withMessage("username is required."),
  body("password").notEmpty().withMessage("password is required."),
  validationMiddleware.handleValidationErrors,

  jwtBcryptController.selectUserByUsernameForLogin,
  bcryptMiddleware.comparePassword,
  jwtBcryptController.setLoginSuccessMessage,
  jwtMiddleware.generateToken,
  jwtMiddleware.sendToken
);

//////////////////////////////////////////////////////
// ME (PROTECTED)
// verify -> select user -> send user
//////////////////////////////////////////////////////
router.get("/me",
  jwtMiddleware.verifyToken,
  jwtBcryptController.selectUserByIdFromToken,
  jwtBcryptController.sendMe
);

module.exports = router;