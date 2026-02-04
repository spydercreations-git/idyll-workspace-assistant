const { SlashCommandBuilder } = require('discord.js');
const EmbedUtils = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Learn about Idyll Productions workflow and processes'),

  async execute(interaction) {
    const helpEmbed = EmbedUtils.createHelpEmbed();

    await interaction.reply({
      embeds: [helpEmbed],
      ephemeral: true
    });
  }
};