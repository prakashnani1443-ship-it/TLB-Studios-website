# TLB-OS, taken off the public website on 2026-12-24

TLB-OS itself is a separate private product and is not affected. This is the entry the website used.

```ts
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
```
