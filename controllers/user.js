const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth.js');
const { errorHandler } = require('../auth');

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

module.exports.setAsAdmin = (req, res) => {
    return User.findByIdAndUpdate(
        req.params.userId,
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

module.exports.updatePassword = (req, res) => {
    if (!req.body.password || req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be at least 8 characters long' });
    }

    const newPassword = bcrypt.hashSync(req.body.password, 10);

    return User.findByIdAndUpdate(
        req.user.id,
        { password: newPassword },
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