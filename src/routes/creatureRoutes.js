const express = require('express');
const router = express.Router();

const jwtMiddleware = require("../middlewares/jwtMiddleware");
const userController = require('../controllers/userController');
const creatureController = require('../controllers/creatureController');

const attachMeUserIdParam = (req, res, next) => {
  req.params.user_id = res.locals.userId;
  next();
};

// =====================
// COLLECTION ROUTES
// =====================

router.get("/",
  creatureController.getAllCreatures //200
);

// =====================
// USER-SCOPED ROUTES
// =====================

router.get("/all/:user_id",
  jwtMiddleware.verifyToken,
  userController.checkUserExists,//404
  creatureController.getAllCreaturesByUserId //200
);

// =====================
// CREATURE ACTIONS
// =====================

router.post("/start",
  jwtMiddleware.verifyToken,
  creatureController.validateStartCreature,//400
  creatureController.checkUserExists,//404
  creatureController.checkCreatureExists,//404
  creatureController.checkUserHasNoCreature,//409
  creatureController.createStarterCreature//201
);

router.put("/useitem",
  jwtMiddleware.verifyToken,
  creatureController.validateUseItemBody,//400
  creatureController.checkUserExists,//404
  creatureController.checkActiveCreatureExists,//404
  creatureController.checkInventoryHasItem,//404
  creatureController.checkInventoryQuantity,//409
  creatureController.applyDailyResetIfNeeded,
  creatureController.consumeInventoryItem,
  creatureController.increaseSatisfaction,
  creatureController.sendUseItemResult//200
);

router.put("/evolve",
  jwtMiddleware.verifyToken,
  creatureController.checkUserExists,//404
  creatureController.checkActiveCreatureExists,//404
  creatureController.applyDailyResetIfNeeded,
  creatureController.checkNotMaxStage,//409
  creatureController.checkEvolveRequirementsAND,//409
  creatureController.evolveCreature,
  creatureController.resetEvoProgress,
  creatureController.sendEvolveResult//200
);

router.post("/new",
  jwtMiddleware.verifyToken,
  creatureController.validateNewStarterBody,//400
  creatureController.checkUserExists,//404
  creatureController.checkCreatureExists,//404
  creatureController.checkAllOwnedAreStage3,//409
  creatureController.checkUserDoesNotOwnCreature,//409
  creatureController.deactivateAllCreatures,
  creatureController.createNewStarterCreature//201
);

router.put("/switch",
  jwtMiddleware.verifyToken,
  creatureController.validateSwitchBody,//400
  creatureController.checkUserExists,//404
  creatureController.checkUserOwnsCreature,//404
  creatureController.checkNotAlreadyActive,//409
  creatureController.deactivateAllCreatures,
  creatureController.activateChosenCreature//200
);

// =====================
// PARAMETER ROUTES
// =====================

router.get("/:user_id",
  jwtMiddleware.verifyToken,
  userController.checkUserExists,//404
  creatureController.getActiveCreatureById//200,404
);


module.exports = router;