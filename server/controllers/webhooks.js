// controllers/webhooks.js
import { Webhook } from "svix";
import User from "../models/User.js";

export const clerkWebhooks = async (req, res) => {
  try {
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    // 👇 Verify signature & parse event
    const evt = wh.verify(req.body, {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });

    console.log("🛰️ Clerk event received:", evt.type);

    const { type, data } = evt;

    if (type === "user.created") {
      const userData = {
        _id: data.id,
        name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        email: data.email_addresses?.[0]?.email_address || "",
        image: data.image_url || "",
      };

      const existing = await User.findById(data.id);
      if (!existing) {
        await User.create(userData);
        console.log("✅ User created in MongoDB:", userData.email);
      } else {
        console.log("ℹ️ User already exists:", existing.email);
      }
    }

    if (type === "user.deleted") {
      await User.findByIdAndDelete(data.id);
      console.log("❌ User deleted from MongoDB:", data.id);
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error("❗ Webhook error:", err);
    res.status(400).json({ success: false, error: err.message });
  }
};
