const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");
const { status } = require("minecraft-server-util");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const SERVER_IP = process.env.SERVER_IP;
const SERVER_PORT = 25565;

let messageId = null;

async function getPlayerList(players) {
  if (!players || !players.sample) return "Sin datos";

  return players.sample
    .slice(0, 10)
    .map(p => `🧑 ${p.name}`)
    .join("\n");
}

async function updatePanel() {
  try {
    const channel = await client.channels.fetch(CHANNEL_ID);
    const res = await status(SERVER_IP, SERVER_PORT);

    const playerList = await getPlayerList(res.players);

    const embed = new EmbedBuilder()
      .setTitle("🟣 MineChaos Network")
      .setColor(0x9b59b6)
      .setDescription("🟢 **Servidor ONLINE**")
      .addFields(
        {
          name: "👥 Jugadores",
          value: `\`${res.players.online}/${res.players.max}\``,
          inline: true
        },
        {
          name: "🌍 IP",
          value: `\`${SERVER_IP}:${SERVER_PORT}\``,
          inline: true
        },
        {
          name: "🎮 Online ahora",
          value: playerList,
          inline: false
        }
      )
      .setFooter({ text: "MineChaos Network • live status panel" })
      .setTimestamp();

    if (!messageId) {
      const msg = await channel.send({ embeds: [embed] });
      messageId = msg.id;
    } else {
      const msg = await channel.messages.fetch(messageId);
      await msg.edit({ embeds: [embed] });
    }

  } catch {
    const channel = await client.channels.fetch(CHANNEL_ID);

    const embed = new EmbedBuilder()
      .setTitle("🟣 MineChaos Network")
      .setColor(0xe74c3c)
      .setDescription("🔴 **Servidor OFFLINE**")
      .setTimestamp();

    if (!messageId) {
      const msg = await channel.send({ embeds: [embed] });
      messageId = msg.id;
    } else {
      const msg = await channel.messages.fetch(messageId);
      await msg.edit({ embeds: [embed] });
    }
  }
}

client.once("ready", () => {
  console.log(`Bot listo como ${client.user.tag}`);

  updatePanel();
  setInterval(updatePanel, 30000);
});

client.login(TOKEN);