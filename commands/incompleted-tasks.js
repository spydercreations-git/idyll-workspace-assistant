const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const PermissionUtils = require('../utils/permissions');
const taskDatabase = require('../utils/taskDatabase');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('incompleted-tasks')
    .setDescription('View all in-progress tasks'),

  async execute(interaction) {
    // Check if user has team management role
    if (!await PermissionUtils.checkTeamManagementPermission(interaction)) {
      return;
    }

    const inProgressTasks = taskDatabase.getInProgressTasks();

    if (inProgressTasks.length === 0) {
      return await interaction.reply({
        content: '✅ No incomplete tasks found! All tasks are completed.',
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('📋 Incomplete Tasks')
      .setDescription(`Found ${inProgressTasks.length} task(s) in progress`)
      .setColor('#FFFFFF')
      .setTimestamp()
      .setFooter({ text: 'Idyll Productions - A Media Production Company' });

    // Add each task as a field
    inProgressTasks.forEach((task, index) => {
      const taskDate = task.createdAt.toLocaleDateString();
      embed.addFields({
        name: `${index + 1}. Task by <@${task.userId}>`,
        value: `**Tasks:** ${task.tasks}\n**Time Spent:** ${task.timeSpent}\n**Date:** ${taskDate}\n**Issues:** ${task.issues || 'None'}`,
        inline: false
      });
    });

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  }
};