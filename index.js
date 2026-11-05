const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/user");
// const productRoutes = require("./routes/product");
// const cartRoutes = require("./routes/cart");
// const orderRoutes = require("./routes/order");

// const passport = require("passport");
// const session = require("express-session");
// require("./passport");

require('dotenv').config();

const app = express();

app.use(express.json());

const corsOptions = {
    origin: ['http://localhost:8000'],
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// app.use(session({
//     secret: process.env.clientSecret,
//     resave: false,
//     saveUninitialized: false
// }));

// app.use(passport.initialize());
// app.use(passport.session());

mongoose.connect(process.env.MONGODB_STRING);
mongoose.connection.once('open', () => console.log('Now connected to MongoDB Atlas'));

app.use("/users", userRoutes);

if (require.main === module) {
    app.listen(process.env.PORT, () => {
        console.log(`API is now online on port ${process.env.PORT || 3000}`);
    });
}

module.exports = { app, mongoose };