const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder, ComponentType } = require('discord.js');
const { TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Select and delete messages')
    .addIntegerOption(option =>
      option.setName('count')
        .setDescription('Number of recent messages to show for selection (1-25)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(25)
    ),

  async execute(interaction) {
    // Check permissions for server usage
    if (interaction.guild) {
      // In server - check for team management role
      if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
        return await interaction.reply({
          content: `<@${interaction.user.id}> To use this feature, you have to be an internal team member.`,
          ephemeral: true
        });
      }
    }
    // In DMs - anyone can use it (no permission check needed)

    try {
      const count = interaction.options.getInteger('count') || 10;
      
      // Check if bot has permission to read message history
      if (interaction.guild) {
        const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
        if (!botMember.permissions.has('ReadMessageHistory')) {
          return await interaction.reply({
            content: 'I don\'t have permission to read message history in this channel.',
            ephemeral: true
          });
        }
      }
      
      // Fetch recent messages
      const messages = await interaction.channel.messages.fetch({ limit: count });
      const messageArray = Array.from(messages.values()).reverse(); // Reverse to show oldest first
      
      if (messageArray.length === 0) {
        return await interaction.reply({
          content: 'No messages found to delete.',
          ephemeral: true
        });
      }

      // Create select menu options
      const options = messageArray.map((msg, index) => {
        let content = msg.content || '[No text content]';
        
        // Handle embeds
        if (msg.embeds.length > 0) {
          const embed = msg.embeds[0];
          content = embed.title || embed.description || '[Embed message]';
        }
        
        // Handle attachments
        if (msg.attachments.size > 0) {
          content = `[${msg.attachments.size} attachment(s)]`;
        }
        
        // Clean and truncate content for description
        content = content.replace(/\n/g, ' ').trim();
        if (content.length > 80) {
          content = content.substring(0, 77) + '...';
        }
        
        // Ensure content is not empty
        if (!content || content.trim() === '') {
          content = '[Empty message]';
        }
        
        const author = msg.author ? (msg.author.username || 'Unknown') : 'Unknown';
        const timestamp = msg.createdAt.toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        });
        
        // Create label (max 100 characters)
        let label = `${index + 1}. ${author}`;
        if (label.length > 100) {
          label = label.substring(0, 97) + '...';
        }
        
        // Create description (max 100 characters)
        let description = `${content} (${timestamp})`;
        if (description.length > 100) {
          description = description.substring(0, 97) + '...';
        }
        
        return {
          label: label,
          description: description,
          value: msg.id
        };
      }).filter(option => option.value && option.label && option.description); // Filter out invalid options

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('purge_select_messages')
        .setPlaceholder('Select messages to delete')
        .setMinValues(1)
        .setMaxValues(Math.min(options.length, 25));

      // Add options with additional validation
      if (options.length === 0) {
        return await interaction.reply({
          content: 'No valid messages found to delete.',
          ephemeral: true
        });
      }

      try {
        selectMenu.addOptions(options);
      } catch (error) {
        console.error('Error adding options to select menu:', error);
        return await interaction.reply({
          content: 'There was an error creating the message selection menu. Please try again.',
          ephemeral: true
        });
      }

      const row = new ActionRowBuilder().addComponents(selectMenu);

      await interaction.reply({
        content: `📋 **Message Selection**\n\nSelect the messages you want to delete from the dropdown below.\nShowing ${messageArray.length} recent messages:\n\n⚠️ **Note:** You have 15 minutes to make your selection before this expires.`,
        components: [row],
        ephemeral: true
      });

    } catch (error) {
      console.error('Error in purge command:', error);
      await interaction.reply({
        content: 'There was an error fetching messages. Please try again.',
        ephemeral: true
      });
    }
  }
};