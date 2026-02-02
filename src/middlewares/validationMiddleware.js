//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
const { validationResult } = require('express-validator');

module.exports.handleValidationErrors = (req, res, next) =>
{
    const errors = validationResult(req);

    if (!errors.isEmpty())
    {
        return res.status(400).json({
            message: errors.array()[0].msg
        });
    }

    next();
};

module.exports.validateIdParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid thread id" });
  }
  next();
};

module.exports.validateThread = (req, res, next) => {
  const title = (req.body.title ?? "").trim();
  const content = (req.body.content ?? "").trim();

  if (title.length < 3 || title.length > 100) {
    return res.status(400).json({ message: "Title must be 3-100 chars" });
  }
  if (content.length < 5 || content.length > 5000) {
    return res.status(400).json({ message: "Content must be 5-5000 chars" });
  }
  next();
};

module.exports.validateReply = (req, res, next) => {
  const content = (req.body.content ?? "").trim();
  if (content.length < 1 || content.length > 3000) {
    return res.status(400).json({ message: "Reply must be 1-3000 chars" });
  }
  next();
};
