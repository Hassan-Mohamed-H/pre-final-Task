const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController")
const authMiddleware = require("../middlewares/auth");






router.get("/",authMiddleware,profileController.getprofile)
router.post("/changepassword",authMiddleware,profileController.changepassword)
router.post("/changeName",authMiddleware,profileController.changeName)
router.post("/enableOtp",authMiddleware,profileController.otpCase)










module.exports = router