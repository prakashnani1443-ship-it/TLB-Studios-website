// Project facts, used by the homepage and by /work/[slug]. Every line here is
// public: add only what TLB has confirmed, and never a result nobody measured.

export type Project = {
  slug: string;
  title: string;
  status: "Live" | "In development" | "Active" | "Planned";
  statusLine: string;
  /** One sentence for search results. */
  summary: string;
  /** The business problem, then what TLB does about it. */
  problem: string;
  answer: string;
  /** The system, read from the ground up. */
  floors: { name: string; does: string; built: boolean }[];
  floorsNote: string;
  /** What the interface picture is. Present only where there is a picture. */
  preview?: string;
  /** Three plain facts: what works, who decides or what is next, and the result. */
  facts: { name: string; text: string }[];
  features: string[];
  tools: string[];
  /** On the homepage. Every project keeps its own page either way. */
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "tlb-os",
    title: "TLB-OS",
    status: "Live",
    statusLine: "Live, and used inside TLB",
    summary:
      "TLB-OS is the operating system TLB runs on: clients, projects and daily tasks in one signed-in place.",
    problem: "Clients, projects and daily tasks used to sit in separate sheets and chats.",
    answer:
      "Our own operating system keeps them together, so it is clear what is active, what is overdue and who owns it.",
    floors: [
      { name: "Records", does: "Clients hold projects. Projects hold tasks.", built: true },
      { name: "Access", does: "Sign-in and password recovery guard every record.", built: true },
      { name: "Logic", does: "Search, filters, due dates and overdue checks.", built: true },
      { name: "Screens", does: "Dashboard, clients, projects and tasks.", built: true },
      { name: "AI tools", does: "Space reserved. Not built yet.", built: false },
    ],
    floorsNote: "System section, read from the ground up. A dashed floor is not built yet.",
    preview: "The projects screen, redrawn from the live product with sample records.",
    facts: [
      {
        name: "Working today",
        text: "Client records, project tracking, tasks, search and filters, sign-in and password recovery.",
      },
      { name: "Next", text: "Connecting AI tools to the records." },
      { name: "Result", text: "In use inside TLB. No measured result has been published." },
    ],
    features: [
      "Client management",
      "Project tracking",
      "Task management",
      "Search, filters and sorting",
      "Sign-in",
      "Password recovery",
      "A dashboard that works on a phone",
    ],
    tools: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    featured: true,
  },
  {
    slug: "content-creation-automation",
    title: "Content automation",
    status: "In development",
    statusLine: "In development",
    summary:
      "A workflow that turns a title into a caption, hashtags, an approval and a place in the content calendar.",
    problem: "Captions, hashtags and approvals fall behind as posting grows.",
    answer: "Here a title is enough to begin, and a person approves before anything is published.",
    floors: [
      { name: "Idea", does: "A title, written by a person.", built: false },
      { name: "Writing", does: "AI drafts a caption and suggests hashtags.", built: false },
      { name: "Approval", does: "A person accepts, edits or stops it.", built: false },
      { name: "Calendar", does: "Approved posts take their place in the week.", built: false },
    ],
    floorsNote: "Planned system section. Every floor is still in development.",
    preview: "Interface design with sample content. Not a finished product.",
    facts: [
      { name: "Being built", text: "The path from title to caption, approval and calendar." },
      { name: "Person in charge", text: "Nothing is published without approval." },
      { name: "Result", text: "None to report while it is being built." },
    ],
    features: [
      "Title to caption",
      "Hashtag suggestions",
      "Approval step",
      "Content calendar",
      "Preparation for publishing",
    ],
    tools: ["Automation workflow tools", "AI-assisted writing", "Calendar interface"],
    featured: true,
  },
  {
    slug: "hostel-operations-system",
    title: "Hostel operations",
    status: "In development",
    statusLine: "In development",
    summary:
      "An operations system for hostels: food voting, menus, supplies, resident requests and updates for parents.",
    problem: "Food choices, menus and supplies are run on calls and paper.",
    answer: "Here the vote shapes the menu, and the menu sets the purchase.",
    floors: [
      { name: "Residents", does: "Vote for food and raise requests.", built: false },
      { name: "Menu", does: "Votes become a daily and weekly plan.", built: false },
      { name: "Supplies", does: "The plan becomes a purchase schedule for vendors.", built: false },
      { name: "Parents", does: "Receive updates without a phone call.", built: false },
    ],
    floorsNote: "Planned system section. Every floor is still in development.",
    preview: "Interface design with sample content. Not a finished product.",
    facts: [
      {
        name: "Being built",
        text: "Food voting, menus, parent updates, requests, vendors and purchases.",
      },
      { name: "Person in charge", text: "The hostel team sets the menu and the order." },
      { name: "Result", text: "None to report while it is being built." },
    ],
    features: [
      "Resident food voting",
      "Daily and weekly menus",
      "Updates for parents",
      "Requests and complaints",
      "Vendor and purchase schedules",
      "Operations dashboard",
    ],
    tools: ["Web application", "Structured database", "Dashboard interface"],
    featured: true,
  },
  {
    slug: "alex-celebrity-hair-stylist",
    title: "Alex Celebrity Hair Stylist",
    status: "Active",
    statusLine: "Client project, active",
    summary: "A website, social content and local campaigns for a personal styling brand.",
    problem:
      "A personal styling brand needed a consistent presence online, and an easy way for local clients to reach out.",
    answer:
      "TLB planned and produced a website, with social content and campaigns to support local visibility and bookings.",
    floors: [
      { name: "Website", does: "A business website, designed and built.", built: true },
      { name: "Content", does: "Social content, planned and created.", built: true },
      { name: "Campaigns", does: "Campaign content for local marketing.", built: true },
    ],
    floorsNote: "The parts of the project, read from the ground up.",
    facts: [
      { name: "Scope", text: "Website, social content, campaigns and local marketing support." },
      { name: "Status", text: "An active client project." },
      { name: "Result", text: "No measured result has been published." },
    ],
    features: [
      "Website design and build",
      "Social content planning",
      "Local marketing support",
      "Campaign content",
    ],
    tools: ["Website platform", "Content production tools", "Social scheduling"],
    featured: false,
  },
  {
    slug: "dental-clinic-digital-system",
    title: "Dental clinic system",
    status: "Planned",
    statusLine: "Planned, not started",
    summary: "A planned system for clinics: website, patient communication and enquiry tracking.",
    problem:
      "Local clinics often have no clear website and no simple way to keep track of patient enquiries.",
    answer:
      "The plan is a clinic website with patient communication and enquiry tracking behind it.",
    floors: [
      { name: "Website", does: "Presents the clinic online.", built: false },
      { name: "Enquiries", does: "Patient questions, tracked in one place.", built: false },
      {
        name: "Messages",
        does: "Communication between the clinic and its patients.",
        built: false,
      },
      { name: "Marketing", does: "Support for the clinic’s digital marketing.", built: false },
    ],
    floorsNote: "Planned system section. No floor has been built.",
    facts: [
      { name: "Planned", text: "Clinic website, enquiry tracking and communication workflow." },
      { name: "Status", text: "Planned. Work has not started." },
      { name: "Result", text: "None to report." },
    ],
    features: [
      "Clinic website",
      "Patient enquiry tracking",
      "Communication workflow",
      "Marketing support",
    ],
    tools: ["Website platform", "Enquiry tracking", "Communication tools"],
    featured: false,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
