const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const Otp = require("../models/Otp");
const User = require("../models/User");

// Generate a random 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Create email transporter
function createTransporter() {
  // If email credentials are not configured, use console logging
  if (
    !process.env.SMTP_USER ||
    process.env.SMTP_USER === "your_email@gmail.com"
  ) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Delete any existing OTPs for this email
    await Otp.deleteMany({ email: email.toLowerCase() });

    // Generate new OTP
    const otp = generateOTP();

    // Save OTP to database
    await Otp.create({ email: email.toLowerCase(), otp });

    // Try to send email, fallback to console
    const transporter = createTransporter();

    if (transporter) {
      await transporter.sendMail({
        from: `"Recruitment Portal" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Your Login OTP - Recruitment Portal",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #6366f1;">Recruitment Portal</h2>
            <p>Your one-time password for login:</p>
            <div style="background: #f0f0ff; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <h1 style="color: #6366f1; letter-spacing: 8px; margin: 0;">${otp}</h1>
            </div>
            <p style="color: #666;">This OTP is valid for 5 minutes. Do not share it with anyone.</p>
          </div>
        `,
      });
      console.log(`📧 OTP sent to ${email}`);
    } else {
      // Fallback: log OTP to console for development
      console.log(`\n🔑 ============================================`);
      console.log(`   OTP for ${email}: ${otp}`);
      console.log(`   ============================================\n`);
    }

    res.json({ message: "OTP sent successfully", email: email.toLowerCase() });
  } catch (err) {
    console.error("Send OTP error:", err.message);
    console.error("Error details:", err);
    res.status(500).json({
      message: "Failed to send OTP",
      error: err.message,
    });
  }
});

// POST /api/auth/verify-otp
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    // Find the OTP record
    const otpRecord = await Otp.findOne({
      email: email.toLowerCase(),
      otp: otp.toString(),
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Delete used OTP
    await Otp.deleteMany({ email: email.toLowerCase() });

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      user = await User.create({ email: email.toLowerCase() });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
});

module.exports = router;
