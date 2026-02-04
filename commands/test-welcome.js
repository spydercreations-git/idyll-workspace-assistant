const { SlashCommandBuilder } = require('discord.js');
const EmbedUtils = require('../utils/embeds');
const ComponentUtils = require('../utils/components');
const { CHANNELS } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('test-welcome')
    .setDescription('Test the welcome message flow (for debugging)'),

  async execute(interaction) {
    // Only allow administrators to use this command
    if (!interaction.member.permissions.has('Administrator')) {
      return await interaction.reply({
        content: 'Only administrators can use this command.',
        ephemeral: true
      });
    }

    try {
      // Create welcome embed and components
      const welcomeEmbed = EmbedUtils.createWelcomeEmbed();
      const softwareSelect = ComponentUtils.createSoftwareSelectMenu();

      // Send welcome message to designated channel
      const welcomeChannel = interaction.client.channels.cache.get(CHANNELS.WELCOME_MESSAGES);
      
      if (welcomeChannel) {
        const welcomeMessage = await welcomeChannel.send({
          content: `Welcome ${interaction.user} to Idyll Productions! Please complete your onboarding (TEST):`,
          embeds: [welcomeEmbed],
          components: [softwareSelect]
        });

        await interaction.reply({
          content: `✅ Test welcome message sent to ${welcomeChannel.name}`,
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: `❌ Welcome channel not found! Channel ID: ${CHANNELS.WELCOME_MESSAGES}`,
          ephemeral: true
        });
      }
    } catch (error) {
      console.error('Error in test-welcome:', error);
      await interaction.reply({
        content: `❌ Error: ${error.message}`,
        ephemeral: true
      });
    }
  }
};