// Brand, contact and project data shared across routes.
// Homepage copy lives in home-content.ts.

export const site = {
  name: "TLB Studios",
  tagline: "Think. Learn. Build.",
  title: "TLB Studios: websites and enquiry flows for Hyderabad businesses",
  description:
    "We help Hyderabad businesses turn manual enquiries, follow-ups and online gaps into simple digital workflows. Websites, enquiry flows, Telugu-English reels and automation.",
  url: "https://tlb-studios-website.vercel.app",
  location: "Secunderabad, Hyderabad",
  tlbOsUrl: "https://tlb-os.vercel.app",
};

export const contact = {
  email: "tlbstudios59@gmail.com",
  whatsapp: "https://wa.me/919390196517",
  instagram: "https://www.instagram.com/tlbstudios__/",
  instagramHandle: "@tlbstudios__",
};

export function whatsappLink(message: string) {
  return `${contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export type GalleryImage = {
  id: string;
  label: string;
  // Central image config — leave src empty for a styled placeholder.
  // Set via projectImage() below to point at a real file under
  // /public/images/projects/<imageFolder>/.
  src?: string;
};

// Every project supports the same four named slots plus an open-ended
// gallery, mapped 1:1 to files under /public/images/projects/<imageFolder>/.
export type ProjectImages = {
  cover: GalleryImage;
  mainScreen: GalleryImage;
  mobile: GalleryImage;
  workflow: GalleryImage;
  gallery: GalleryImage[];
};

// Builds the public path for a real project image — e.g.
// projectImage("tlb-os", "cover", "TLB-OS cover image") points at
// /public/images/projects/tlb-os/cover.png. Drop the file in the right
// folder (see that folder's README) and reference it here to replace the
// placeholder; remove the call (keep just { id, label }) to fall back to
// the placeholder box.
function projectImage(folder: string, id: string, label: string): GalleryImage {
  return { id, label, src: `/images/projects/${folder}/${id}.png` };
}

export type WorkItem = {
  id: string;
  title: string;
  category: string;
  /** Public project type shown as a badge, e.g. "Client Project". */
  type: string;
  /** Short status badge, e.g. "Live", "In Development", "Planned". */
  status: string;
  description: string;
  problem: string;
  built: string;
  features: string[];
  /** Folder name under /public/images/projects/ — see that folder's README. */
  imageFolder: string;
  images: ProjectImages;
  tools: string[];
  /** true surfaces this project in the homepage Selected Work section.
   * All projects keep their route and data either way. */
  featured?: boolean;
};

export const work: WorkItem[] = [
  {
    id: "tlb-os",
    title: "TLB-OS",
    category: "CRM & Business Operations",
    type: "Internal Product",
    status: "Live",
    description:
      "A secure internal operating system for managing clients, projects, tasks, authentication, password recovery, and daily workflows.",
    problem:
      "Growing service and creative businesses often manage clients, projects, and daily tasks across scattered spreadsheets, chats, and notes, making it hard to track what's active, overdue, or owned by whom.",
    built:
      "TLB Studios designed and built TLB-OS as a secure internal operating system — covering authentication, client records, project tracking, task management, and password recovery in one connected workspace.",
    features: [
      "Client management",
      "Project tracking",
      "Task management",
      "Search, filters, and sorting",
      "Authentication",
      "Password recovery",
      "Responsive dashboard",
    ],
    imageFolder: "tlb-os",
    images: {
      cover: projectImage("tlb-os", "cover", "TLB-OS cover image"),
      mainScreen: projectImage("tlb-os", "main", "Dashboard overview"),
      mobile: projectImage("tlb-os", "mobile", "Mobile dashboard view"),
      workflow: projectImage("tlb-os", "workflow", "Client → project → task workflow"),
      gallery: [projectImage("tlb-os", "landing", "Login / landing screen")],
    },
    tools: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    featured: true,
  },
  {
    id: "hostel-operations-system",
    title: "Hostel Operations System",
    category: "Hospitality Operations",
    type: "Operations Platform",
    status: "In Development",
    description:
      "A planned platform for food voting, daily menus, parent communication, resident requests, vendor tracking, purchase schedules, and operational reporting.",
    problem:
      "Hostels and PGs often coordinate food preferences, daily menus, parent updates, and vendor supplies manually through calls and paper notes, making planning and tracking difficult.",
    built:
      "TLB Studios is building a dedicated operations platform covering resident food voting, menu planning, parent communication, vendor tracking, and purchase scheduling.",
    features: [
      "Resident food voting",
      "Daily and weekly menu planning",
      "Parent communication updates",
      "Resident request and complaint tracking",
      "Vendor and purchase schedule management",
      "Operational reporting dashboard",
    ],
    imageFolder: "hostel-operations",
    images: {
      cover: projectImage("hostel-operations", "cover", "Hostel Operations System cover image"),
      mainScreen: projectImage("hostel-operations", "main", "Menu planning dashboard"),
      mobile: projectImage("hostel-operations", "mobile", "Resident food voting (mobile)"),
      workflow: projectImage("hostel-operations", "workflow", "Vendor & purchase schedule workflow"),
      gallery: [],
    },
    tools: ["Web application framework", "Structured database", "Dashboard interface"],
  },
  {
    id: "content-creation-automation",
    title: "Content Creation Automation",
    category: "Content Operations",
    type: "Automation System",
    status: "In Development",
    description:
      "A workflow system for generating captions and hashtags, preparing posts, managing approvals, organizing content calendars, and supporting social publishing.",
    problem:
      "Consistent social publishing requires captions, hashtags, approvals, and a content calendar to stay organized — work that becomes hard to track manually as volume grows.",
    built:
      "TLB Studios is building a workflow system that turns a content title into a ready-to-review post, with approval preparation and calendar organization built in.",
    features: [
      "Title-to-caption generation workflow",
      "Hashtag suggestion",
      "Approval preparation step",
      "Content calendar organization",
      "Publishing preparation support",
    ],
    imageFolder: "content-automation",
    images: {
      cover: projectImage("content-automation", "cover", "Content Creation Automation cover image"),
      mainScreen: projectImage("content-automation", "main", "Content calendar view"),
      mobile: projectImage("content-automation", "mobile", "Mobile approval preview"),
      workflow: projectImage("content-automation", "workflow", "Title-to-caption automation flow"),
      gallery: [],
    },
    tools: ["Automation workflow tools", "AI-assisted content generation", "Calendar interface"],
    featured: true,
  },
  {
    id: "alex-celebrity-hair-stylist",
    title: "Alex Celebrity Hair Stylist",
    category: "Website, Content & Digital Presence",
    type: "Client Project",
    status: "Active",
    description:
      "A digital presence project covering website planning, social media content, campaigns, and local business marketing.",
    problem:
      "A personal styling brand needed a consistent digital presence — a website and social content that reflected the quality of the work and made it easy for local clients to reach out.",
    built:
      "TLB Studios planned and produced a website along with social media content and campaigns to support local visibility and bookings.",
    features: [
      "Business website design and build",
      "Social content planning and creation",
      "Local business marketing support",
      "Campaign content production",
    ],
    imageFolder: "alex-salon",
    images: {
      cover: projectImage("alex-salon", "cover", "Alex Celebrity Hair Stylist cover image"),
      mainScreen: projectImage("alex-salon", "main", "Website preview"),
      mobile: projectImage("alex-salon", "mobile", "Mobile website preview"),
      workflow: projectImage("alex-salon", "workflow", "Social content planning workflow"),
      gallery: [
        projectImage("alex-salon", "content", "Social content samples"),
        projectImage("alex-salon", "before-after", "Styling transformation visuals"),
      ],
    },
    tools: ["Website platform", "Content production tools", "Social scheduling"],
    // Archived case study — not shown on the homepage Work section.
    featured: false,
  },
  {
    id: "dental-clinic-digital-system",
    title: "Dental Clinic Digital System",
    category: "Website & Patient Marketing",
    type: "Client System",
    status: "Planned",
    description:
      "A planned system for clinic website presentation, patient communication, lead tracking, and digital marketing workflows.",
    problem:
      "Local clinics often lack a clear web presence and a simple way to track patient inquiries, making it harder for new patients to find and reach them.",
    built:
      "TLB Studios is planning a clinic website along with patient communication and lead tracking workflows to support digital marketing efforts.",
    features: [
      "Clinic website presentation",
      "Patient inquiry and lead tracking",
      "Communication workflow planning",
      "Digital marketing support",
    ],
    imageFolder: "dental-clinic",
    images: {
      cover: projectImage("dental-clinic", "cover", "Dental Clinic Digital System cover image"),
      mainScreen: projectImage("dental-clinic", "main", "Clinic website preview"),
      mobile: projectImage("dental-clinic", "mobile", "Mobile clinic website preview"),
      workflow: projectImage("dental-clinic", "workflow", "Patient inquiry & lead tracking workflow"),
      gallery: [],
    },
    tools: ["Website platform", "Lead tracking system", "Communication tools"],
  },
];

export function getWorkItem(id: string) {
  return work.find((item) => item.id === id);
}
