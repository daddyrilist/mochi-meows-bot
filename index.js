require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const prefix = process.env.PREFIX;
const LOG_CHANNEL_NAME = "mod-logs";

// 🎨 EMBEDS
function successEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(0x57F287)
    .setTitle(`✅ ${title}`)
    .setDescription(description)
    .setFooter({ text: "Mochi Meows" })
    .setTimestamp();
}

function errorEmbed(msg) {
  return new EmbedBuilder()
    .setColor(0xED4245)
    .setDescription(`❌ ${msg}`)
    .setFooter({ text: "Mochi Meows" });
}

// 📜 LOG SYSTEM
function sendLog(guild, embed) {
  const channel = guild.channels.cache.find(c => c.name === LOG_CHANNEL_NAME);
  if (channel) channel.send({ embeds: [embed] });
}

client.once("clientReady", () => {
  console.log("🐾 Mochi Meows is online!");
});

// 🧠 MAIN HANDLER (FIXED)
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const cmd = args.shift()?.toLowerCase();

  if (!cmd) return;

  // 🏓 PING
  if (cmd === "ping") {
    return message.channel.send({ embeds: [successEmbed("Pong", "Bot working 🏓")] });
  }

  // 👤 USERINFO
  if (cmd === "userinfo") {
    const member = message.mentions.members.first() || message.member;

    const roles = member.roles.cache
      .filter(r => r.id !== message.guild.id)
      .map(r => r.name)
      .join(", ") || "No roles";

    return message.channel.send({
      embeds: [
        successEmbed(
          "User Info",
          `👤 ${member.user.tag}\n🆔 ${member.id}\n🎭 ${roles}`
        )
      ]
    });
  }

  // 🖼️ AVATAR
  if (cmd === "avatar") {
    const user = message.mentions.users.first() || message.author;

    const embed = new EmbedBuilder()
      .setTitle(`${user.tag}'s Avatar`)
      .setImage(user.displayAvatarURL({ size: 1024 }))
      .setColor("Blue");

    return message.channel.send({ embeds: [embed] });
  }

  // 🌍 SERVER INFO
  if (cmd === "serverinfo") {
    const g = message.guild;

    return message.channel.send({
      embeds: [
        successEmbed(
          "Server Info",
          `Name: ${g.name}\nMembers: ${g.memberCount}\nCreated: ${g.createdAt}`
        )
      ]
    });
  }

  // ⚠️ WARN
  if (cmd === "warn") {
    const user = message.mentions.members.first();
    if (!user) return;

    const reason = args.join(" ") || "No reason";

    await user.send(`⚠️ You were warned in ${message.guild.name}\nReason: ${reason}`).catch(() => {});

    await message.channel.send({
      embeds: [successEmbed("User Warned", `${user.user.tag}\nReason: ${reason}`)]
    });

    return sendLog(
      message.guild,
      successEmbed("Warn Log", `${user.user.tag} warned\nBy: ${message.author.tag}\nReason: ${reason}`)
    );
  }

  // 🔨 BAN
  if (cmd === "ban") {
    const user = message.mentions.members.first();
    if (!user) return;

    const reason = args.join(" ") || "No reason";

    await user.send(`🔨 You were banned from ${message.guild.name}\nReason: ${reason}`).catch(() => {});
    await user.ban({ reason });

    await message.channel.send({
      embeds: [successEmbed("User Banned", `${user.user.tag}\nReason: ${reason}`)]
    });

    return sendLog(
      message.guild,
      successEmbed("Ban Log", `${user.user.tag} banned\nBy: ${message.author.tag}`)
    );
  }

  // 👢 KICK
  if (cmd === "kick") {
    const user = message.mentions.members.first();
    if (!user) return;

    const reason = args.join(" ") || "No reason";

    await user.send(`👢 You were kicked from ${message.guild.name}\nReason: ${reason}`).catch(() => {});
    await user.kick(reason);

    await message.channel.send({
      embeds: [successEmbed("User Kicked", `${user.user.tag}\nReason: ${reason}`)]
    });

    return sendLog(
      message.guild,
      successEmbed("Kick Log", `${user.user.tag} kicked\nBy: ${message.author.tag}`)
    );
  }

  // 🔇 MUTE
  if (cmd === "mute") {
    const user = message.mentions.members.first();
    if (!user) return;

    await user.timeout(10 * 60 * 1000);

    await message.channel.send({
      embeds: [successEmbed("User Muted", `${user.user.tag}`)]
    });

    return sendLog(
      message.guild,
      successEmbed("Mute Log", `${user.user.tag} muted`)
    );
  }

  // 🔊 UNMUTE
  if (cmd === "unmute") {
    const user = message.mentions.members.first();
    if (!user) return;

    await user.timeout(null);

    return message.channel.send({
      embeds: [successEmbed("User Unmuted", `${user.user.tag}`)]
    });
  }

  // 🧹 PURGE
  if (cmd === "purge") {
    const amount = parseInt(args[0]);
    if (!amount) return;

    await message.channel.bulkDelete(amount, true);

    const msg = await message.channel.send({
      embeds: [successEmbed("Purge", `Deleted ${amount} messages`)]
    });

    setTimeout(() => msg.delete(), 3000);
    return;
  }

  // 🤖 PURGE BOTS
  if (cmd === "purgebots") {
    const messages = await message.channel.messages.fetch({ limit: 100 });
    const bots = messages.filter(m => m.author.bot);

    await message.channel.bulkDelete(bots);

    return message.channel.send({
      embeds: [successEmbed("Purge Bots", "Deleted bot messages")]
    });
  }

  // 🎉 GIVEAWAY
  if (cmd === "gstart") {
    const time = parseInt(args[0]);
    const prize = args.slice(1).join(" ");

    if (!time || !prize) return;

    const embed = new EmbedBuilder()
      .setTitle("🎉 Giveaway")
      .setDescription(`Prize: ${prize}\nReact 🎉`)
      .setColor("Purple");

    const msg = await message.channel.send({ embeds: [embed] });
    await msg.react("🎉");

    setTimeout(async () => {
      const users = await msg.reactions.cache.get("🎉").users.fetch();
      const winner = users.filter(u => !u.bot).random();

      message.channel.send(`🎉 Winner: ${winner}`);
    }, time * 1000);
  }
});

client.login(process.env.TOKEN);