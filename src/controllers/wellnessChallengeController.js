//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const wellnessChallengeModel = require("../models/wellnessChallengeModel.js");
/**
 * Wellness Challenge Controller
 * -----------------------------
 * Handles CRUD operations for wellness challenges:
 * - create challenge (creator_id from JWT)
 * - retrieve all challenges
 * - update challenge (validate input + ensure challenge exists)
 * - delete challenge
 *
 * Update flow uses middleware to:
 * 1) validate request body
 * 2) confirm challenge exists
 * 3) extract creator_id for response payload
 */

// Create a new wellness challenge
module.exports.createNewChallenge = (req, res) => {
    const { description, points } = req.body;

    // creator comes from token
    const user_id = res.locals.userId;

    if (description == null || points == null) {
        return res.status(400).json({ message: "Missing Description or Points." });
    }

    const data = { description, user_id, points };

    const callback = (error, results) => {
        if (error) {
            console.error("Error createNewChallenge:", error);
            return res.status(500).json({ message: "Internal server error" });
        }

        res.status(201).json({
            challenge_id: results.insertId,
            description: description,
            creator_id: user_id,
            points: points
        });
    };

    wellnessChallengeModel.createNewChallenge(data, callback);
};

// Retrieve all challenges
module.exports.getAllChallenges =(req,res)=>{ 
    const callback = (error, results) => {
        if (error) {
            console.error("Error getAllChallenges:", error);
            return res.status(500).json({message: "Internal server error"});
        }else{
            res.status(200).json(results);
        }
    }

    wellnessChallengeModel.getAllChallenges(callback);
};

// Delete a challenge by ID
module.exports.deleteChallengeById = (req,res) =>
{
    const data = {
        challenge_id: req.params.challenge_id
    }

    const callback = (error, results) => {
        if (error) {
            console.error("Error deleteChallengeById:", error);
            return res.status(500).json({message: "Internal server error"});
        } else {
            // affectedRows = 0 means nothing deleted
            if(results.affectedRows == 0) 
            {
                res.status(404).json({
                    message: "Challenge not found."
                });
            }
            else res.status(204).send();       
        }
    }

    wellnessChallengeModel.deleteChallengeById(data, callback);
};

// Validates body + checks challenge exists + checks ownership
module.exports.errorChecks = (req,res,next) =>{
    const user_id = Number(res.locals.userId);  
    const {description,points } = req.body;
    // Body validation for update
    if (user_id == null || description == null || points==null) {
        return res.status(400).json({ message: "Missing Description, user ID or points." });
    }
    const data = {
            challenge_id: req.params.challenge_id,
            user_id,
            description,
            points
        }
        const callback = (error, results) => {
            if (error) {
                console.error("Error checkOwner:", error);
                return res.status(500).json({message: "Internal server error"});
            }
            // If challenge_id doesn't exist
            if (results.length === 0) {
                return res.status(404).json({ message: "Challenge Id not found" });
            }
                // Store creator_id for use in the next handler
                req.creator_id = results[0].creator_id;
                next()
            
        }
        wellnessChallengeModel.errorChecks(data, callback);
}

// Update challenge description + points
module.exports.updateChallengeById = (req,res) =>{
    const user_id = Number(res.locals.userId);  
    const {description,points } = req.body;
        const data = {
            challenge_id: req.params.challenge_id,
            user_id,
            description,
            points
        }
    
        const callback = (error, results) => {
            if (error) {
                console.error("Error updateChallengeById:", error);
                return res.status(500).json({message: "Internal server error"});
            }
            else res.status(200).json({
                "challenge_id":Number(req.params.challenge_id),
                "description":description,
                "creator_id":req.creator_id,
                "points":points
            });
            }
    
        wellnessChallengeModel.updateChallengeById(data, callback);
}

module.exports.getChallengeById = (req, res) => {
    const data = {
        challenge_id: req.params.challenge_id
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error getChallengeById:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        res.status(200).json(results);
    };

    wellnessChallengeModel.getChallengeById(data, callback);
};