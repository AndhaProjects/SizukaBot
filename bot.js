require('dotenv').config();
const { 
  Client, 
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits
} = require('discord.js');

const PREFIX = "₹";
const OWNER_ROLE_NAME = "owner"; // change if needed
const commands = {
  help: {
    description: "Saari commands ki list dikhata hai"
  },
  addrole: {
    description: "@user ko @role assign karta hai"
  },
  removerole: {
    description: "@user se @role remove karta hai"
  },
  ban: {
    description: "User ko server se ban karta hai"
  },
  unban: {
    description: "User ko unban karta hai (ID se)"
  }
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.once('clientReady', () => {
  console.log(`Bot Online: ${client.user.tag}`);
});


client.on('guildMemberAdd', async (member) => {

  // 🔹 Auto Nickname
  try {
    await member.setNickname(`CC 〱 ${member.user.displayName || member.user.username}`);
  } catch {
    console.log("Nickname change nahi ho paya (role hierarchy issue ho sakta hai)");
  }
    
  // 🔹 Welcome Message
  const welcomeChannel = member.guild.channels.cache.find(
    c => c.name === "welcome"
  );

  if (welcomeChannel) {
    welcomeChannel.send(`Welcome ${member} to the server! 🎉`);
  }

  // 🔹 Auto Role
  const role = member.guild.roles.cache.find(
    r => r.name === "Member"
  );

  if (role) {
    member.roles.add(role).catch(() => {});
  }

});

// 🛡️ Main Handler
client.on('messageCreate', async (message) => {

  if (message.author.bot || !message.guild) return;

  // 🔎 Owner role check function
  const isOwner = message.member.roles.cache.some(
    role => role.name.toLowerCase() === OWNER_ROLE_NAME.toLowerCase()
  );

  // 🚫 Anti-Link (non-owners only)
  if (message.content.includes("http") && !isOwner) {
    await message.delete().catch(() => {});
    return message.channel.send(`${message.author}, links allowed nahi hai! 🚫`);
  }

  // Prefix check
  if (!message.content.startsWith(PREFIX)) return;

  // 🔒 Only Owner Role Can Use Commands
  if (!isOwner) {
    return message.reply("❌ Sirf Owner role wale hi commands use kar sakte hain.");
  }

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // 🏓 Ping
  if (command === "ping") {
    return message.reply("Pong! 🏓");
  }

  // 🧹 Clear
  if (command === "clear") {
    const amount = parseInt(args[0]);

    if (!amount || amount < 1 || amount > 100) {
      return message.reply("Use: ₹clear 1-100");
    }

    await message.channel.bulkDelete(amount, true);
    return message.channel.send(`🧹 ${amount} messages delete kar diye.`);
  }

  // 🔨 Kick
  if (command === "kick") {
    const member = message.mentions.members.first();
    if (!member) return message.reply("Use: ₹kick @user");

    await member.kick();
    return message.channel.send(`👢 ${member.user.tag} ko kick kar diya.`);
  }

  // 🔨 Ban
  if (command === "ban") {
    const member = message.mentions.members.first();
    if (!member) return message.reply("Use: ₹ban @user");

    await member.ban();
    return message.channel.send(`🔨 ${member.user.tag} ko ban kar diya.`);
  }

  // 🔓 Unban
  if (command === "unban") {
    const userId = args[0];
    if (!userId) return message.reply("Use: ₹unban USER_ID");

    try {
      await message.guild.members.unban(userId);
      return message.channel.send(`🔓 User ${userId} ko unban kar diya.`);
    } catch {
      return message.reply("User banned nahi hai ya ID galat hai.");
    }
  }

  // ⏱ Timeout
  if (command === "timeout") {
    const member = message.mentions.members.first();
    const minutes = parseInt(args[1]);

    if (!member || !minutes) {
      return message.reply("Use: ₹timeout @user 10");
    }

    await member.timeout(minutes * 60 * 1000);
    return message.channel.send(`⏱️ ${member.user.tag} ko ${minutes} min timeout diya.`);
  }
  
  // ➕ Add Role
if (command === "addrole") {

  const OWNER_ROLE_NAME = "owner";

  const isOwner = message.member.roles.cache.some(
    role => role.name.toLowerCase() === OWNER_ROLE_NAME.toLowerCase()
  );

  if (!isOwner) {
    return message.reply("❌ Sirf Owner role wale use kar sakte hain.");
  }

  const member = message.mentions.members.first();
  if (!member) {
    return message.reply("Use: ₹addrole @user @role");
  }

  let role = message.mentions.roles.first();

  // Agar role mention nahi hai to naam se search karo
  if (!role) {
    const roleName = args.slice(1).join(" ");
    role = message.guild.roles.cache.find(
      r => r.name.toLowerCase() === roleName.toLowerCase()
    );
  }

  if (!role) {
    return message.reply("❌ Ye role server me exist nahi karta.");
  }

  if (member.roles.cache.has(role.id)) {
    return message.reply("Ye user ke paas already ye role hai.");
  }

  try {
    await member.roles.add(role);
    return message.channel.send(`✅ ${member.user.tag} ko ${role.name} role de diya.`);
  } catch {
    return message.reply("Role add nahi ho paya. Role hierarchy check karo.");
  }
}
  
    // ➖ Remove Role
if (command === "removerole") {

  const OWNER_ROLE_NAME = "owner";

  const isOwner = message.member.roles.cache.some(
    role => role.name.toLowerCase() === OWNER_ROLE_NAME.toLowerCase()
  );

  if (!isOwner) {
    return message.reply("❌ Sirf Owner role wale use kar sakte hain.");
  }

  const member = message.mentions.members.first();
  if (!member) {
    return message.reply("Use: ₹removerole @user @role");
  }

  let role = message.mentions.roles.first();

  // Agar role mention nahi hai to naam se search karo
  if (!role) {
    const roleName = args.slice(1).join(" ");
    role = message.guild.roles.cache.find(
      r => r.name.toLowerCase() === roleName.toLowerCase()
    );
  }

  if (!role) {
    return message.reply("❌ Ye role server me exist nahi karta.");
  }

  if (!member.roles.cache.has(role.id)) {
    return message.reply("Ye user ke paas ye role nahi hai.");
  }

  try {
    await member.roles.remove(role);
    return message.channel.send(`✅ ${member.user.tag} se ${role.name} role remove kar diya.`);
  } catch {
    return message.reply("Role remove nahi ho paya. Role hierarchy check karo.");
  }
}
  if (command === "help") {

  let helpText = "📌 **CRFT BOT Commands**\n\n";

  for (let cmd in commands) {
    helpText += `**${PREFIX}${cmd}** → ${commands[cmd].description}\n`;
  }

  helpText += "\n⚠ Sirf Owner role wale log commands use kar sakte hain.";

  return message.channel.send(helpText);
}
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {

  const targetRoles = ["CRFT BOT", "CRFT STAFF"];

  const hadRoleBefore = oldMember.roles.cache.some(r =>
    targetRoles.includes(r.name)
  );

  const hasRoleNow = newMember.roles.cache.some(r =>
    targetRoles.includes(r.name)
  );

  try {

    // 🔹 Role add hua
    if (!hadRoleBefore && hasRoleNow) {

      const newName = `CRFT | ${newMember.user.displayName || newMember.user.username}`;
      await newMember.setNickname(newName);
    }

    // 🔹 Role remove hua
    if (hadRoleBefore && !hasRoleNow) {
      const newName = `CC 〱 ${newMember.user.displayName || newMember.user.username}`;
      await newMember.setNickname(newName); 
      // null = reset to original username
    }

  } catch {
    console.log("Nickname update nahi ho paya (hierarchy issue ho sakta hai)");
  }
  
});

client.login(process.env.TOKEN);