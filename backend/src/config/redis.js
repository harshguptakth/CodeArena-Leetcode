const { createClient } = require("redis");

if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is missing");
}

const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on("connect", () => {
    console.log("Redis connecting...");
});

redisClient.on("ready", () => {
    console.log("Redis connected successfully");
});

redisClient.on("error", (error) => {
    console.error("Redis Error:", error.message);
});

module.exports = redisClient;