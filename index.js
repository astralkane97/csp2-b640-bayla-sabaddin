const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");

require('dotenv').config();

const app = express();

app.use(express.json());

const corsOptions = {
    origin: "*",
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));


mongoose.connect(process.env.MONGODB_STRING);
mongoose.connection.once('open', () => console.log('Now connected to MongoDB Atlas'));

app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);

if (require.main === module) {
    const PORT = process.env.PORT || 3000;


    app.listen(PORT, '0.0.0.0', () => {
        console.log(`API is now online on port ${PORT}`);
    });
}

module.exports = { app, mongoose };