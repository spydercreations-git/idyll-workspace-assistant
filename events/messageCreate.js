const { Events } = require('discord.js');
const autoReplySystem = require('../utils/autoReplySystem');

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    // Ignore bot messages
    if (message.author.bot) return;

    // Check if any monitored users were mentioned
    if (message.mentions.users.size > 0) {
      message.mentions.users.forEach(mentionedUser => {
        if (autoReplySystem.isMonitoredUser(mentionedUser.id)) {
          autoReplySystem.handleMention(message, mentionedUser.id);
        }
      });
    }

    // Check if the message author is a monitored user (they replied)
    if (autoReplySystem.isMonitoredUser(message.author.id)) {
      autoReplySystem.handleUserReply(message);
    }
  }
};