const coreServices = [
  {
    id: 1,
    title: 'POS System',
    slug: 'pos-system',
    tagline: 'Enterprise-Grade Point of Sale',
    description: 'A modern, cloud-based point of sale system designed for businesses of all sizes. Manage inventory, record payments, track sales, and gain real-time insights into your operations.',
    features: [
      {
        title: 'Inventory Management',
        description: 'Real-time inventory tracking with automated stock alerts and purchase order management.',
        icon: 'package',
      },
      {
        title: 'Sales Analytics',
        description: 'Comprehensive dashboards and reports to understand your sales patterns and business performance.',
        icon: 'chart',
      },
      {
        title: 'Payments at the Counter',
        description: 'Record cash, card, and e-wallet payments on every sale.',
        icon: 'credit-card',
      },
      {
        title: 'Multi-Store & Stock Transfers',
        description: 'Manage multiple store locations and dispatch/receive inventory transfers between branches with real-time tracking.',
        icon: 'truck',
      },
      {
        title: 'Employee Management',
        description: 'Track employee performance, manage schedules, and control permissions.',
        icon: 'users',
      },
      {
        title: 'Customer Relations',
        description: 'Built-in CRM tools to manage customer data, loyalty programs, and marketing.',
        icon: 'heart',
      },
    ],
  },
  {
    id: 2,
    title: 'Business Management',
    slug: 'business-management',
    tagline: 'One clearer view of your daily operation',
    description: 'Bring sales, staff activity, purchasing, and business reporting into one practical workspace. Ximo Business Management helps owners spend less time chasing updates and more time making decisions.',
    features: [
      { title: 'Team Scheduling', description: 'Build schedules, track shifts, and keep everyone aligned across locations.', icon: 'users' },
      { title: 'Purchase Orders', description: 'Create, approve, and track supplier orders from one shared workspace.', icon: 'package' },
      { title: 'Business Reports', description: 'See the numbers that matter with clear daily, weekly, and monthly reporting.', icon: 'chart' },
    ],
  },
  {
    id: 3,
    title: 'Workflow Automation',
    slug: 'workflow-automation',
    tagline: 'Let routine work move itself forward',
    description: 'Automate the small, repeatable tasks that slow your team down. Build reliable workflows for stock alerts, customer follow-ups, reporting, and everyday operational handoffs.',
    features: [
      { title: 'Smart Alerts', description: 'Notify the right people when stock, sales, or operational thresholds need attention.', icon: 'heart' },
      { title: 'Automated Reports', description: 'Schedule routine performance reports to reach your team without manual exports.', icon: 'chart' },
      { title: 'Connected Workflows', description: 'Link the steps in your daily process so handoffs happen consistently.', icon: 'package' },
    ],
  },
  {
    id: 4,
    title: 'Integrations',
    slug: 'integrations',
    tagline: 'Keep the tools your business uses in sync',
    description: 'Connect Ximo with the services already supporting your business. Keep information flowing between payments, accounting, ecommerce, and the systems your team relies on every day.',
    features: [
      { title: 'Connected Systems', description: 'Bring key business tools together without duplicate data entry.', icon: 'building' },
      { title: 'Data Sync', description: 'Keep important records current across connected services and locations.', icon: 'chart' },
      { title: 'Secure Access', description: 'Control which people and tools can access your operational information.', icon: 'credit-card' },
    ],
  },
];

const createItService = ({ id, title, slug, tagline, description }) => ({
  id,
  title,
  slug,
  tagline,
  description,
  features: [],
});

const additionalItServices = [
  { id: 5, title: 'Custom Software Development', slug: 'custom-software-development', tagline: 'Software shaped around the way you work', description: 'Plan and build reliable internal tools, customer portals, and business software that fit your operation instead of forcing your team into a generic workflow.' },
  { id: 6, title: 'Web Application Development', slug: 'web-application-development', tagline: 'Fast, useful web experiences for your business', description: 'Create secure, responsive web applications that give your customers and team a clear place to get work done from any device.' },
  { id: 7, title: 'Mobile App Development', slug: 'mobile-app-development', tagline: 'Business tools that move with your team', description: 'Turn important workflows into practical mobile experiences for customers, field teams, and employees on the go.' },
  { id: 8, title: 'Cloud Infrastructure', slug: 'cloud-infrastructure', tagline: 'A flexible foundation for modern operations', description: 'Set up and manage secure cloud infrastructure that keeps your applications available, scalable, and ready for growth.' },
  { id: 9, title: 'Cybersecurity', slug: 'cybersecurity', tagline: 'Practical protection for your people and data', description: 'Reduce business risk with clear security controls, device protection, access management, and ongoing visibility into vulnerabilities.' },
  { id: 10, title: 'Data Backup & Recovery', slug: 'data-backup-recovery', tagline: 'Keep business-critical data recoverable', description: 'Protect your operational data with automated backups, recovery planning, and regular checks that your information can be restored when needed.' },
  { id: 11, title: 'Network Setup & Management', slug: 'network-management', tagline: 'Reliable connections for every workday', description: 'Design, secure, and maintain a dependable network for your stores, offices, devices, and team.' },
  { id: 12, title: 'IT Help Desk', slug: 'it-help-desk', tagline: 'Responsive support when work gets stuck', description: 'Give your team a clear way to get technical help, resolve issues quickly, and keep small disruptions from becoming lost time.' },
  { id: 13, title: 'Database Management', slug: 'database-management', tagline: 'Organized, secure, and dependable business data', description: 'Keep your data structured, available, and performing well with thoughtful database design, monitoring, and maintenance.' },
  { id: 14, title: 'API Development & Integration', slug: 'api-development-integration', tagline: 'Make your systems work together', description: 'Connect the tools your business relies on with secure APIs and integrations that reduce duplicate work and keep information moving.' },
].map(createItService);

export const mockServices = [...coreServices, ...additionalItServices];

export const getServiceBySlug = (slug) => {
  return mockServices.find((s) => s.slug === slug) || null;
};
