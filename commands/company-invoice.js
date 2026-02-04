const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { CHANNELS, TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('company-invoice')
    .setDescription('Create a company invoice (Team Management only)'),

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
        .setCustomId('company_invoice_modal')
        .setTitle('Company Invoice');

      const invoiceDateInput = new TextInputBuilder()
        .setCustomId('invoice_date')
        .setLabel('Invoice Date')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('YYYY-MM-DD or leave blank for today')
        .setRequired(false);

      const billToInput = new TextInputBuilder()
        .setCustomId('bill_to')
        .setLabel('Bill To')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Company/Client name')
        .setRequired(true);

      const serviceDescInput = new TextInputBuilder()
        .setCustomId('service_description')
        .setLabel('Service Description')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Description of services provided')
        .setRequired(true);

      const quantityInput = new TextInputBuilder()
        .setCustomId('quantity')
        .setLabel('Quantity')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Number of items/services')
        .setRequired(true);

      const amountInput = new TextInputBuilder()
        .setCustomId('amount')
        .setLabel('Total Amount')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Total amount for the invoice')
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(invoiceDateInput),
        new ActionRowBuilder().addComponents(billToInput),
        new ActionRowBuilder().addComponents(serviceDescInput),
        new ActionRowBuilder().addComponents(quantityInput),
        new ActionRowBuilder().addComponents(amountInput)
      );

      await interaction.showModal(modal);
    } catch (error) {
      console.error('Error showing company invoice modal:', error);
      await interaction.reply({
        content: 'There was an error creating the invoice form. Please try again.',
        ephemeral: true
      });
    }
  }
};