const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth.js');
const { errorHandler } = require('../auth');
const { OAuth2Client } = require('google-auth-library');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// [SECTION] Register User
module.exports.registerUser = (req, res) => {
    if (!req.body.email || !req.body.email.includes('@')) {
        return res.status(400).send({ message: 'Invalid email format' });
    }

    if (!req.body.password || req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be at least 8 characters long' });
    }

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

// [SECTION] Login User
module.exports.loginUser = (req, res) => {
    if (!req.body.email || !req.body.email.includes('@')) {
        return res.status(400).send({ message: 'Invalid email format' });
    }

    return User.findOne({ email: req.body.email })
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        if (!user.password) {
            return res.status(401).send({ message: 'This account uses Google sign-in. Please use Google to log in.' });
        }

        const isPasswordCorrect = bcrypt.compareSync(req.body.password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).send({ message: 'Incorrect password' });
        }

        return res.status(200).send({
            message: 'Logged in successfully',
            access: auth.createAccessToken(user)
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Login / Register via Google ID Token
module.exports.googleLogin = async (req, res) => {
    const { credential } = req.body;

    if (!credential) {
        return res.status(400).send({ message: 'Google credential is required' });
    }

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { email, given_name, family_name, sub: googleId } = payload;

        if (!email) {
            return res.status(400).send({ message: 'Google account has no email' });
        }

        let user = await User.findOne({ email });

        if (!user) {
            user = new User({
                firstName: given_name || 'Google',
                lastName: family_name || 'User',
                email,
                password: null,
                googleId
            });
            await user.save();
        } else if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
        }

        return res.status(200).send({
            message: 'Logged in with Google successfully',
            access: auth.createAccessToken(user),
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                isAdmin: user.isAdmin
            }
        });
    } catch (error) {
        console.error('Google auth error:', error);
        return res.status(401).send({ message: 'Invalid Google credential' });
    }
};

// [SECTION] Check Email Exists
module.exports.checkEmailExists = (req, res) => {
    return User.findOne({ email: req.body.email })
    .then(user => {
        return res.status(200).send({ exists: !!user });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Get User Profile Details
module.exports.getProfile = (req, res) => {
    return User.findById(req.user.id)
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        const userObj = user.toObject();
        userObj.hasPassword = !!user.password;
        delete userObj.password;

        return res.status(200).send({ user: userObj });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Update Profile — name and mobile
module.exports.updateProfile = (req, res) => {
    const { firstName, lastName, mobileNo } = req.body;

    if (!firstName || !firstName.trim()) {
        return res.status(400).send({ message: 'First name is required' });
    }

    if (!lastName || !lastName.trim()) {
        return res.status(400).send({ message: 'Last name is required' });
    }

    if (mobileNo && mobileNo.length !== 11) {
        return res.status(400).send({ message: 'Invalid mobile number' });
    }

    return User.findByIdAndUpdate(
        req.user.id,
        {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            ...(mobileNo ? { mobileNo } : {})
        },
        { new: true }
    )
    .then(user => {
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        const userObj = user.toObject();
        userObj.hasPassword = !!user.password;
        delete userObj.password;

        return res.status(200).send({
            message: 'Profile updated successfully',
            user: userObj
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Update Password
// - Accounts with a password: must send the correct currentPassword.
// - Google-only accounts (no password yet): can set a first password without one,
//   since they're already authenticated by their token.
module.exports.updatePassword = (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
        return res.status(400).send({ message: 'New password must be at least 8 characters long' });
    }

    return User.findById(req.user.id)
    .then(user => {
        if (!user) return res.status(404).send({ message: 'User not found' });

        const hadPassword = !!user.password;

        if (hadPassword) {
            if (!currentPassword) {
                return res.status(400).send({ message: 'Current password is required' });
            }

            if (currentPassword === newPassword) {
                return res.status(400).send({ message: 'New password must be different from the current one' });
            }

            const isMatch = bcrypt.compareSync(currentPassword, user.password);
            if (!isMatch) {
                return res.status(401).send({ message: 'Current password is incorrect' });
            }
        }

        user.password = bcrypt.hashSync(newPassword, 10);
        return user.save()
        .then(() => res.status(200).send({
            message: hadPassword ? 'Password updated successfully' : 'Password set successfully',
            hasPassword: true
        }));
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Set User as Admin
module.exports.setAsAdmin = (req, res) => {
    return User.findByIdAndUpdate(req.params.id, { isAdmin: true }, { new: true })
    .then(updatedUser => {
        if (!updatedUser) return res.status(404).send({ message: 'User not found' });
        updatedUser.password = undefined;
        return res.status(200).send({
            success: true,
            message: 'User updated to admin successfully',
            user: updatedUser
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Get All Users (Admin only)
module.exports.getAllUsers = (req, res) => {
    return User.find({}, '-password')
    .sort({ createdAt: -1 })
    .then(users => {
        return res.status(200).send(users);
    })
    .catch(error => auth.errorHandler(error, req, res));
};