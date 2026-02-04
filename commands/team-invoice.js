const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { CHANNELS } = require('../config/roles');
const PermissionUtils = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('team-invoice')
    .setDescription('Submit a team invoice for payment'),

  async execute(interaction) {
    // Check if user has team management role
    if (!await PermissionUtils.checkTeamManagementPermission(interaction)) {
      return;
    }

    // Check if in correct channel
    if (interaction.channelId !== CHANNELS.PAYMENT_REQUESTS) {
      return await interaction.reply({
        content: `This command can only be used in <#${CHANNELS.PAYMENT_REQUESTS}>`,
        ephemeral: true
      });
    }

    const modal = new ModalBuilder()
      .setCustomId('team_invoice_modal')
      .setTitle('Team Invoice Submission');

    const billToInput = new TextInputBuilder()
      .setCustomId('bill_to')
      .setLabel('Bill To')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const roleInput = new TextInputBuilder()
      .setCustomId('role')
      .setLabel('Role')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const totalAmountInput = new TextInputBuilder()
      .setCustomId('total_amount')
      .setLabel('Total Amount')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('e.g., $1000')
      .setRequired(true);

    const paymentModeInput = new TextInputBuilder()
      .setCustomId('payment_mode')
      .setLabel('Payment Mode')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('e.g., Bank Transfer, PayPal')
      .setRequired(true);

    const noteInput = new TextInputBuilder()
      .setCustomId('note')
      .setLabel('Note (Optional)')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(billToInput),
      new ActionRowBuilder().addComponents(roleInput),
      new ActionRowBuilder().addComponents(totalAmountInput),
      new ActionRowBuilder().addComponents(paymentModeInput),
      new ActionRowBuilder().addComponents(noteInput)
    );

    await interaction.showModal(modal);
  }
};