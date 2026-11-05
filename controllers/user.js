const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth.js');
// const { errorHandler } = require('../auth');

// Register User
module.exports.registerUser = (req, res) => {
    // 1. Validate email format
    if (!req.body.email || !req.body.email.includes('@')) {
        return res.status(400).send({ message: 'Invalid email format' });
    }

    // 2. Validate password length (must be at least 8 characters)
    if (!req.body.password || req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be at least 8 characters long' });
    }

    // 3. Validate mobile number (must be exactly 11 digits)
    if (!req.body.mobileNo || req.body.mobileNo.length !== 11) {
        return res.status(400).send({ message: 'Invalid mobile number' });
    }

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
    .catch(error => auth.errorHandler(error, req, res));
};

// Login user
module.exports.loginUser = (req, res) => {
    // 1. Validate email format on login attempt
    if (!req.body.email || !req.body.email.includes('@')) {
        return res.status(400).send({ message: 'Invalid email format' });
    }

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
    .catch(error => auth.errorHandler(error, req, res));
};
