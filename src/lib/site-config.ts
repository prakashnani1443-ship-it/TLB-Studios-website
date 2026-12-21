// Brand and contact facts shared across routes. Project facts live in projects.ts.

export const site = {
  name: "TLB Studios",
  tagline: "Think. Learn. Build.",
  title: "TLB Studios: AI agents, business software and generative creative work",
  description:
    "TLB Studios in Hyderabad designs and builds AI agents, business automation, software systems, digital products and generative creative experiences.",
  url: "https://tlb-studios-website.vercel.app",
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
