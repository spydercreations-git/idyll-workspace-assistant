const { EmbedBuilder } = require('discord.js');
const { TEAM_MEMBERS, ROLE_DESCRIPTIONS } = require('../config/roles');

class EmbedUtils {
  static createWelcomeEmbed() {
    return new EmbedBuilder()
      .setTitle('Welcome to Idyll Productions!')
      .setDescription('Please complete your onboarding by selecting your preferences below.')
      .setColor('#FFFFFF')
      .addFields(
        { name: 'Step 1', value: 'Select the software you use', inline: true },
        { name: 'Step 2', value: 'Choose your content interests', inline: true }
      )
      .setImage('https://cdn.discordapp.com/attachments/1440071788301127932/1468044987890667561/Idyll_Gif.gif')
      .setFooter({ text: 'Idyll Productions - A Media Production Company' });
  }

  static createTeamIntroEmbed() {
    const embed = new EmbedBuilder()
      .setTitle('Meet the Idyll Productions Team')
      .setDescription('Here are our team members and their roles:')
      .setColor('#FFFFFF');

    Object.entries(TEAM_MEMBERS).forEach(([role, username]) => {
      embed.addFields({
        name: role,
        value: `${username}\n${ROLE_DESCRIPTIONS[role]}`,
        inline: false
      });
    });

    // Add website link at the bottom
    embed.addFields({
      name: 'Website',
      value: 'Check out our website: https://idyllproductions.com/',
      inline: false
    });

    return embed;
  }

  static createHelpEmbed() {
    return new EmbedBuilder()
      .setTitle('How Idyll Productions Works')
      .setDescription('Understanding our workflow, communication, and payment structure')
      .setColor('#FFFFFF')
      .addFields(
        {
          name: 'Our Work',
          value: 'We work with clients, onboard projects, and assign work to editors based on skill and reliability. This includes SaaS videos, short-form content, ads, reels, and long-form edits.',
          inline: false
        },
        {
          name: 'Project Assignment & Payment',
          value: 'All editing work is project-based. Payment is made after completion. Message Snow to confirm task completion, who will raise a payment request to Mansi (CFO) for approval.',
          inline: false
        },
        {
          name: 'Project Assignment Process',
          value: 'When a project comes in, we will contact you. You do not need to ask for work. Confirm availability, payment, and deadline before work begins.',
          inline: false
        },
        {
          name: 'Activity & Responsiveness',
          value: 'We track server activity and response times. Quick replies, clear communication, and consistency matter. Be active, reliable, and hardworking.',
          inline: false
        },
        {
          name: 'Important Rules',
          value: '• No asking or begging for work\n• No DMing managers for projects\n• No spam messages\n• Professional behavior required\n• Use correct channels\n• Follow management instructions',
          inline: false
        },
        {
          name: 'Timeline',
          value: 'Regular project assignments start from late March. Until then, continue your other work. Structured onboarding will follow with clear briefs and payment terms.',
          inline: false
        },
        {
          name: 'Important Note',
          value: 'If you cannot manage these expectations, message Snow clearly. We are building a team of serious, disciplined editors ready to grind.',
          inline: false
        },
        {
          name: 'Website',
          value: 'Check out our website: https://idyllproductions.com/',
          inline: false
        }
      )
      .setFooter({ text: 'Idyll Productions - A Media Production Company' });
  }

  static createInvoiceEmbed(type, data) {
    const embed = new EmbedBuilder()
      .setTitle(`${type.charAt(0).toUpperCase() + type.slice(1)} Invoice`)
      .setColor('#FFFFFF')
      .setTimestamp();

    switch (type) {
      case 'editor':
        embed.addFields(
          { name: 'Invoice Date', value: data.invoiceDate, inline: true },
          { name: 'Editor Name', value: data.editorName, inline: true },
          { name: 'Contact', value: data.contact, inline: true },
          { name: 'Video Type', value: data.videoType, inline: true },
          { name: 'Description', value: data.description, inline: false },
          { name: 'Quantity', value: data.quantity.toString(), inline: true },
          { name: 'Rate per Video', value: data.rate, inline: true },
          { name: 'Payment Mode', value: data.paymentMode, inline: true },
          { name: 'Payment Info', value: data.paymentInfo, inline: false }
        );
        break;
      
      case 'company':
        embed.addFields(
          { name: 'Invoice Date', value: data.invoiceDate, inline: true },
          { name: 'Bill To', value: data.billTo, inline: true },
          { name: 'Service Description', value: data.serviceDescription, inline: false },
          { name: 'Quantity', value: data.quantity.toString(), inline: true },
          { name: 'Total Amount', value: data.totalAmount, inline: true },
          { name: 'Payment Mode', value: data.paymentMode, inline: true },
          { name: 'Payment Info', value: data.paymentInfo, inline: true },
          { name: 'Note', value: data.note || 'N/A', inline: false }
        );
        break;
      
      case 'client':
        embed.addFields(
          { name: 'Invoice Date', value: data.invoiceDate, inline: true },
          { name: 'Bill To', value: data.billTo, inline: true },
          { name: 'Service Description', value: data.serviceDescription, inline: false },
          { name: 'Quantity', value: data.quantity.toString(), inline: true },
          { name: 'Per Video Amount', value: `$${data.perVideoAmount}`, inline: true },
          { name: 'Total Amount', value: `$${data.totalAmount}`, inline: true },
          { name: 'Payment Mode', value: data.paymentMode, inline: true },
          { name: 'Payment Info', value: data.paymentInfo, inline: true },
          { name: 'Note', value: data.note || 'N/A', inline: false }
        );
        break;
      
      case 'team':
        embed.addFields(
          { name: 'Bill To', value: data.billTo, inline: true },
          { name: 'Role', value: data.role, inline: true },
          { name: 'Total Amount', value: data.totalAmount, inline: true },
          { name: 'Payment Mode', value: data.paymentMode, inline: true },
          { name: 'Note', value: data.note || 'N/A', inline: false }
        );
        break;
    }

    return embed;
  }

  static createWydtEmbed(data) {
    return new EmbedBuilder()
      .setTitle('Daily Work Report')
      .setDescription(`Report from <@${data.userId}>`)
      .setColor('#FFFFFF')
      .addFields(
        { name: 'Tasks Worked On', value: data.tasks, inline: false },
        { name: 'Status', value: data.status, inline: true },
        { name: 'Time Spent', value: data.timeSpent, inline: true },
        { name: 'Issues/Blockers', value: data.issues || 'None', inline: false },
        { name: 'Plan for Tomorrow', value: data.planTomorrow, inline: false }
      )
      .setTimestamp()
      .setFooter({ text: 'Idyll Productions - A Media Production Company' });
  }
}

module.exports = EmbedUtils;