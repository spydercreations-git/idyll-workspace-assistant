const { SlashCommandBuilder } = require('discord.js');
const taskDatabase = require('../utils/taskDatabase');
const { WYDT_REQUIRED_MEMBERS, CHANNELS, TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('check-wydt')
    .setDescription('Check who hasn\'t submitted daily reports and send reminders (Team Management only)'),

  async execute(interaction) {
    // Check if user has the team management role
    if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
      return await interaction.reply({
        content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member.`,
        ephemeral: true
      });
    }

    try {
      // Get users who haven't submitted today
      const usersWithoutSubmission = taskDatabase.getUsersWithoutTodaySubmission(WYDT_REQUIRED_MEMBERS);
      
      if (usersWithoutSubmission.length === 0) {
        return await interaction.reply({
          content: '✅ All required team members have submitted their daily reports today!',
          ephemeral: true
        });
      }

      // Get the WYDT channel
      const wydtChannel = interaction.client.channels.cache.get(CHANNELS.WYDT_REPORTS);
      
      if (!wydtChannel) {
        return await interaction.reply({
          content: '❌ WYDT channel not found.',
          ephemeral: true
        });
      }

      // Create mentions for all users who haven't submitted
      const mentions = usersWithoutSubmission.map(userId => `<@${userId}>`).join(' ');
      
      // Send reminder to WYDT channel
      await wydtChannel.send({
        content: `${mentions}\n\nReminder: You haven't submitted your daily report yet. Please get it done when you can. If you've already updated it, sorry for the disturbance please ignore this message.`
      });

      // Confirm to the user
      await interaction.reply({
        content: `📨 Sent WYDT reminder to ${usersWithoutSubmission.length} team members in <#${CHANNELS.WYDT_REPORTS}>`,
        ephemeral: true
      });

    } catch (error) {
      console.error('Error in check-wydt command:', error);
      await interaction.reply({
        content: 'There was an error checking WYDT submissions. Please try again.',
        ephemeral: true
      });
    }
  }
};