import type { User } from '../context/AuthContext';
import type { dashboardSections } from './dashboardNavigation';

type Role = User['role'];

type DashboardTourStep = {
  title: string;
  description: string;
  instructions: readonly string[];
  section?: (typeof dashboardSections)[number]['id'];
};

const sharedSteps: readonly DashboardTourStep[] = [
  {
    title: 'See occupancy at a glance',
    description: 'Overview is your starting point for seeing how many tower records are available, how many units are occupied, and how many people are estimated to live in them.',
    instructions: [
      'Choose a Data Year and City to update the numbers and charts. On a phone, expand Change filters first.',
      'Check Occupancy data coverage to see how many records include an occupied-unit count.',
      'To compare two years, select one Data Year, then choose a past year in Year-to-year comparison.',
    ],
    section: 'dashboard',
  },
  {
    title: 'Understand what the numbers mean',
    description: 'The dashboard and reports use saved records for the cities and years you select.',
    instructions: [
      'Data Year is the year covered by a record. Select one year for a snapshot. All Years combines records across years, so the same tower can be counted more than once.',
      'Occupancy is the share of units that are occupied. The system estimates 3.5 people per occupied unit, so 100 occupied units in a 200-unit tower means 50% occupancy and about 350 people.',
      'Not reported means the occupied-unit count is missing. Those records still count toward the total number of tower records. Occupancy rates and population estimates use records with a reported count.',
    ],
  },
  {
    title: 'Explore a city on the map',
    description: 'Use City Map when you want to see where towers are and browse records for a particular city.',
    instructions: [
      'Select a city on the map or from the City menu to zoom in. Choose a data year in the city details to narrow the records.',
      'Select a tower marker to see its name and recorded address. Use Google Maps to look up the location.',
      'Choose Browse towers to open Tower Directory with the selected city and year.',
    ],
    section: 'regions',
  },
  {
    title: 'Find a specific tower',
    description: 'Tower Directory shows individual records, including the address, number of units, occupancy, and data year.',
    instructions: [
      'Enter part of a tower name or address. Use City and Data year to narrow the results.',
      'To find records with missing occupancy, select Not reported under Occupancy data.',
      'If you get no results, broaden your search or choose Clear filters to start again.',
    ],
    section: 'tower-data',
  },
  {
    title: 'Create and export a report',
    description: 'Reports turns the saved records into a summary you can download or print.',
    instructions: [
      'Under Customize your report, select a Data Year and City. On a phone, expand Report options first.',
      'Choose a Report Type such as Population Summary or Condo Inventory and review the preview and coverage.',
      'Choose PDF, Excel, or CSV under Format, then select the matching Export button. Use Print to print the report page.',
    ],
    section: 'reports',
  },
];

const accountSteps: Record<Role, readonly DashboardTourStep[]> = {
  customer: [
    {
      title: 'Suggest a correction',
      description: 'You can flag a tower’s address, floor count, total units, or occupied units for review.',
      instructions: [
        'In Tower Directory, find the tower record for the correct year and choose Suggest update.',
        'Choose the field, enter the proposed value, and explain why it should change. Add a source link if you have one.',
        'Select Submit suggestion. It goes to an administrator for review.',
      ],
      section: 'tower-data',
    },
    {
      title: 'Follow up on a correction',
      description: 'My Submissions shows your suggestions and any notes from the reviewer.',
      instructions: [
        'Pending means the suggestion is waiting for a review.',
        'Approved means the correction was applied to the tower record.',
        'Rejected means the proposed change was declined. Check the review note if one was included.',
      ],
      section: 'my-submissions',
    },
    {
      title: 'Manage your account',
      description: 'My Profile shows your display name and account email.',
      instructions: [
        'To update your display name, enter the new name in My Profile and choose Save changes.',
        'To reset your password, enter your email on the sign-in page and choose Forgot password? Then follow the link in your email.',
      ],
      section: 'profile',
    },
  ],
  admin: [
    {
      title: 'Maintain tower records',
      description: 'Manage Towers is where administrators add, edit, and remove the annual records used in the dashboard and reports.',
      instructions: [
        'Choose Add Tower. Enter the details manually or use the document catalog to fill in available fields.',
        'Check the Data Year and unit counts against your source. Enter occupied units or an estimated occupancy percentage, or choose Not reported for an unknown count. Select Add Tower to save.',
        'To correct an existing record, find the tower and year, choose Edit, and select Save Changes when you’re done.',
        'To remove a record, check the tower and year, then choose Delete and confirm.',
      ],
      section: 'towers',
    },
    {
      title: 'Review suggested corrections',
      description: 'Review Suggestions opens with the corrections that are waiting for an administrator.',
      instructions: [
        'Compare the submitted and proposed values, then read the reason and open the source if one is provided.',
        'Select Review suggestion. Choose Approve and apply to update the record, or Reject to decline the change.',
        'You can include a note explaining your decision. The submitter can read it in My Submissions.',
      ],
      section: 'review-suggestions',
    },
    {
      title: 'Help a user access their account',
      description: 'Manage Users lists accounts and their roles. You can send a password reset link to an account with an email address.',
      instructions: [
        'Search by name or email, and confirm you have the right account.',
        'Choose Reset password, then Send reset link. The user chooses a new password from their email.',
      ],
      section: 'users',
    },
  ],
};

export function getDashboardTour(role: Role): readonly DashboardTourStep[] {
  return [
    {
      title: 'Welcome to the condo monitor',
      description: 'Explore condominium tower records, occupancy, and estimated population for eight Metro Manila cities.',
      instructions: [
        'Use the sidebar to move between pages. On a phone, tap the menu button at the top left to see all pages.',
        role === 'admin'
          ? 'Your administrator account can also maintain tower records, review corrections, and help users reset passwords.'
          : 'You can export reports and suggest corrections if a tower record needs an update.',
        'Select Next to start with Overview. Open a page to try it, then choose System guide (Guide on a phone) to pick up where you left off.',
      ],
    },
    ...sharedSteps,
    ...accountSteps[role],
  ];
}
