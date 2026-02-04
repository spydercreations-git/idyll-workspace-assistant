const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');
const cron = require('node-cron');
const taskDatabase = require('./utils/taskDatabase');
const { WYDT_REQUIRED_MEMBERS, CHANNELS } = require('./config/roles');
require('dotenv').config();

// Create a new client instance
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Load commands
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  } else {
    console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
  }
}

// Load events
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args));
  } else {
    client.on(event.name, (...args) => event.execute(...args));
  }
}

// Daily WYDT reminder system - runs at 10:00 PM every day
cron.schedule('0 22 * * *', async () => {
  console.log('🔔 Running daily WYDT reminder check...');
  
  try {
    // Get users who haven't submitted today
    const usersWithoutSubmission = taskDatabase.getUsersWithoutTodaySubmission(WYDT_REQUIRED_MEMBERS);
    
    if (usersWithoutSubmission.length > 0) {
      // Get the WYDT reminder channel (new channel)
      const reminderChannel = client.channels.cache.get(CHANNELS.WYDT_REMINDERS);
      
      if (reminderChannel) {
        // Create mentions for all users who haven't submitted
        const mentions = usersWithoutSubmission.map(userId => `<@${userId}>`).join(' ');
        
        await reminderChannel.send({
          content: `${mentions}\n\nReminder: You haven't submitted your daily report yet. Please get it done when you can. If you've already updated it, sorry for the disturbance please ignore this message.`
        });
        
        console.log(`📨 Sent automatic WYDT reminder to ${usersWithoutSubmission.length} team members`);
      } else {
        console.error('❌ WYDT reminder channel not found');
      }
    } else {
      console.log('✅ All required team members have submitted their daily reports');
    }
  } catch (error) {
    console.error('❌ Error in daily WYDT reminder:', error);
  }
}, {
  timezone: "Asia/Kolkata" // Adjust timezone as needed
});

// Error handling
process.on('unhandledRejection', error => {
  console.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', error => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN);