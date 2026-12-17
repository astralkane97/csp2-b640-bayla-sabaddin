const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");

require('dotenv').config();

const app = express();

/* ============================================
   Middleware
   ============================================ */
app.use(express.json());

const corsOptions = {
    origin: [
        'http://localhost:5173',
        'http://localhost:8000',
        process.env.CLIENT_URL
    ].filter(Boolean),
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

/* ============================================
   Database
   ============================================ */
mongoose.connect(process.env.MONGODB_STRING);

mongoose.connection.once('open', () => {
    console.log('Now connected to MongoDB Atlas');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
});

/* ============================================
   Routes
   ============================================ */
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);

app.get("/", (req, res) => {
    res.send({ message: "DRIP API is running" });
});

/* ============================================
   Start server
   ============================================ */
const PORT = process.env.PORT || 4000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`API is now online on port ${PORT}`);
    });
}

module.exports = { app, mongoose };