// Auto-reply system for monitoring user mentions
class AutoReplySystem {
  constructor() {
    // Map to store pending mentions: userId -> { messageId, channelId, timeout, mentionedBy }
    this.pendingMentions = new Map();
    
    // User IDs to monitor for auto-replies
    this.monitoredUsers = [
      '1011509586919960596', // User 1
      '1466675809568817246', // User 2
      '1465401646770159827', // User 3
      '1465652597095665694', // User 4
      '1465994973521645589', // User 5
      '1464678780759965696', // User 6
      '1464161171283378270', // User 7
      '1439998249787199498'  // User 8
    ];
    
    // 5 minutes in milliseconds
    this.REPLY_TIMEOUT = 5 * 60 * 1000;
  }

  // Check if a user is being monitored
  isMonitoredUser(userId) {
    return this.monitoredUsers.includes(userId);
  }

  // Handle when a monitored user is mentioned
  handleMention(message, mentionedUserId) {
    if (!this.isMonitoredUser(mentionedUserId)) return;

    console.log(`📢 Monitored user ${mentionedUserId} was mentioned in message ${message.id}`);

    // Clear any existing timeout for this user
    this.clearPendingMention(mentionedUserId);

    // Set up new timeout
    const timeoutId = setTimeout(() => {
      this.sendAutoReply(message, mentionedUserId);
    }, this.REPLY_TIMEOUT);

    // Store the pending mention
    this.pendingMentions.set(mentionedUserId, {
      messageId: message.id,
      channelId: message.channel.id,
      timeout: timeoutId,
      mentionedBy: message.author.id,
      timestamp: Date.now()
    });

    console.log(`⏰ Set 10-minute timer for user ${mentionedUserId}`);
  }

  // Handle when a monitored user replies
  handleUserReply(message) {
    const userId = message.author.id;
    
    if (!this.isMonitoredUser(userId)) return;
    if (!this.pendingMentions.has(userId)) return;

    console.log(`✅ User ${userId} replied, canceling auto-reply timer`);
    this.clearPendingMention(userId);
  }

  // Clear a pending mention and its timeout
  clearPendingMention(userId) {
    const pending = this.pendingMentions.get(userId);
    if (pending) {
      clearTimeout(pending.timeout);
      this.pendingMentions.delete(userId);
      console.log(`🗑️ Cleared pending mention for user ${userId}`);
    }
  }

  // Send the auto-reply message
  async sendAutoReply(originalMessage, mentionedUserId) {
    try {
      const pending = this.pendingMentions.get(mentionedUserId);
      if (!pending) return; // Already cleared

      console.log(`🤖 Sending auto-reply for user ${mentionedUserId}`);

      await originalMessage.reply({
        content: 'They might be busy at the moment. Please give them some time, and they\'ll get back to you as soon as they can.'
      });

      // Clean up
      this.clearPendingMention(mentionedUserId);
    } catch (error) {
      console.error('Error sending auto-reply:', error);
      this.clearPendingMention(mentionedUserId);
    }
  }

  // Get status of pending mentions (for debugging)
  getStatus() {
    const status = [];
    for (const [userId, pending] of this.pendingMentions.entries()) {
      const timeLeft = this.REPLY_TIMEOUT - (Date.now() - pending.timestamp);
      status.push({
        userId,
        timeLeft: Math.max(0, Math.round(timeLeft / 1000)), // seconds
        messageId: pending.messageId,
        channelId: pending.channelId
      });
    }
    return status;
  }
}

// Export singleton instance
module.exports = new AutoReplySystem();