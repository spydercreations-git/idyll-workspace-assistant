const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { CHANNELS, TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('client-invoice')
    .setDescription('Create a client invoice (Team Management only)'),

  async execute(interaction) {
    // Check if user has the team management role
    if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
      return await interaction.reply({
        content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member.`,
        ephemeral: true
      });
    }

    // Check if in correct channel
    if (interaction.channelId !== CHANNELS.PAYMENT_REQUESTS) {
      return await interaction.reply({
        content: `This command can only be used in <#${CHANNELS.PAYMENT_REQUESTS}>`,
        ephemeral: true
      });
    }

    try {
      const modal = new ModalBuilder()
        .setCustomId('client_invoice_modal')
        .setTitle('Client Invoice - Part 1');

      const billToInput = new TextInputBuilder()
        .setCustomId('bill_to')
        .setLabel('Bill To')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Client name / company')
        .setRequired(true);

      const serviceDescInput = new TextInputBuilder()
        .setCustomId('service_description')
        .setLabel('Service Description')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Type of service provided')
        .setRequired(true);

      const quantityInput = new TextInputBuilder()
        .setCustomId('quantity')
        .setLabel('Quantity')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Number of videos or services')
        .setRequired(true);

      const perVideoAmountInput = new TextInputBuilder()
        .setCustomId('per_video_amount')
        .setLabel('Per Video Amount')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Rate per unit (e.g., 500, 1000)')
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(billToInput),
        new ActionRowBuilder().addComponents(serviceDescInput),
        new ActionRowBuilder().addComponents(quantityInput),
        new ActionRowBuilder().addComponents(perVideoAmountInput)
      );

      await interaction.showModal(modal);
    } catch (error) {
      console.error('Error showing client invoice modal:', error);
      await interaction.reply({
        content: 'There was an error creating the invoice form. Please try again.',
        ephemeral: true
      });
    }
  }
};