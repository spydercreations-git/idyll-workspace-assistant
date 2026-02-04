const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('type')
    .setDescription('Send a message as the bot (Team Management only)'),

  async execute(interaction) {
    // Check if user has the team management role
    if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
      return await interaction.reply({
        content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member.`,
        ephemeral: true
      });
    }

    try {
      const modal = new ModalBuilder()
        .setCustomId('type_message_modal')
        .setTitle('Send Message as Bot');

      const messageInput = new TextInputBuilder()
        .setCustomId('message_content')
        .setLabel('Message Content')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Type your message here...')
        .setRequired(true)
        .setMaxLength(2000);

      modal.addComponents(
        new ActionRowBuilder().addComponents(messageInput)
      );

      await interaction.showModal(modal);
    } catch (error) {
      console.error('Error showing type message modal:', error);
      await interaction.reply({
        content: 'There was an error creating the message form. Please try again.',
        ephemeral: true
      });
    }
  }
};