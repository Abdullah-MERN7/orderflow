// import { createClient } from "redis";

// const redisClient = createClient({
//   url: process.env.REDIS_URL || "redis://localhost:6379",
//   socket: {
//     family: 0,
//   },
// });

// redisClient.on("error", (err) => {
//   console.error("Redis Error:", err);
// });

// await redisClient.connect();

// export default redisClient;


// export const incrementTokenVersion = async (userId) => {
//   const key = `user:${userId}:tokenVersion`;

//   const newVersion = await redisClient.incr(key);

//   return newVersion;
// };



import { createClient } from "redis";

const url = process.env.REDIS_URL;
const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_NAME);

let host = "MISSING";
if (url) {
  try {
    host = new URL(url).host;
  } catch {
    host = "INVALID";
  }
}
console.log("REDIS CHECK ->", host);

if (onRailway && !url) {
  throw new Error("REDIS_URL backend ko nahi mila");
}

const redisClient = createClient({
  url: url || "redis://localhost:6379",
  socket: { family: 0 },
});

redisClient.on("error", (err) => {
  console.error("Redis Error:", err.message);
});

await redisClient.connect();

export default redisClient;

export const incrementTokenVersion = async (userId) => {
  return redisClient.incr(`user:${userId}:tokenVersion`);
};