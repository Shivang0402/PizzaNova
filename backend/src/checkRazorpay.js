require("./config/env");

async function checkCredentials() {
  const { RAZORPAY_API_KEY: key, RAZORPAY_API_SECRET: secret } = process.env;
  if (!key || !secret) {
    console.error("Set both RAZORPAY_API_KEY and RAZORPAY_API_SECRET.");
    process.exitCode = 1;
    return;
  }
  const response = await fetch("https://api.razorpay.com/v1/orders?count=1", {
    headers: { Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64") },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  await response.body?.cancel();
  if (response.ok) {
    console.log("Razorpay accepted the credentials for reading orders.");
  } else {
    console.error(response.status === 401
      ? "Razorpay rejected the configured key pair (401)."
      : "Could not confirm credentials. HTTP " + response.status);
    process.exitCode = 1;
  }
}

checkCredentials().catch((error) => {
  console.error("Could not reach Razorpay:", error.cause?.code || error.name);
  process.exitCode = 1;
});
