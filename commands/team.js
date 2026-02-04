const { SlashCommandBuilder } = require('discord.js');
const EmbedUtils = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('team')
    .setDescription('Meet the Idyll Productions team members and their roles'),

  async execute(interaction) {
    const teamEmbed = EmbedUtils.createTeamIntroEmbed();

    await interaction.reply({
      embeds: [teamEmbed],
      ephemeral: true
    });
  }
};