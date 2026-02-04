const { Events } = require('discord.js');
const EmbedUtils = require('../utils/embeds');
const ComponentUtils = require('../utils/components');
const { CHANNELS } = require('../config/roles');

// Import the userOnboardingData from the main interaction handler
// We'll create a simple Map here for this file
const userOnboardingData = new Map();

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    console.log(`🔔 NEW MEMBER JOINED: ${member.user.tag} (${member.id})`);
    
    try {
      // Create welcome embed and components
      const welcomeEmbed = EmbedUtils.createWelcomeEmbed();
      const softwareSelect = ComponentUtils.createSoftwareSelectMenu();

      // Send welcome message to designated channel
      const welcomeChannel = member.guild.channels.cache.get(CHANNELS.WELCOME_MESSAGES);
      
      if (welcomeChannel) {
        console.log(`📤 Sending welcome message to channel: ${welcomeChannel.name}`);
        
        const welcomeMessage = await welcomeChannel.send({
          content: `Welcome ${member} to Idyll Productions! Please complete your onboarding:`,
          embeds: [welcomeEmbed],
          components: [softwareSelect]
        });

        // Store message ID for later deletion and replacement
        userOnboardingData.set(member.id + '_welcome_msg', {
          messageId: welcomeMessage.id,
          channelId: welcomeChannel.id
        });

        console.log(`✅ Welcome message sent successfully for ${member.user.tag}`);
      } else {
        console.error(`❌ Welcome channel not found! Channel ID: ${CHANNELS.WELCOME_MESSAGES}`);
      }
    } catch (error) {
      console.error(`❌ Error sending welcome message to ${member.user.tag}:`, error);
    }
  },
  
  // Export the userOnboardingData so it can be accessed from interactions
  getUserOnboardingData() {
    return userOnboardingData;
  }
};