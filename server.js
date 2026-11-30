
import express from "express";

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
const IG_USER_ID = process.env.IG_USER_ID?.trim();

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

  return res.sendStatus(403);
});

async function sendDM(userId, message) {
  console.log("Token exists:", Boolean(ACCESS_TOKEN));
  console.log("Token length:", ACCESS_TOKEN?.length || 0);
  console.log("IG User ID exists:", Boolean(IG_USER_ID));

  if (!ACCESS_TOKEN || !IG_USER_ID) {
    console.error("Missing environment variables");
    return;
  }

  try {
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
          message: { text: message }
        })
      }
    );

    const result = await response.json();
    console.log("Instagram HTTP status:", response.status);
    console.log("Instagram response:", result);

  } catch (error) {
    console.error("DM sending error:", error.message);
  }
}

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    for (const entry of req.body.entry || []) {
      for (const event of entry.messaging || []) {
        const senderId = event.sender?.id;
        const incoming = event.message?.text;

        if (!senderId || !incoming || event.message?.is_echo) {
          continue;
        }

        const text = incoming.toLowerCase();
        let reply = "Hello! Thanks for messaging us.";

        if (text.includes("hi") || text.includes("hello")) {
          reply = "Hello! 😊 How can I help you?";
        } else if (text.includes("price")) {
          reply = "Please tell me which product price you want to know.";
        } else if (text.includes("help")) {
          reply = "Sure! How can I help you?";
        } else if (text.includes("thanks")) {
          reply = "You're welcome! 😊";
        }

        await sendDM(senderId, reply);
      }
    }
  } catch (error) {
    console.error("Webhook error:", error);
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log("Bot running on port", PORT);
});
