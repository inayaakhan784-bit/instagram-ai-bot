
import express from "express";

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IG_USER_ID = process.env.IG_USER_ID;

const VERSION = "v27.0";

// Welcome page
app.get("/", (req, res) => {
  res.send("Instagram Free Auto DM Bot is running!");
});

// Meta webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

// Free keyword reply system
function getReply(message) {
  const msg = message.toLowerCase();

  if (msg.includes("hi") || msg.includes("hello") || msg.includes("hii")) {
    return "Hello! Welcome 😊 How can I help you?";
  }

  if (msg.includes("price") || msg.includes("cost")) {
    return "Please tell me which product you want to know about.";
  }

  if (msg.includes("how are you")) {
    return "I am fine, thank you! 😊 How are you?";
  }

  if (msg.includes("thank")) {
    return "You're welcome! 😊";
  }

  if (msg.includes("namaste") || msg.includes("नमस्ते")) {
    return "नमस्ते! 😊 बताइए, मैं आपकी क्या मदद करूँ?";
  }

  if (msg.includes("kaise ho")) {
    return "मैं ठीक हूँ! आप कैसे हैं? 😊";
  }

  if (msg.includes("kumusta")) {
    return "Mabuti naman! Ikaw, kumusta? 😊";
  }

  return "Thank you for your message! 😊 Please tell me how I can help you.";
}

// Send Instagram DM
async function sendDM(userId, message) {
  const url = `https://graph.instagram.com/${VERSION}/${IG_USER_ID}/messages`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${ACCESS_TOKEN}`
    },
    body: JSON.stringify({
      recipient: { id: userId },
      message: { text: message }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Instagram API error:", data);
  } else {
    console.log("DM sent successfully");
  }
}

// Receive Instagram messages
app.post("/webhook", (req, res) => {
  res.sendStatus(200);

  const entries = req.body.entry || [];

  for (const entry of entries) {
    const events = entry.messaging || [];

    for (const event of events) {
      if (event.message && !event.message.is_echo && event.message.text) {
        const senderId = event.sender.id;
        const reply = getReply(event.message.text);

        sendDM(senderId, reply).catch(console.error);
      }
    }
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Bot running on port ${PORT}`);
});

