const { Events } = require('discord.js');
const EmbedUtils = require('../utils/embeds');
const ComponentUtils = require('../utils/components');
const { CHANNELS, SOFTWARE_OPTIONS, CONTENT_TYPES, INVOICE_APPROVERS } = require('../config/roles');
const taskDatabase = require('../utils/taskDatabase');

// Store user onboarding data temporarily
const userOnboardingData = new Map();

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Handle slash commands
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        
        const errorMessage = { 
          content: 'There was an error while executing this command!', 
          ephemeral: true 
        };
        
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
    }
    
    // Handle select menu interactions
    else if (interaction.isStringSelectMenu()) {
      await handleSelectMenuInteraction(interaction);
    }
    
    // Handle button interactions
    else if (interaction.isButton()) {
      await handleButtonInteraction(interaction);
    }
    
    // Handle modal submissions
    else if (interaction.isModalSubmit()) {
      await handleModalSubmission(interaction);
    }
  }
};

async function handleSelectMenuInteraction(interaction) {
  const userId = interaction.user.id;
  
  // Handle purge message selection
  if (interaction.customId === 'purge_select_messages') {
    await handlePurgeSelection(interaction);
    return;
  }
  
  if (!userOnboardingData.has(userId)) {
    userOnboardingData.set(userId, {});
  }
  
  const userData = userOnboardingData.get(userId);

  switch (interaction.customId) {
    case 'software_select':
      userData.software = interaction.values;
      
      // Assign multiple software roles
      for (const softwareValue of interaction.values) {
        const selectedSoftware = SOFTWARE_OPTIONS.find(sw => sw.value === softwareValue);
        if (selectedSoftware) {
          const softwareRole = interaction.guild.roles.cache.get(selectedSoftware.roleId);
          if (softwareRole) {
            try {
              await interaction.member.roles.add(softwareRole);
              console.log(`Added software role: ${selectedSoftware.name} to ${interaction.user.tag}`);
            } catch (error) {
              console.error(`Failed to add software role ${selectedSoftware.name}:`, error);
            }
          }
        }
      }
      
      await interaction.update({
        content: 'Software selected! Now choose your content interests:',
        components: [ComponentUtils.createContentTypeSelectMenu()]
      });
      break;

    case 'content_select':
      userData.contentTypes = interaction.values;
      
      // Assign multiple content type roles
      for (const contentValue of interaction.values) {
        const selectedContent = CONTENT_TYPES.find(ct => ct.value === contentValue);
        if (selectedContent) {
          const contentRole = interaction.guild.roles.cache.get(selectedContent.roleId);
          if (contentRole) {
            try {
              await interaction.member.roles.add(contentRole);
              console.log(`Added content role: ${selectedContent.name} to ${interaction.user.tag}`);
            } catch (error) {
              console.error(`Failed to add content role ${selectedContent.name}:`, error);
            }
          }
        }
      }
      
      // Complete onboarding after content selection
      const softwareNames = userData.software ? userData.software.map(sw => {
        const software = SOFTWARE_OPTIONS.find(s => s.value === sw);
        return software ? software.name : sw;
      }).join(', ') : 'None selected';
      
      const contentNames = userData.contentTypes.map(ct => {
        const content = CONTENT_TYPES.find(c => c.value === ct);
        return content ? content.name : ct;
      }).join(', ');
      
      // Get the original welcome message info
      const welcomeMsgData = userOnboardingData.get(interaction.user.id + '_welcome_msg');
      
      if (welcomeMsgData) {
        try {
          // Delete the original onboarding message
          const welcomeChannel = interaction.client.channels.cache.get(welcomeMsgData.channelId);
          if (welcomeChannel) {
            const originalMessage = await welcomeChannel.messages.fetch(welcomeMsgData.messageId);
            await originalMessage.delete();
          }
        } catch (error) {
          console.log('Could not delete original welcome message:', error);
        }
      }
      
      // Update the current interaction (remove the completion message)
      await interaction.update({
        content: `Setup complete!`,
        components: [],
        embeds: []
      });
      
      // Send NEW public announcement for everyone to see
      const welcomeChannel = interaction.client.channels.cache.get(CHANNELS.WELCOME_MESSAGES);
      if (welcomeChannel) {
        const { EmbedBuilder } = require('discord.js');
        
        const announcementEmbed = new EmbedBuilder()
          .setDescription(`Welcome to Idyll Productions Workspace ${interaction.user} <@&1464580672302743776>`)
          .setColor('#FFFFFF')
          .addFields(
            { name: 'Software Skills', value: softwareNames, inline: true },
            { name: 'Content Interests', value: contentNames, inline: true }
          )
          .setImage('https://cdn.discordapp.com/attachments/1440071788301127932/1468044987890667561/Idyll_Gif.gif')
          .setFooter({ 
            text: 'Idyll Productions - A Media Production Company',
            iconURL: 'https://cdn.discordapp.com/attachments/1440071788301127932/1468044987890667561/Idyll_Gif.gif'
          })
          .setTimestamp();

        // This message will be visible to EVERYONE
        await welcomeChannel.send({
          embeds: [announcementEmbed]
        });
      }
      
      // Send team introduction privately to the user
      const teamEmbed = EmbedUtils.createTeamIntroEmbed();
      await interaction.followUp({
        content: 'Here\'s information about our team:',
        embeds: [teamEmbed],
        ephemeral: true
      });

      // Send personal welcome message via DM
      try {
        await interaction.user.send({
          content: `${interaction.user}, Welcome to Idyll Productions!\n\nThanks for completing the setup. Your software and interests have been noted, and your roles have been assigned accordingly.\n\nYou're now officially part of the workspace. If you need anything, check the relevant channels or reach out to the team.`
        });
      } catch (error) {
        console.log(`Could not send DM to ${interaction.user.tag}:`, error);
      }
      
      // Clean up user data
      userOnboardingData.delete(interaction.user.id);
      userOnboardingData.delete(interaction.user.id + '_welcome_msg');
      break;

    case 'status_select':
      const userId = interaction.user.id;
      const reportData = userOnboardingData.get(userId + '_wydt');
      
      if (!reportData) {
        return await interaction.reply({
          content: 'Error: Report data not found. Please try again.',
          ephemeral: true
        });
      }

      reportData.status = interaction.values[0].replace('_', ' ');
      // Capitalize first letter of each word
      reportData.status = reportData.status.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ');
      
      // Add task to database
      const task = taskDatabase.addTask(userId, reportData);
      
      const finalEmbed = EmbedUtils.createWydtEmbed(reportData);

      // Send to public WYDT channel for all to see
      const wydtChannel = interaction.client.channels.cache.get(CHANNELS.WYDT_REPORTS);
      
      if (wydtChannel) {
        let components = [];
        
        // If status is "In Progress", add button to mark as completed
        if (reportData.status === 'In Progress') {
          const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
          const completeButton = new ButtonBuilder()
            .setCustomId(`complete_task_${task.id}`)
            .setLabel('Mark as Completed')
            .setStyle(ButtonStyle.Success);
          
          components = [new ActionRowBuilder().addComponents(completeButton)];
        }
        
        await wydtChannel.send({
          embeds: [finalEmbed],
          components: components
        });
      }

      await interaction.update({
        content: 'Daily work report completed and posted to the team channel!',
        embeds: [finalEmbed],
        components: []
      });

      // Clean up temporary data
      userOnboardingData.delete(userId + '_wydt');
      break;
  }
}

async function handleButtonInteraction(interaction) {
  const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
  
  switch (interaction.customId) {
    case 'continue_invoice_part2':
      // Show second modal for remaining fields
      const secondModal = new ModalBuilder()
        .setCustomId('editor_invoice_modal_2')
        .setTitle('Editor Invoice - Part 2');

      const quantityInput = new TextInputBuilder()
        .setCustomId('quantity')
        .setLabel('Quantity')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Number of videos')
        .setRequired(true);

      const rateInput = new TextInputBuilder()
        .setCustomId('rate')
        .setLabel('Rate per Video')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., $50, ₹500')
        .setRequired(true);

      const paymentModeInput = new TextInputBuilder()
        .setCustomId('payment_mode')
        .setLabel('Payment Mode')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., Bank Transfer, PayPal, UPI')
        .setRequired(true);

      const paymentInfoInput = new TextInputBuilder()
        .setCustomId('payment_info')
        .setLabel('Payment Info')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Account details, PayPal email, UPI ID, etc.')
        .setRequired(true);

      secondModal.addComponents(
        new ActionRowBuilder().addComponents(quantityInput),
        new ActionRowBuilder().addComponents(rateInput),
        new ActionRowBuilder().addComponents(paymentModeInput),
        new ActionRowBuilder().addComponents(paymentInfoInput)
      );

      await interaction.showModal(secondModal);
      break;

    case 'continue_client_invoice_part2':
      // Show second modal for client invoice payment details
      const clientModal = new ModalBuilder()
        .setCustomId('client_invoice_modal_2')
        .setTitle('Client Invoice - Payment Details');

      const paymentModeClientInput = new TextInputBuilder()
        .setCustomId('payment_mode')
        .setLabel('Payment Mode')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('e.g., Bank Transfer, PayPal, UPI')
        .setRequired(true);

      const paymentInfoClientInput = new TextInputBuilder()
        .setCustomId('payment_info')
        .setLabel('Payment Information')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Account details, PayPal email, UPI ID, etc.')
        .setRequired(true);

      const noteClientInput = new TextInputBuilder()
        .setCustomId('note')
        .setLabel('Note (Optional)')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Any additional information or remarks')
        .setRequired(false);

      clientModal.addComponents(
        new ActionRowBuilder().addComponents(paymentModeClientInput),
        new ActionRowBuilder().addComponents(paymentInfoClientInput),
        new ActionRowBuilder().addComponents(noteClientInput)
      );

      await interaction.showModal(clientModal);
      break;

    case 'manual_wydt_reminder':
      await handleManualWydtReminder(interaction);
      break;

    default:
      // Handle "Mark as Completed" buttons for tasks
      if (interaction.customId.startsWith('complete_task_')) {
        const taskId = parseFloat(interaction.customId.replace('complete_task_', ''));
        const task = taskDatabase.findTaskById(taskId);
        
        if (!task) {
          return await interaction.reply({
            content: 'Task not found.',
            ephemeral: true
          });
        }
        
        // Update task status to completed
        taskDatabase.updateTaskStatus(taskId, 'Completed');
        
        // Update the embed to show completed status
        const updatedReportData = {
          ...task,
          status: 'Completed'
        };
        
        const updatedEmbed = EmbedUtils.createWydtEmbed(updatedReportData);
        
        // Remove the button and update the message
        await interaction.update({
          embeds: [updatedEmbed],
          components: []
        });
        
        await interaction.followUp({
          content: `✅ Task marked as completed by ${interaction.user}!`,
          ephemeral: false
        });
      }
      break;

    case 'invoice_wrong_info':
      // Get the original embed data to show what was wrong
      const originalEmbed = interaction.message.embeds[0];
      
      // Clear the invoice message completely
      await interaction.update({
        content: '❌ **Invoice Information Marked as Incorrect**\n\nThe invoice has been cleared. Please resubmit with correct information.',
        embeds: [],
        components: []
      });
      break;

    case 'invoice_done':
      // Check if user has permission to approve invoices
      if (!INVOICE_APPROVERS.includes(interaction.user.id)) {
        return await interaction.reply({
          content: '❌ You do not have permission to approve invoices. Only authorized personnel can approve invoices.',
          ephemeral: true
        });
      }

      try {
        // Get the original embed data
        const originalEmbed = interaction.message.embeds[0];
        
        // Send to confirmation channel
        const confirmationChannel = interaction.client.channels.cache.get(CHANNELS.INVOICE_CONFIRMATION);
        
        if (confirmationChannel) {
          await confirmationChannel.send({
            content: `✅ **Invoice Approved and Issued**\n\n**Approved by:** Mansi\n\nYour invoice has been processed and issued.`,
            embeds: [originalEmbed]
          });
          
          await interaction.reply({
            content: '✅ Invoice has been approved and sent to the confirmation channel!',
            ephemeral: true
          });
          
          // Remove the buttons from the original message
          await interaction.message.edit({
            embeds: [originalEmbed],
            components: []
          });
        } else {
          await interaction.reply({
            content: '❌ Error: Could not find confirmation channel.',
            ephemeral: true
          });
        }
      } catch (error) {
        console.error('Error handling invoice done button:', error);
        await interaction.reply({
          content: '❌ An error occurred while processing the invoice.',
          ephemeral: true
        });
      }
      break;
  }
}

async function handleModalSubmission(interaction) {
  try {
    switch (interaction.customId) {
      case 'editor_invoice_modal':
        await handleEditorInvoiceModal(interaction);
        break;
      case 'editor_invoice_modal_2':
        await handleEditorInvoiceModal2(interaction);
        break;
      case 'client_invoice_modal':
        await handleClientInvoiceModal(interaction);
        break;
      case 'client_invoice_modal_2':
        await handleClientInvoiceModal2(interaction);
        break;
      case 'company_invoice_modal':
        await handleCompanyInvoiceModal(interaction);
        break;
      case 'team_invoice_modal':
        await handleTeamInvoiceModal(interaction);
        break;
      case 'wydt_modal':
        await handleWydtModal(interaction);
        break;
      case 'type_message_modal':
        await handleTypeMessageModal(interaction);
        break;
      default:
        console.log(`Unknown modal submission: ${interaction.customId}`);
        await interaction.reply({
          content: 'Unknown form submission. Please try again.',
          ephemeral: true
        });
    }
  } catch (error) {
    console.error('Error handling modal submission:', error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: 'There was an error processing your submission. Please try again.',
        ephemeral: true
      });
    }
  }
}

async function handleEditorInvoiceModal(interaction) {
  // Store first part of data temporarily
  const firstPartData = {
    editorName: interaction.fields.getTextInputValue('editor_name'),
    contact: interaction.fields.getTextInputValue('contact'),
    videoType: interaction.fields.getTextInputValue('video_type'),
    description: interaction.fields.getTextInputValue('description')
  };

  // Store data temporarily
  userOnboardingData.set(interaction.user.id + '_invoice', firstPartData);

  // Create a button to continue to part 2
  const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
  
  const continueButton = new ButtonBuilder()
    .setCustomId('continue_invoice_part2')
    .setLabel('Continue to Part 2')
    .setStyle(ButtonStyle.Primary);

  const buttonRow = new ActionRowBuilder().addComponents(continueButton);

  await interaction.reply({
    content: '✅ **Part 1 completed!** Click the button below to continue with payment details.',
    components: [buttonRow],
    ephemeral: true
  });
}

async function handleEditorInvoiceModal2(interaction) {
  const userId = interaction.user.id;
  const firstPartData = userOnboardingData.get(userId + '_invoice');
  
  if (!firstPartData) {
    return await interaction.reply({
      content: 'Error: Invoice data not found. Please try again.',
      ephemeral: true
    });
  }

  // Auto-generate current date
  const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

  const completeData = {
    invoiceDate: currentDate,
    ...firstPartData,
    quantity: parseInt(interaction.fields.getTextInputValue('quantity')),
    rate: interaction.fields.getTextInputValue('rate'),
    paymentMode: interaction.fields.getTextInputValue('payment_mode'),
    paymentInfo: interaction.fields.getTextInputValue('payment_info')
  };

  const invoiceEmbed = EmbedUtils.createInvoiceEmbed('editor', completeData);
  const actionButtons = ComponentUtils.createInvoiceActionButtons();

  await interaction.reply({
    content: 'Editor invoice submitted! Please review and confirm:',
    embeds: [invoiceEmbed],
    components: [actionButtons]
  });

  // Clean up temporary data
  userOnboardingData.delete(userId + '_invoice');
}

async function handleClientInvoiceModal(interaction) {
  try {
    // Store first part of data temporarily
    const quantity = parseInt(interaction.fields.getTextInputValue('quantity'));
    const perVideoAmount = parseFloat(interaction.fields.getTextInputValue('per_video_amount'));
    
    // Validate numeric inputs
    if (isNaN(quantity) || isNaN(perVideoAmount) || quantity <= 0 || perVideoAmount <= 0) {
      return await interaction.reply({
        content: 'Please enter valid numbers for quantity and per video amount.',
        ephemeral: true
      });
    }
    
    const totalAmount = quantity * perVideoAmount;

    const firstPartData = {
      billTo: interaction.fields.getTextInputValue('bill_to'),
      serviceDescription: interaction.fields.getTextInputValue('service_description'),
      quantity: quantity,
      perVideoAmount: perVideoAmount,
      totalAmount: totalAmount
    };

    // Store data temporarily
    userOnboardingData.set(interaction.user.id + '_client_invoice', firstPartData);

    // Create a button to continue to part 2
    const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
    
    const continueButton = new ButtonBuilder()
      .setCustomId('continue_client_invoice_part2')
      .setLabel('Continue to Payment Details')
      .setStyle(ButtonStyle.Primary);

    const buttonRow = new ActionRowBuilder().addComponents(continueButton);

    await interaction.reply({
      content: `✅ **Part 1 completed!**\n\n**Bill To:** ${firstPartData.billTo}\n**Service:** ${firstPartData.serviceDescription}\n**Quantity:** ${firstPartData.quantity}\n**Per Video Amount:** ${firstPartData.perVideoAmount}\n**Total Amount:** ${firstPartData.totalAmount}\n\nClick the button below to continue with payment details.`,
      components: [buttonRow],
      ephemeral: true
    });
  } catch (error) {
    console.error('Error in handleClientInvoiceModal:', error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: 'There was an error processing your invoice. Please try again.',
        ephemeral: true
      });
    }
  }
}

async function handleClientInvoiceModal2(interaction) {
  try {
    const userId = interaction.user.id;
    const firstPartData = userOnboardingData.get(userId + '_client_invoice');
    
    if (!firstPartData) {
      return await interaction.reply({
        content: 'Error: Invoice data not found. Please try again.',
        ephemeral: true
      });
    }

    // Auto-generate current date
    const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    const completeData = {
      invoiceDate: currentDate,
      ...firstPartData,
      paymentMode: interaction.fields.getTextInputValue('payment_mode'),
      paymentInfo: interaction.fields.getTextInputValue('payment_info'),
      note: interaction.fields.getTextInputValue('note') || 'N/A'
    };

    const invoiceEmbed = EmbedUtils.createInvoiceEmbed('client', completeData);
    const actionButtons = ComponentUtils.createInvoiceActionButtons();

    await interaction.reply({
      content: 'Client invoice submitted! Please review and confirm:',
      embeds: [invoiceEmbed],
      components: [actionButtons]
    });

    // Clean up temporary data
    userOnboardingData.delete(userId + '_client_invoice');
  } catch (error) {
    console.error('Error in handleClientInvoiceModal2:', error);
    await interaction.reply({
      content: 'There was an error completing your invoice. Please try again.',
      ephemeral: true
    });
  }
}

async function handleCompanyInvoiceModal(interaction) {
  try {
    // Auto-generate current date if not provided
    let invoiceDate = interaction.fields.getTextInputValue('invoice_date');
    if (!invoiceDate || invoiceDate.trim() === '') {
      invoiceDate = new Date().toISOString().split('T')[0];
    }

    const invoiceData = {
      invoiceDate: invoiceDate,
      billTo: interaction.fields.getTextInputValue('bill_to'),
      serviceDescription: interaction.fields.getTextInputValue('service_description'),
      quantity: parseInt(interaction.fields.getTextInputValue('quantity')),
      amount: interaction.fields.getTextInputValue('amount'),
      totalAmount: interaction.fields.getTextInputValue('amount'), // Same as amount for company invoice
      paymentMode: 'To be determined',
      paymentInfo: 'To be determined',
      note: 'N/A'
    };

    const invoiceEmbed = EmbedUtils.createInvoiceEmbed('company', invoiceData);
    const actionButtons = ComponentUtils.createInvoiceActionButtons();

    await interaction.reply({
      content: 'Company invoice submitted! Please review and confirm:',
      embeds: [invoiceEmbed],
      components: [actionButtons]
    });
  } catch (error) {
    console.error('Error in handleCompanyInvoiceModal:', error);
    await interaction.reply({
      content: 'There was an error processing your company invoice. Please try again.',
      ephemeral: true
    });
  }
}

async function handleTeamInvoiceModal(interaction) {
  const invoiceData = {
    billTo: interaction.fields.getTextInputValue('bill_to'),
    role: interaction.fields.getTextInputValue('role'),
    totalAmount: interaction.fields.getTextInputValue('total_amount'),
    paymentMode: interaction.fields.getTextInputValue('payment_mode'),
    note: interaction.fields.getTextInputValue('note')
  };

  const invoiceEmbed = EmbedUtils.createInvoiceEmbed('team', invoiceData);
  const actionButtons = ComponentUtils.createInvoiceActionButtons();

  await interaction.reply({
    content: 'Team invoice submitted! Please review and confirm:',
    embeds: [invoiceEmbed],
    components: [actionButtons]
  });
}

async function handleWydtModal(interaction) {
  const reportData = {
    userId: interaction.user.id,
    tasks: interaction.fields.getTextInputValue('tasks'),
    timeSpent: interaction.fields.getTextInputValue('time_spent'),
    issues: interaction.fields.getTextInputValue('issues'),
    planTomorrow: interaction.fields.getTextInputValue('plan_tomorrow'),
    status: 'In Progress' // Default status, will be updated by select menu
  };

  const reportEmbed = EmbedUtils.createWydtEmbed(reportData);
  const statusSelect = ComponentUtils.createStatusSelectMenu();

  await interaction.reply({
    content: 'Daily report submitted! Please select your task status:',
    embeds: [reportEmbed],
    components: [statusSelect],
    ephemeral: true
  });

  // Store report data temporarily for status update
  userOnboardingData.set(interaction.user.id + '_wydt', reportData);
}

async function handleTypeMessageModal(interaction) {
  try {
    const messageContent = interaction.fields.getTextInputValue('message_content');
    
    // Send the message to the current channel
    await interaction.channel.send({
      content: messageContent
    });

    // Confirm to the user that the message was sent
    await interaction.reply({
      content: `✅ Message sent successfully!`,
      ephemeral: true
    });
  } catch (error) {
    console.error('Error in handleTypeMessageModal:', error);
    await interaction.reply({
      content: 'There was an error sending your message. Please try again.',
      ephemeral: true
    });
  }
}

async function handleManualWydtReminder(interaction) {
  try {
    const taskDatabase = require('../utils/taskDatabase');
    const { WYDT_REQUIRED_MEMBERS, CHANNELS } = require('../config/roles');
    
    // Get users who haven't submitted today
    const usersWithoutSubmission = taskDatabase.getUsersWithoutTodaySubmission(WYDT_REQUIRED_MEMBERS);
    
    if (usersWithoutSubmission.length === 0) {
      return await interaction.reply({
        content: '✅ All required team members have submitted their daily reports today!',
        ephemeral: true
      });
    }

    // Get the specific WYDT reminder channel
    const reminderChannel = interaction.client.channels.cache.get(CHANNELS.WYDT_REMINDERS);
    
    if (!reminderChannel) {
      return await interaction.reply({
        content: `❌ WYDT reminder channel not found. Channel ID: ${CHANNELS.WYDT_REMINDERS}`,
        ephemeral: true
      });
    }

    // Create mentions for all users who haven't submitted
    const mentions = usersWithoutSubmission.map(userId => `<@${userId}>`).join(' ');
    
    // Send reminder to the specific channel (1440071788301127932)
    await reminderChannel.send({
      content: `${mentions}\n\nReminder: You haven't submitted your daily report yet. Please get it done when you can. If you've already updated it, sorry for the disturbance please ignore this message.`
    });

    // Confirm to the user who clicked the button
    await interaction.reply({
      content: `🔔 Manual WYDT reminder sent to ${usersWithoutSubmission.length} team members in <#${CHANNELS.WYDT_REMINDERS}>!`,
      ephemeral: true
    });

    console.log(`📨 Manual WYDT reminder sent by ${interaction.user.tag} to ${usersWithoutSubmission.length} team members in channel: ${CHANNELS.WYDT_REMINDERS}`);

  } catch (error) {
    console.error('Error in handleManualWydtReminder:', error);
    await interaction.reply({
      content: 'There was an error sending the manual reminder. Please try again.',
      ephemeral: true
    });
  }
}

async function handlePurgeSelection(interaction) {
  try {
    const selectedMessageIds = interaction.values;
    const { TEAM_MANAGEMENT_ROLE_ID } = require('../config/roles');
    
    // Double-check permissions for server usage
    if (interaction.guild) {
      if (!interaction.member.roles.cache.has(TEAM_MANAGEMENT_ROLE_ID)) {
        return await interaction.reply({
          content: 'You do not have permission to delete messages in this server.',
          ephemeral: true
        });
      }
    }

    // Acknowledge the interaction immediately to prevent timeout
    await interaction.deferReply({ ephemeral: true });

    let deletedCount = 0;
    let failedCount = 0;
    const errors = [];

    // Delete selected messages
    for (const messageId of selectedMessageIds) {
      try {
        const message = await interaction.channel.messages.fetch(messageId);
        
        // Check if message can be deleted
        if (interaction.guild) {
          // In server - check if message is older than 14 days (Discord limitation)
          const messageAge = Date.now() - message.createdTimestamp;
          const fourteenDays = 14 * 24 * 60 * 60 * 1000;
          
          if (messageAge > fourteenDays) {
            errors.push(`Message from ${message.author.username} is too old to delete (>14 days)`);
            failedCount++;
            continue;
          }
        }
        
        await message.delete();
        deletedCount++;
        
        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 200));
        
      } catch (error) {
        console.error(`Failed to delete message ${messageId}:`, error);
        failedCount++;
        if (error.code === 10008) {
          errors.push(`Message not found (may have been deleted already)`);
        } else if (error.code === 50013) {
          errors.push(`Missing permissions to delete message`);
        } else {
          errors.push(`Failed to delete a message: ${error.message}`);
        }
      }
    }

    // Create response message
    let responseContent = `🗑️ **Purge Complete**\n\n`;
    responseContent += `✅ Successfully deleted: ${deletedCount} messages\n`;
    
    if (failedCount > 0) {
      responseContent += `❌ Failed to delete: ${failedCount} messages\n\n`;
      if (errors.length > 0) {
        responseContent += `**Errors:**\n${errors.slice(0, 3).join('\n')}`;
        if (errors.length > 3) {
          responseContent += `\n... and ${errors.length - 3} more errors`;
        }
      }
    }

    await interaction.editReply({
      content: responseContent
    });

  } catch (error) {
    console.error('Error in handlePurgeSelection:', error);
    
    // Handle different types of errors
    if (error.code === 10062) {
      // Interaction token expired - send a new message instead
      try {
        await interaction.channel.send({
          content: `❌ **Purge Failed** - The interaction expired. Please try the /purge command again.`
        });
      } catch (sendError) {
        console.error('Failed to send error message:', sendError);
      }
    } else {
      try {
        if (interaction.deferred) {
          await interaction.editReply({
            content: 'There was an error deleting the selected messages. Please try again.'
          });
        } else {
          await interaction.reply({
            content: 'There was an error deleting the selected messages. Please try again.',
            ephemeral: true
          });
        }
      } catch (replyError) {
        console.error('Failed to send error reply:', replyError);
      }
    }
  }
}