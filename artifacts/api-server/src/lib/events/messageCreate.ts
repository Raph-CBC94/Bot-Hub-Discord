import { type Message } from "discord.js";
import type { BotClient } from "../bot";

// Anti-spam tracking: userId -> message timestamps
const spamTracker = new Map<string, number[]>();

export async function onMessageCreate(
  _client: BotClient,
  message: Message,
): Promise<void> {
  if (message.author.bot || !message.guild) return;

  const key = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();
  const timestamps = spamTracker.get(key) ?? [];
  const recent = timestamps.filter((t) => now - t < 5000);
  recent.push(now);
  spamTracker.set(key, recent);

  // If more than 7 messages in 5 seconds, delete the latest
  if (recent.length > 7) {
    try {
      await message.delete();
    } catch {
      // Ignore
    }
  }
}
