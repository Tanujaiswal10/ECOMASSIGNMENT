const express = require("express");
const router = express.Router();

const { register, login, getMe } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");
const { registerRules, loginRules, validate } = require("../middlewares/validate");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.get("/getMe", protect, getMe);

module.exports = router;
