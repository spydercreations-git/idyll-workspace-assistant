const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { CHANNELS, WYDT_REQUIRED_MEMBERS } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wydt')
    .setDescription('What You Did Today - Submit your daily work report'),

  async execute(interaction) {
    // Check if user is one of the required WYDT team members
    if (!WYDT_REQUIRED_MEMBERS.includes(interaction.user.id)) {
      return await interaction.reply({
        content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member. Please contact management if you believe this is an error.`,
        ephemeral: true
      });
    }

    // Check if command is used in the correct channel
    if (interaction.channelId !== CHANNELS.WYDT_REPORTS) {
      return await interaction.reply({
        content: `This command can only be used in <#${CHANNELS.WYDT_REPORTS}>`,
        ephemeral: true
      });
    }

    const modal = new ModalBuilder()
      .setCustomId('wydt_modal')
      .setTitle('Daily Work Report');

    const tasksInput = new TextInputBuilder()
      .setCustomId('tasks')
      .setLabel('Tasks worked on today')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('List the tasks you worked on today...')
      .setRequired(true);

    const timeSpentInput = new TextInputBuilder()
      .setCustomId('time_spent')
      .setLabel('Time spent')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('e.g., 8 hours, 4.5 hours')
      .setRequired(true);

    const issuesInput = new TextInputBuilder()
      .setCustomId('issues')
      .setLabel('Issues or blockers (Optional)')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Any issues or blockers you faced...')
      .setRequired(false);

    const planTomorrowInput = new TextInputBuilder()
      .setCustomId('plan_tomorrow')
      .setLabel('Plan for tomorrow')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('What do you plan to work on tomorrow...')
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(tasksInput),
      new ActionRowBuilder().addComponents(timeSpentInput),
      new ActionRowBuilder().addComponents(issuesInput),
      new ActionRowBuilder().addComponents(planTomorrowInput)
    );

    await interaction.showModal(modal);
  }
};