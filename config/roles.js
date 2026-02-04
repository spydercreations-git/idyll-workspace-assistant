module.exports = {
  // Team member roles with their usernames
  TEAM_MEMBERS: {
    CEO: '@harshidyllproductions',
    CSO: '@smitaidyllproductions', 
    CEM: '@snowidyllproductions',
    COO: '@rohitidyllproductions',
    CCO: '@voididyllproductions',
    CIO: '@vishalidyllproductions',
    CFO: '@mansiidyllproductions'
  },

  // Role descriptions
  ROLE_DESCRIPTIONS: {
    CEO: 'Chief Executive Officer - Leads overall company strategy and vision',
    CSO: 'Chief Sales Officer - Manages client relationships and sales processes', 
    CEM: 'Chief Editing Manager - Oversees all editing projects and quality control',
    COO: 'Chief Operating Officer - Handles day-to-day operations and workflow',
    CCO: 'Chief Commercial Officer - Manages commercial partnerships and revenue',
    CIO: 'Chief Information Officer - Oversees technology and information systems',
    CFO: 'Chief Financial Manager - Manages finances, budgets, and payments'
  },

  // Channels
  CHANNELS: {
    PAYMENT_REQUESTS: '1464569389104894134',
    INVOICE_CONFIRMATION: '1468033632731140230',
    WELCOME_MESSAGES: '1468040517110468739',
    WYDT_REPORTS: '1465414359907041413',
    WYDT_REMINDERS: '1440071788301127932'
  },

  // User selectable roles - removed from welcome flow
  USER_ROLES: [],

  // Software options with role IDs
  SOFTWARE_OPTIONS: [
    { name: 'Premiere Pro', value: 'premiere_pro', roleId: '1468037290453369019' },
    { name: 'After Effects', value: 'after_effects', roleId: '1468037399069327506' },
    { name: 'DaVinci Resolve', value: 'davinci_resolve', roleId: '1468037466899484826' },
    { name: 'CapCut', value: 'capcut', roleId: '1468037604510273833' },
    { name: 'Blender', value: 'blender', roleId: '1468037748752519383' },
    { name: 'Final Cut Pro', value: 'final_cut_pro', roleId: '1468039185049976945' }
  ],

  // Content types with role IDs
  CONTENT_TYPES: [
    { name: 'Short Form', value: 'short_form', roleId: '1468037870454313045' },
    { name: 'Long Form', value: 'long_form', roleId: '1468037944781705287' },
    { name: 'Paid Ads', value: 'paid_ads', roleId: '1468038061735809127' },
    { name: 'SaaS Explainers', value: 'saas_explainers', roleId: '1468038119281660037' },
    { name: 'Motion Graphics', value: 'motion_graphics', roleId: '1468038197513683035' },
    { name: 'Gaming Edits', value: 'gaming_edits', roleId: '1468039870055317676' }
  ],

  // Roles that can use invoice commands
  INVOICE_PERMISSIONS: ['Editor', 'Manager', 'Admin'],

  // Team management role ID for task and payment access
  TEAM_MANAGEMENT_ROLE_ID: '1464580672302743776',

  // Users who can approve invoices (Done button)
  INVOICE_APPROVERS: [
    '1465401646770159827', // Mansi - CFO
    '1011509586919960596', // Harsh - CEO
    '1466675809568817246'  // Additional approver
  ],

  // Team members who must submit daily WYDT reports
  WYDT_REQUIRED_MEMBERS: [
    '1439998249787199498',
    '1465994973521645589',
    '1466675809568817246',
    '1465401646770159827',
    '1465652597095665694',
    '1464161171283378270',
    '1464678780759965696'
  ]
};