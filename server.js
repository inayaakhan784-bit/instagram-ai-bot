
import express from "express";

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IG_USER_ID = process.env.IG_USER_ID;
const VERSION = "v27.0";

app.get("/", (req, res) => {
  res.send("Instagram Bot is running!");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

function getReply(message) {
  const msg = (message || "").toLowerCase();

  if (msg.includes("hello") || msg.includes("hi")) {
    return "Hello! 😊 Welcome. How can I help you?";
  }

  if (msg.includes("price")) {
    return "Please tell me which product you want to know about.";
  }

  if (msg.includes("help")) {
    return "Sure! How can I help you?";
  }

  if (msg.includes("नमस्ते") || msg.includes("हेलो")) {
    return "नमस्ते! 😊 बताइए, मैं आपकी क्या मदद कर सकता हूँ?";
  }

  return "Thanks for your message! 😊 We will reply soon.";
}

async function sendDM(userId, text) {
  const response = await fetch(
    `https://graph.instagram.com/${VERSION}/${IG_USER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        recipient: { id: userId },
        message: { text }
      })
    }
  );

  const result = await response.json();
  console.log("Instagram response:", result);
}

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    const entries = req.body.entry || [];

    for (const entry of entries) {
      for (const event of entry.messaging || []) {
        const senderId = event.sender?.id;
        const message = event.message?.text;

        if (!senderId || !message || event.message?.is_echo) {
          continue;
        }

        const reply = getReply(message);
        await sendDM(senderId, reply);
      }
    }
  } catch (error) {
    console.error("Webhook error:", error);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Bot running on port ${PORT}`);
});
