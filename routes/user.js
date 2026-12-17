const express = require('express');
const userController = require('../controllers/user');
const { verify, verifyAdmin } = require("../auth");

const router = express.Router();

router.post("/check-email", userController.checkEmailExists);
router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);
router.post("/google-login", userController.googleLogin);

router.get("/details", verify, userController.getProfile);
router.patch("/update-profile", verify, userController.updateProfile);   // ← added
router.patch("/update-password", verify, userController.updatePassword);
router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.setAsAdmin);


router.get("/all", verify, verifyAdmin, userController.getAllUsers);

module.exports = router;