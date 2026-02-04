# Idyll Workspace Assistant Bot

A comprehensive Discord bot for managing the Idyll Productions workspace, featuring automated onboarding, role assignment, invoice management, and daily work tracking.

## Features

### 🎯 Automated Onboarding
- Welcome new users with interactive buttons and dropdowns
- Software selection (Premiere Pro, After Effects, DaVinci, CapCut, Blender, etc.)
- Content type preferences (Reels, Long-form, Ads, Explainers, Motion Graphics, etc.)
- Role assignment (Editor, Designer, Manager, Client, Intern)
- Team member introductions with role descriptions

### 💰 Invoice Management
- **Editor Invoice** (`/editor-invoice`): For individual editor payments
- **Client Invoice** (`/client-invoice`): For client billing with auto-calculation
- **Team Invoice** (`/team-invoice`): For team member payments
- **Restricted Access**: Only internal team members with role ID `1464580672302743776` can access
- Channel restrictions for payment requests
- Approval workflow with confirmation system

### 📊 Daily Work Tracking
- **WYDT Command** (`/wydt`): "What You Did Today" reporting
- **Restricted Access**: Only internal team members with role ID `1464580672302743776` can access
- Task tracking with status updates (Completed/In Progress/Blocked)
- Time logging and blocker identification
- Tomorrow's planning integration

### ℹ️ Help & Information
- **Help Command** (`/help`): Complete workflow and process documentation
- Team structure and role explanations
- Professional standards and expectations
- Payment processes and timelines

## Setup Instructions

### Prerequisites
- Node.js 16.9.0 or higher
- A Discord application and bot token
- Discord server with appropriate permissions

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Environment Configuration:**
Copy `.env.example` to `.env` and fill in your values:
```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
GUILD_ID=your_guild_id_here
PAYMENT_CHANNEL_ID=1464569389104894134
INVOICE_CONFIRMATION_CHANNEL_ID=1468033632731140230
```

3. **Deploy slash commands:**
```bash
node deploy-commands.js
```

4. **Start the bot:**
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

## Configuration

### Team Members
Update `config/roles.js` to modify:
- Team member user IDs and roles
- Channel IDs for payment processing
- Available software options
- Content types and user roles
- Invoice permissions

### Role Setup
Ensure your Discord server has these roles created:
- Editor
- Designer  
- Manager
- Client
- Intern
- **Team Management Role** (ID: 1464580672302743776) - Required for task and payment features

## Bot Permissions

The bot requires these Discord permissions:
- Send Messages
- Use Slash Commands
- Manage Roles
- Read Message History
- Embed Links
- Add Reactions

## Channel Setup

1. **Payment Requests Channel** (ID: 1464569389104894134)
   - Where invoice commands can be used
   - Restricted to authorized roles

2. **Invoice Confirmation Channel** (ID: 1468033632731140230)
   - Where approved invoices are posted
   - For management review and processing

## Usage

### For New Members
1. Join the server
2. Receive welcome DM with onboarding flow
3. Select software, content interests, and role
4. Get automatically assigned appropriate Discord role
5. Receive team introduction

### For Team Members
- Use `/help` to understand workflows
- Submit invoices using `/editor-invoice`, `/client-invoice`, or `/team-invoice` in payment channel
- Complete daily reports with `/wydt`
- Follow professional communication standards

### For Managers
- Review invoice submissions
- Use "Done" button to approve and forward to confirmation channel
- Use "Wrong Info" button to request corrections
- Monitor daily work reports

## File Structure

```
idyll-workspace-assistant/
├── commands/           # Slash command implementations
├── config/            # Configuration files
├── events/            # Discord.js event handlers
├── utils/             # Utility functions and helpers
├── index.js           # Main bot file
├── deploy-commands.js # Command deployment script
└── package.json       # Dependencies and scripts
```

## Professional Standards

This bot enforces Idyll Productions' professional standards:
- No begging for work or spamming
- Structured communication channels
- Deadline accountability
- Quality-focused workflow
- Respectful team interactions

## Support

For issues or questions about the bot:
1. Check the `/help` command for workflow information
2. Contact the development team
3. Review server rules and professional standards

---

**Idyll Productions** - Building professional video production workflows through technology.