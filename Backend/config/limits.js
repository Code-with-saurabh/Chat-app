module.exports = {
    MAX_TEXT_LENGTH: 65536,
    MAX_MEDIA_BYTES: 25 * 1024 * 1024,
    MAX_AVATAR_BYTES: 5 * 1024 * 1024,
    MIN_PASSWORD_LENGTH: 6,
    MAX_PASSWORD_LENGTH: 72,
    USERNAME_PATTERN: /^[\w.\- ]{3,30}$/,
    EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    REFRESH_TOKEN_DAYS: 30,
    ACCESS_TOKEN_TTL: "15m",
};
