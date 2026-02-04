const { Events } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ Idyll Workspace Assistant is ready! Logged in as ${client.user.tag}`);
    console.log(`🔧 Serving ${client.guilds.cache.size} guild(s)`);
    
    // List all guilds and their member counts
    client.guilds.cache.forEach(guild => {
      console.log(`📊 Guild: ${guild.name} (${guild.id}) - ${guild.memberCount} members`);
    });
    
    // Set bot activity
    client.user.setActivity('Idyll Productions Workspace', { type: 'WATCHING' });
    
    console.log(`🎯 Bot intents: ${client.options.intents.bitfield}`);
    console.log(`📝 Listening for guild member join events...`);
  }
};