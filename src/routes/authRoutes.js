const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController")



router.post("/register",authController.register)
router.post("/loginStart",authController.loginStart)
router.post("/loginverify",authController.loginverify)
router.post("/forgot_password",authController.forgot_password)
router.post("/reset_password",authController.reset_password)
router.delete("/logout",authController.logout)





module.exports = router;