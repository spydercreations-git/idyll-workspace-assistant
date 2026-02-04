const { SlashCommandBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const { TEAM_MANAGEMENT_ROLE_ID, CHANNELS } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-wydt-reminder')
    .setDescription('Set up the WYDT reminder button in the reminder channel (Team Management only)'),

  async execute(interaction) {
    // Check if user has the team management role
    if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
      return await interaction.reply({
        content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member.`,
        ephemeral: true
      });
    }

    try {
      // Get the WYDT reminders channel
      const reminderChannel = interaction.client.channels.cache.get(CHANNELS.WYDT_REMINDERS);
      
      if (!reminderChannel) {
        return await interaction.reply({
          content: `❌ WYDT reminder channel not found. Please check the channel ID: ${CHANNELS.WYDT_REMINDERS}`,
          ephemeral: true
        });
      }

      // Create the embed
      const embed = new EmbedBuilder()
        .setTitle('📋 WYDT Reminder System')
        .setDescription('**Automatic Daily Reminders**\n• Runs every day at 10:00 PM IST\n• Automatically checks who hasn\'t submitted their daily report\n• Mentions team members who need to submit\n\n**Manual Reminder**\nClick the button below to send an immediate reminder to team members who haven\'t submitted their WYDT report today.')
        .setColor('#FFFFFF')
        .setFooter({ text: 'Idyll Productions - A Media Production Company' })
        .setTimestamp();

      // Create the button
      const reminderButton = new ButtonBuilder()
        .setCustomId('manual_wydt_reminder')
        .setLabel('Send WYDT Reminder')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('🔔');

      const row = new ActionRowBuilder().addComponents(reminderButton);

      // Send the message with button to the reminder channel
      await reminderChannel.send({
        embeds: [embed],
        components: [row]
      });

      // Confirm to the user
      await interaction.reply({
        content: `✅ WYDT reminder system has been set up in <#${CHANNELS.WYDT_REMINDERS}>!`,
        ephemeral: true
      });

    } catch (error) {
      console.error('Error setting up WYDT reminder:', error);
      await interaction.reply({
        content: 'There was an error setting up the WYDT reminder system. Please try again.',
        ephemeral: true
      });
    }
  }
};