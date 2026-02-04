const { TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

class PermissionUtils {
  /**
   * Check if user has team management role for task and payment features
   * @param {GuildMember} member - Discord guild member
   * @returns {boolean} - Whether user has permission
   */
  static hasTeamManagementAccess(member) {
    return member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID);
  }

  /**
   * Get permission denied message for team management features
   * @param {User} user - Discord user
   * @returns {string} - Permission denied message
   */
  static getTeamManagementDeniedMessage(user) {
    return `${user}, to use this feature you have to be an internal team member. Please contact management if you believe this is an error.`;
  }

  /**
   * Check permission and reply if denied
   * @param {CommandInteraction} interaction - Discord interaction
   * @returns {boolean} - Whether user has permission (false means already replied with error)
   */
  static async checkTeamManagementPermission(interaction) {
    if (!this.hasTeamManagementAccess(interaction.member)) {
      await interaction.reply({
        content: this.getTeamManagementDeniedMessage(interaction.user),
        ephemeral: true
      });
      return false;
    }
    return true;
  }
}

module.exports = PermissionUtils;