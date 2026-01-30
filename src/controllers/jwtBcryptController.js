//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const userModel = require("../models/jwtBcryptModel");
/**
 * Auth / JWT / Bcrypt Controller
 * ------------------------------
 * Handles user registration, login, and token-based user retrieval.
 * Designed as a middleware pipeline where:
 * - each step validates or prepares data
 * - final response is handled by jwtMiddleware or sendMe
 */

//////////////////////////////////////////////////////
// CHECK REGISTER UNIQUE (username + email)
//////////////////////////////////////////////////////
module.exports.checkRegisterUnique = (req, res, next) =>
{
  const data = {
    username: req.body.username,
    email: req.body.email
  };

  const callback = (error, results) =>
  {
    if (error)
    {
      console.error("Error checkRegisterUnique:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (results.length > 0)
    {
      // If either username OR email exists, block
      return res.status(409).json({ message: "Username or email already exists." });
    }

    next();
  };

  userModel.selectUserByUsernameOrEmail(data, callback);
};

//////////////////////////////////////////////////////
// REGISTER USER (expects res.locals.hash from bcryptMiddleware.hashPassword)
//////////////////////////////////////////////////////
module.exports.registerUser = (req, res, next) =>
{
  const data = {
    username: req.body.username,
    email: req.body.email,
    password_hash: res.locals.hash
  };

  const callback = (error, results) =>
  {
    if (error)
    {
      console.error("Error registerUser:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    // Required by jwtMiddleware.generateToken
    res.locals.userId = results.insertId;
    res.locals.message = `User ${data.username} created successfully.`;
    next();
  };

  userModel.insertUser(data, callback);
};

//////////////////////////////////////////////////////
// SELECT USER BY USERNAME (LOGIN)
//////////////////////////////////////////////////////
module.exports.selectUserByUsernameForLogin = (req, res, next) =>
{
  const data = { username: req.body.username };

  const callback = (error, results) =>
  {
    if (error)
    {
      console.error("Error selectUserByUsernameForLogin:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (results.length === 0)
    {
      return res.status(401).json({ message: "Invalid username or password." });
    }

    res.locals.userId = results[0].user_id;
    res.locals.hash = results[0].password_hash;

    next();
  };

  userModel.selectUserLoginByUsername(data, callback);
};

//////////////////////////////////////////////////////
// LOGIN SUCCESS MESSAGE (so sendToken returns message)
//////////////////////////////////////////////////////
module.exports.setLoginSuccessMessage = (req, res, next) =>
{
  res.locals.message = "Login successful.";
  next();
};

//////////////////////////////////////////////////////
// SELECT USER USING TOKEN (res.locals.userId set by jwtMiddleware.verifyToken)
//////////////////////////////////////////////////////
module.exports.selectUserByIdFromToken = (req, res, next) =>
{
  const data = { user_id: res.locals.userId };

  const callback = (error, results) =>
  {
    if (error)
    {
      console.error("Error selectUserByIdFromToken:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (results.length === 0)
    {
      return res.status(404).json({ message: "User not found." });
    }

    res.locals.user = results[0];
    next();
  };

  userModel.selectUserPublicById(data, callback);
};

//////////////////////////////////////////////////////
// SEND ME RESPONSE
//////////////////////////////////////////////////////
module.exports.sendMe = (req, res, next) =>
{
  return res.status(200).json({
    user: res.locals.user
  });
};