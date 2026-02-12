require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Temporary OTP storage (for demo purpose)
let otpStore = {};

// Gmail transporter using .env variables
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// 🔹 Send OTP
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.json({ success: false, message: "Email is required" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore[email] = {
        otp: otp,
        expires: Date.now() + 5 * 60 * 1000 // 5 minutes
    };

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your Security OTP",
            text: `Your OTP is: ${otp}. It will expire in 5 minutes.`
        });

        res.json({ success: true, message: "OTP sent successfully" });

    } catch (error) {
        console.error(error);
        res.json({ success: false, message: "Error sending email" });
    }
});

// 🔹 Verify OTP
app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;

    if (!otpStore[email]) {
        return res.json({ success: false, message: "No OTP found" });
    }

    if (Date.now() > otpStore[email].expires) {
        delete otpStore[email];
        return res.json({ success: false, message: "OTP expired" });
    }

    if (otpStore[email].otp === otp) {
        delete otpStore[email];
        return res.json({ success: true, message: "OTP verified successfully" });
    } else {
        return res.json({ success: false, message: "Invalid OTP" });
    }
});

// Start server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});