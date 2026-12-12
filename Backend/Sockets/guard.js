const createSocketLimiter = (max, windowMs) => {
    let count = 0;
    let windowStart = Date.now();

    return () => {
        const now = Date.now();
        if (now - windowStart > windowMs) {
            windowStart = now;
            count = 0;
        }
        count += 1;
        return count <= max;
    };
};

module.exports = { createSocketLimiter };
