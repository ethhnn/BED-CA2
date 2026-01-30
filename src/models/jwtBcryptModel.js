//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const pool = require("../services/db");

//////////////////////////////////////////////////////
// SELECT USER BY USERNAME OR EMAIL (for register duplicate check)
//////////////////////////////////////////////////////
module.exports.selectUserByUsernameOrEmail = (data, callback) =>
{
  const SQLSTATEMENT = `
    SELECT user_id
    FROM User
    WHERE username = ? OR email = ?;
  `;

  const VALUES = [data.username, data.email];

  pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// INSERT USER (register)
//////////////////////////////////////////////////////
module.exports.insertUser = (data, callback) =>
{
  const SQLSTATEMENT = `
    INSERT INTO User (username, email, password_hash, points, last_leaderboard_claim)
    VALUES (?, ?, ?, 0, NULL);
  `;

  const VALUES = [data.username, data.email, data.password_hash];

  pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// SELECT USER FOR LOGIN (by username)
//////////////////////////////////////////////////////
module.exports.selectUserLoginByUsername = (data, callback) =>
{
  const SQLSTATEMENT = `
    SELECT user_id, password_hash
    FROM User
    WHERE username = ?;
  `;

  const VALUES = [data.username];

  pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// SELECT USER PUBLIC INFO (by id) - for /me
//////////////////////////////////////////////////////
module.exports.selectUserPublicById = (data, callback) =>
{
  const SQLSTATEMENT = `
    SELECT user_id, username, email, points, role, last_leaderboard_claim, profile_pic
    FROM User
    WHERE user_id = ?;
  `;

  const VALUES = [data.user_id];

  pool.query(SQLSTATEMENT, VALUES, callback);
};