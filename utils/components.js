const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { SOFTWARE_OPTIONS, CONTENT_TYPES, USER_ROLES } = require('../config/roles');

class ComponentUtils {
  static createSoftwareSelectMenu() {
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('software_select')
      .setPlaceholder('Select the software you use')
      .setMaxValues(SOFTWARE_OPTIONS.length) // Allow multiple selections
      .addOptions(
        SOFTWARE_OPTIONS.map(software => ({
          label: software.name,
          value: software.value,
          description: `I use ${software.name}`
        }))
      );

    return new ActionRowBuilder().addComponents(selectMenu);
  }

  static createContentTypeSelectMenu() {
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('content_select')
      .setPlaceholder('Select your content interests')
      .setMaxValues(CONTENT_TYPES.length) // Allow multiple selections
      .addOptions(
        CONTENT_TYPES.map(content => ({
          label: content.name,
          value: content.value,
          description: `Interested in ${content.name}`
        }))
      );

    return new ActionRowBuilder().addComponents(selectMenu);
  }

  static createRoleSelectMenu() {
    // This method is no longer used in the welcome flow
    return null;
  }

  static createInvoiceActionButtons() {
    const wrongInfoButton = new ButtonBuilder()
      .setCustomId('invoice_wrong_info')
      .setLabel('Wrong Info')
      .setStyle(ButtonStyle.Danger);

    const doneButton = new ButtonBuilder()
      .setCustomId('invoice_done')
      .setLabel('Done')
      .setStyle(ButtonStyle.Success);

    return new ActionRowBuilder().addComponents(wrongInfoButton, doneButton);
  }

  static createStatusSelectMenu() {
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('status_select')
      .setPlaceholder('Select task status')
      .addOptions([
        {
          label: 'Completed',
          value: 'completed',
          description: 'Task is finished'
        },
        {
          label: 'In Progress',
          value: 'in_progress',
          description: 'Currently working on it'
        },
        {
          label: 'Blocked',
          value: 'blocked',
          description: 'Cannot proceed due to blockers'
        }
      ]);

    return new ActionRowBuilder().addComponents(selectMenu);
  }
}

module.exports = ComponentUtils;