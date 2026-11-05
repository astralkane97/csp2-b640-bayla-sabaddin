const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth.js');
// const { errorHandler } = require('../auth');

// Register User
module.exports.registerUser = (req, res) => {
    return User.findOne({ email: req.body.email })
    .then(existingUser => {
        if (existingUser) {
            return res.status(409).send({ message: 'Email already registered' });
        }

        let newUser = new User({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            mobileNo: req.body.mobileNo,
            password: bcrypt.hashSync(req.body.password, 10)
        });

        return newUser.save()
        .then(savedUser => {
            return res.status(201).send({
                message: 'Registered successfully',
                user: {
                    id: savedUser._id,
                    email: savedUser.email
                }
            });
        });
    })
    .catch(error => errorHandler(error, req, res));
};

// Login user
module.exports.loginUser = (req, res) => {
    return User.findOne({ email: req.body.email })
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'No email found' });
        }

        const isPasswordCorrect = bcrypt.compareSync(req.body.password, user.password);

        if (isPasswordCorrect) {
            return res.status(200).send({
                access: auth.createAccessToken(user)
            });
        } else {
            return res.status(401).send({ message: 'Email and password do not match' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

module.exports.checkEmailExists = (req, res) => {
    return User.findOne({ email: req.body.email })
    .then(user => {
        if (user) {
            return res.status(200).send({ exists: true, message: 'Email already exists' });
        } else {
            return res.status(200).send({ exists: false, message: 'Email is available' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

// Get Profile
module.exports.getProfile = (req, res) => {
    return User.findById(req.user.id)
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        } else {
            user.password = "";
            return res.status(200).send(user);
        }
    })
    .catch(error => errorHandler(error, req, res));
};

// Set as admin
module.exports.setAsAdmin = (req, res) => {
    // Aligned with the required '/users/:id/set-as-admin' route parameter pattern
    return User.findByIdAndUpdate(
        req.params.id,
        { isAdmin: true },
        { new: true }
    )
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        user.password = "";

        return res.status(200).send({
            success: true,
            message: 'User set as admin successfully',
            user: user
        });
    })
    .catch(error => errorHandler(error, req, res));
};

// Update password
module.exports.updatePassword = (req, res) => {
    // Aligned with the required 'newPassword' payload requirement
    if (!req.body.newPassword || req.body.newPassword.length < 8) {
        return res.status(400).send({ message: 'Password must be at least 8 characters long' });
    }

    const hashedNewPassword = bcrypt.hashSync(req.body.newPassword, 10);

    return User.findByIdAndUpdate(
        req.user.id,
        { password: hashedNewPassword },
        { new: true }
    )
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }
        return res.status(200).send({
            success: true,
            message: 'Password updated successfully'
        });
    })
    .catch(error => errorHandler(error, req, res));
};
