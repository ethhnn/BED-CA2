//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const pool = require('../services/db');

// Create a new wellness challenge
module.exports.createNewChallenge = (data, callback) => {
    const SQLSTATEMENT = `
    INSERT INTO WellnessChallenge (description, creator_id, points)
    VALUES (?, ?, ?);
    `;
    const VALUES = [data.description, data.user_id, data.points];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// Retrieve all wellness challenges
module.exports.getAllChallenges = (callback) => {
    const SQLSTATEMENT = `
    SELECT 
        wc.challenge_id, 
        wc.description, 
        wc.points, 
        wc.creator_id, 
        u.username AS creator_name,
        u.profile_pic
    FROM WellnessChallenge wc
    INNER JOIN User u ON wc.creator_id = u.user_id;
    `;
    pool.query(SQLSTATEMENT, callback);
}
// Delete a challenge by its ID
module.exports.deleteChallengeById = (data, callback) =>
{
    const SQLSTATEMENT = `
    DELETE FROM wellnesschallenge
    WHERE challenge_id = ?;
    `;
    const VALUES = [data.challenge_id];

    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Error / ownership check
module.exports.errorChecks = (data, callback) =>{
    const SQLSTATEMENT = `
    SELECT creator_id
    FROM wellnesschallenge
    WHERE challenge_id =?;
    `
    const VALUES = [data.challenge_id]
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Update an existing challenge
module.exports.updateChallengeById = (data, callback) =>{
    const SQLSTATEMENT = `
    UPDATE wellnesschallenge 
    SET  description =? ,points=?
    WHERE challenge_id = ?;
    `;
    const VALUES = [ data.description, data.points,data.challenge_id];

    pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.getChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
    SELECT * FROM WellnessChallenge
    WHERE challenge_id = ?;
    `;
    const VALUES = [data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

