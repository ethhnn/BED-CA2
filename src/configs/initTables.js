//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const pool = require("../services/db");

const SQLSTATEMENT = `
SET FOREIGN_KEY_CHECKS = 0;

-- =========================
-- DROP TABLES (RESET DB)
-- =========================
DROP TABLE IF EXISTS ForumReply;
DROP TABLE IF EXISTS ForumThread;
DROP TABLE IF EXISTS UserInventory;
DROP TABLE IF EXISTS ShopItem;
DROP TABLE IF EXISTS UserCreature;
DROP TABLE IF EXISTS Creature;
DROP TABLE IF EXISTS UserCompletion;
DROP TABLE IF EXISTS WellnessChallenge;
DROP TABLE IF EXISTS User;

SET FOREIGN_KEY_CHECKS = 1;

-- =================
-- BASELINE TABLES
-- =================

CREATE TABLE User (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin', 'rootadmin') DEFAULT 'user',
  points INT DEFAULT 0,
  last_leaderboard_claim DATE,
  UNIQUE (username),
  UNIQUE (email),
  profile_pic INT DEFAULT 1
);

CREATE TABLE WellnessChallenge (
  challenge_id INT AUTO_INCREMENT PRIMARY KEY,
  creator_id INT NOT NULL,
  description TEXT NOT NULL,
  points INT NOT NULL
);

CREATE TABLE UserCompletion (
  completion_id INT AUTO_INCREMENT PRIMARY KEY,
  challenge_id INT NOT NULL,
  user_id INT NOT NULL,
  details TEXT,
  completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ===================
-- GAMIFICATION TABLES
-- ===================

CREATE TABLE Creature (
  creature_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  benefit_type VARCHAR(50) NOT NULL,
  stage2_value INT,
  stage3_value INT
);

CREATE TABLE UserCreature (
  user_creature_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  creature_id INT NOT NULL,
  stage INT DEFAULT 1,
  daily_satisfaction INT DEFAULT 0,
  evo_challenge_count INT DEFAULT 0,
  last_reset_date DATE,
  is_active TINYINT DEFAULT 1,
  UNIQUE (user_id, creature_id)
);

CREATE TABLE ShopItem (
  item_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  cost_points INT NOT NULL,
  satisfaction_gain INT NOT NULL
);

CREATE TABLE UserInventory (
  inventory_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT DEFAULT 0,
  UNIQUE (user_id, item_id)
);

-- =============
-- FORUM TABLES
-- =============

CREATE TABLE ForumThread (
  thread_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE
);

CREATE TABLE ForumReply (
  reply_id INT AUTO_INCREMENT PRIMARY KEY,
  thread_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES ForumThread(thread_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE
);

-- =================
-- SEED USERS
-- =================
INSERT INTO User (username, email, password_hash, role, points, last_leaderboard_claim, profile_pic) VALUES
('TopOne', 'topone@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'admin', 300, NULL, 1),
('TopTwo', 'toptwo@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 250, CURDATE(), 2),
('TopThree', 'topthree@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 200, NULL, 3),
('MidUser', 'miduser@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 150, NULL, 4),
('PoorUser', 'poor@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 0, NULL, 5),
('StarterUser', 'starter@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 10, NULL, 1),
('NoCreatureShopUser', 'nocs@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 100, NULL, 2),
('MaxStageUser', 'max@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 3),
('ResetTrapUser', 'reset@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 4),
('NewStarterBlockedUser', 'blocked@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 5),
('NewStarterAllowedUser', 'allowed@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 1),
('ChooseStarter', 'choose@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 0, NULL, 1),
('noActive', 'noactive@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 0, NULL, 1),
('EvolveReadyUser', 'evolve@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 2),
('NoActiveCreatureUser', 'noactivecreature@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'user', 120, NULL, 3),
('admin', 'admin@test.com', '$2b$10$/IIob1RdNbuy5Dv/7.44FOX9iCp1wFTZLk9iJAI4ixzyowS1/BSVK', 'rootadmin', 0, NULL, 5);


-- =================
-- SEED CHALLENGES
-- =================
INSERT INTO WellnessChallenge (creator_id, description, points) VALUES
(1, 'Sleep like a boss - Get 7+ hours of sleep', 10),
(1, 'Stairs over elevator? Respect. - Take the stairs today', 20),
(2, 'Digital detox (mini edition) - No phone for 1 hour', 10),
(2, 'Touch grass IRL - Take a 15-minute walk outside', 10),
(3, 'Declutter your chaos - Clean your desk or room', 20),
(3, 'No Attempts Challenge', 15);

-- =========================
-- SEED COMPLETIONS
-- =========================
INSERT INTO UserCompletion (challenge_id, user_id, details, completed_at) VALUES
(1, 4, 'seed', '2025-01-01 08:00:00'),
(2, 4, 'seed', '2025-01-01 09:00:00'),
(3, 4, 'seed', '2025-01-01 10:00:00'),
(4, 4, 'seed', '2025-01-01 11:00:00'),

(1, 11, 'seed', '2025-01-01 08:00:00'),
(1, 11, 'seed', '2025-01-01 08:00:00'),
(1, 11, 'seed', '2025-01-01 08:00:00'),
(1, 11, 'seed', '2025-01-01 08:00:00'),
(1, 11, 'seed', '2025-01-01 08:00:00'),

(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),
(1, 14, 'seed', '2025-01-01 08:00:00'),

(1, 1, 'seed', '2025-01-02 08:00:00'),
(2, 2, 'seed', '2025-01-02 09:00:00'),
(3, 3, 'seed', '2025-01-02 10:00:00');

-- =================
-- SEED CREATURES
-- =================
INSERT INTO Creature (name, description, benefit_type, stage2_value, stage3_value) VALUES
('Sproutling', 'Flat bonus points on every challenge completed', 'CHALLENGE_BONUS', 5, 10),
('Aquafin', 'Discount on every shop purchase (reduce cost)', 'SHOP_DISCOUNT', 2, 4),
('Flameling', 'Multiplier on challenge points (percentage boost)', 'CHALLENGE_MULTIPLIER', 20, 50),
('Zephyra', 'Chance to get extra bonus points when completing a challenge (luck)', 'CHALLENGE_CRIT_CHANCE', 20, 50),
('Terranox', 'Extra bonus points every N completed challenges (milestone)', 'CHALLENGE_MILESTONE', 5, 3);

-- ==========================
-- SEED USERCREATURE
-- ==========================
INSERT INTO UserCreature
(user_id, creature_id, stage, daily_satisfaction, evo_challenge_count, last_reset_date, is_active)
VALUES
(1, 2, 2, 0, 0, CURDATE(), 1),
(2, 1, 2, 0, 0, CURDATE(), 1),
(3, 3, 2, 0, 0, CURDATE(), 1),
(4, 5, 2, 100, 9, CURDATE(), 1),
(5, 4, 3, 0, 0, CURDATE(), 1),
(8, 1, 3, 100, 50, CURDATE(), 1),
(9, 1, 1, 100, 10, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 1),
(10, 2, 2, 0, 0, CURDATE(), 1),
(10, 3, 1, 0, 0, CURDATE(), 0),
(11, 4, 3, 0, 0, CURDATE(), 0),
(11, 5, 3, 0, 0, CURDATE(), 1),
(12, 1, 1, 100, 10, CURDATE(), 1),
(14, 1, 1, 100, 10, CURDATE(), 1),
(16, 1, 3, 0, 0, CURDATE(), 0),
(16, 2, 3, 0, 0, CURDATE(), 0),
(16, 3, 3, 0, 0, CURDATE(), 0),
(16, 4, 3, 0, 0, CURDATE(), 1),
(16, 5, 3, 0, 0, CURDATE(), 0);

-- =================
-- SEED SHOP ITEMS
-- =================
INSERT INTO ShopItem (name, description, cost_points, satisfaction_gain) VALUES
('Snack', 'Small food item', 5, 10),
('Toy', 'Fun toy', 10, 25),
('Deluxe Meal', 'High quality food', 20, 50);

-- =====================
-- SEED USER INVENTORIES
-- =====================
INSERT INTO UserInventory (user_id, item_id, quantity) VALUES
(1, 1, 1),
(3, 2, 0),
(11, 1, 2);

-- =================
-- SEED FORUM
-- =================
INSERT INTO ForumThread (user_id, title, content) VALUES
(1, 'Welcome to the new forum!', 'This is a seed post to test functionality.'),
(2, 'Anyone evolved a Flameling yet?', 'I need that multiplier bonus so bad.');

INSERT INTO ForumReply (thread_id, user_id, content) VALUES
(1, 2, 'Thanks! Looks cool.'),
(2, 3, 'Yeah, I got mine to stage 2 yesterday.');
`;

pool.query(SQLSTATEMENT, (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Tables created successfully:", results);
  }
  process.exit();
});