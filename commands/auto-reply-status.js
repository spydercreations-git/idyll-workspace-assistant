const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const autoReplySystem = require('../utils/autoReplySystem');
const PermissionUtils = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('auto-reply-status')
    .setDescription('Check the status of pending auto-replies'),

  async execute(interaction) {
    // Check if user has team management role
    if (!await PermissionUtils.checkTeamManagementPermission(interaction)) {
      return;
    }

    const status = autoReplySystem.getStatus();

    if (status.length === 0) {
      return await interaction.reply({
        content: '✅ No pending auto-replies. All monitored users have either replied or haven\'t been mentioned recently.',
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('🤖 Auto-Reply System Status')
      .setDescription(`${status.length} pending auto-reply(s)`)
      .setColor('#FFFFFF')
      .setTimestamp()
      .setFooter({ text: 'Idyll Productions - A Media Production Company' });

    status.forEach((item, index) => {
      const minutes = Math.floor(item.timeLeft / 60);
      const seconds = item.timeLeft % 60;
      const timeDisplay = `${minutes}m ${seconds}s`;

      embed.addFields({
        name: `${index + 1}. User <@${item.userId}>`,
        value: `**Time Left:** ${timeDisplay}\n**Message ID:** ${item.messageId}\n**Channel:** <#${item.channelId}>`,
        inline: false
      });
    });

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  }
};