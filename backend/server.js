const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const cors = require("cors");
const express = require("express");
const rateLimit = require("express-rate-limit");

const chatRoutes = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "public/images")));
const apiLimiter = rateLimit({
	windowMs: 1 * 60 * 1000,
	max: 10,
	message: {
		error: "Too many requests from this IP, please try again after a minute.",
	},
	standardHeaders: true,
	legacyHeaders: false,
});
app.use("/api/chat", apiLimiter, chatRoutes);
app.get("/health", (req, res) => {
	res.status(200).json({ status: "ok" });
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// Handle React Router fallback (SPA)
app.use((req, res, next) => {
	if (req.method === 'GET' && req.accepts('html')) {
		res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
	} else {
		next();
	}
});

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
