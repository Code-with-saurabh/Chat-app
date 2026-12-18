const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const config = require("../config/env");
const { ACCESS_TOKEN_TTL, REFRESH_TOKEN_DAYS } = require("../config/limits");

const userSchema = new mongoose.Schema({
    Username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    Email: {
        type: String,
        required: true,
        unique: true,
    },
    Password: {
        type: String,
        required: true,
    },
    ProfileImage: {
        type: String,
        default: null,
    },
    status: { type: String, default: "", maxlength: 140 },
    notificationPrefs: {
        message: { type: Boolean, default: true },
        group: { type: Boolean, default: true },
        invite: { type: Boolean, default: true },
        status: { type: Boolean, default: true },
        sound: { type: Boolean, default: true },
        desktop: { type: Boolean, default: true },
    },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "MainUser" }],
    lastSeen: {
        type: Date,
    },
    sessionsValidAfter: {
        type: Date,
    }
}, { timestamps: true });

userSchema.pre('save', function (next) {
    if (this.isModified('Password')) {
        this.Password = bcrypt.hashSync(this.Password, 10);
    }
    next();
});

userSchema.methods.comparePassword = function (candidatePassword) {
    return bcrypt.compareSync(candidatePassword, this.Password);
};

userSchema.methods.accessToken = async function () {
    const payload = {
        id: this._id,
        username: this.Username,
        email: this.Email,
    };
    return jwt.sign(payload, config.jwt.secret, { expiresIn: ACCESS_TOKEN_TTL });
};

userSchema.methods.refreshToken = async function () {
    const payload = {
        id: this._id,
        username: this.Username,
        email: this.Email,
    };
    return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: `${REFRESH_TOKEN_DAYS}d`, jwtid: crypto.randomUUID() });
};

module.exports = mongoose.model("MainUser", userSchema);
