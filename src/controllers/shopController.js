//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const shopModel = require("../models/shopModel");
const userModel = require("../models/userModel");
const creatureModel = require("../models/creatureModel");
/**
 * Shop Controller
 * ---------------
 * Handles shop purchasing and retrieval of shop items.
 * Uses a middleware pipeline for purchases:
 * 1) validate input
 * 2) check user + item exists
 * 3) apply creature benefit (optional discount)
 * 4) check points
 * 5) deduct points
 * 6) update inventory
 * 7) send success response
 */

// Middleware: ensure user exists
module.exports.checkUserExists = (req, res, next) => {
  const data = { user_id: res.locals.userId};

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUserExists:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    req.user = results[0];
    next();
  };

  userModel.getUserById(data, callback);
};

// Middleware: ensure shop item exists
module.exports.checkShopItemExists = (req, res, next) => {
  const data = { item_id: req.body.item_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkShopItemExists:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "Shop item not found." });
    }

    req.itemCost = results[0].cost_points;
    req.item = results[0];
    next();
  };

  shopModel.selectShopItemById(data, callback);
};

// Middleware: check sufficient points based on qty * (discounted) unit cost
module.exports.checkSufficientPoints = (req, res, next) => {
  const qty = req.body.quantity ? Number(req.body.quantity) : 1;

  const unitCost = (req.finalUnitCost ?? Number(req.item.cost_points));

  const totalCost = unitCost * qty;

  if (Number(req.user.points) < totalCost) {
    return res.status(409).json({ message: "Insufficient points." });
  }

  req.totalCost = totalCost;
  req.qty = qty;
  next();
};

// Middleware: deduct user points for purchase
module.exports.deductUserPoints = (req, res, next) => {
  const data = {
    user_id: res.locals.userId,
    cost: req.totalCost
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error deductUserPoints:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
    next();
  };

  userModel.deductPoints(data, callback);
};

// Middleware: check if inventory row already exists for this user + item
module.exports.checkInventoryRow = (req, res, next) => {
    const data = {
        user_id: res.locals.userId,
        item_id: req.body.item_id
    };

    const callback = (error, results) => {
        if (error) {
            console.error("Error checkInventoryRow:", error);
            return res.status(500).json({ message: "Internal server error" });
        }

        // store for next middleware
        req.inventoryRow = results;      // [] or [row]
        next();
    };

    shopModel.selectInventoryRow(data, callback);
};

// Middleware: insert new inventory row or update quantity
module.exports.insertOrUpdateInventory = (req, res, next) => {
    const qty = req.qty ? req.qty : 1;

    const data = {
        user_id: res.locals.userId,
        item_id: req.body.item_id,
        quantity: qty
    };

    // if no row -> insert
    if (req.inventoryRow.length === 0) {
        const callback = (error, results) => {
            if (error) {
                console.error("Error insertInventoryRow:", error);
                return res.status(500).json({ message: "Internal server error" });
            }
            next();
        };

        return shopModel.insertInventoryRow(data, callback);
    }

    // else -> update qty
    const callback = (error, results) => {
        if (error) {
            console.error("Error updateInventoryQty:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
        next();
    };

    shopModel.updateInventoryQty(data, callback);
};

// Final handler: purchase success response
module.exports.sendBuySuccess = (req, res) => {
    return res.status(200).json({
        message: "Purchase successful.",
        spent_points: req.totalCost
    });
};

// Middleware: check user's active creature for discount benefit
module.exports.checkActiveCreatureBenefit = (req, res, next) => {
  const data = { user_id: res.locals.userId };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkActiveCreatureBenefit:", error);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Active creature not found." });
    }

    // store for next middleware
    req.activeCreature = results[0];
    next();
  };

  creatureModel.selectActiveCreatureBenefitByUserId(data, callback);
};

// Middleware: apply Aquafin discount (SHOP_DISCOUNT) to unit cost
module.exports.applyAquafinDiscount = (req, res, next) => {
  const baseCost = Number(req.itemCost); // must be set by checkShopItemExists
  req.finalUnitCost = baseCost;              // default: no discount

  if (!req.activeCreature) return next(); // safety

  const benefitType = req.activeCreature.benefit_type;
  const stage = Number(req.activeCreature.stage);
  const stage2Value = Number(req.activeCreature.stage2_value);
  const stage3Value = Number(req.activeCreature.stage3_value);

  // Stage 1: no benefit
  if (stage === 1) return next();

  // Only Aquafin benefit applies here
  if (benefitType !== "SHOP_DISCOUNT") return next();

  const discount = (stage === 2) ? stage2Value : stage3Value;

  req.finalUnitCost = Math.max(0, baseCost - discount);
  next();
};

// Retrieve all shop items
module.exports.getAllShopItems = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      return res.status(500).json({ message: "Internal server error" });
    }
    res.status(200).json(results);
  };

  shopModel.getAllShopItems(callback);
};

// Validate buy request body
module.exports.validateBuyBody = (req, res, next) => {
  const { item_id, quantity } = req.body;

  if (!item_id) {
    return res.status(400).json({
      message: "item_id is required."
    });
  }

  if (isNaN(item_id)) {
    return res.status(400).json({
      message: "item_id must be a number."
    });
  }

  // quantity optional; must be positive number if provided
  if (quantity !== undefined) {
    const q = Number(quantity);
    if (isNaN(q) || q <= 0) {
      return res.status(400).json({
        message: "quantity must be a positive number."
      });
    }
    req.qty = q; // normalize quantity
  } else {
    req.qty = 1; // default quantity
  }

  next();
};
