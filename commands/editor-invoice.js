const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { CHANNELS } = require('../config/roles');
const PermissionUtils = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('editor-invoice')
    .setDescription('Submit an editor invoice for payment'),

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
      .setCustomId('editor_invoice_modal')
      .setTitle('Editor Invoice - Part 1');

    const editorNameInput = new TextInputBuilder()
      .setCustomId('editor_name')
      .setLabel('Editor Name')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const contactInput = new TextInputBuilder()
      .setCustomId('contact')
      .setLabel('Contact')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('Email or Phone')
      .setRequired(true);

    const videoTypeInput = new TextInputBuilder()
      .setCustomId('video_type')
      .setLabel('Video Type')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('e.g., SaaS Animation, Reels, Long-form')
      .setRequired(true);

    const descriptionInput = new TextInputBuilder()
      .setCustomId('description')
      .setLabel('Description')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Detailed description of the work done...')
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(editorNameInput),
      new ActionRowBuilder().addComponents(contactInput),
      new ActionRowBuilder().addComponents(videoTypeInput),
      new ActionRowBuilder().addComponents(descriptionInput)
    );

    await interaction.showModal(modal);
  }
};