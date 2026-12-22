# Hostel operations

Removed from the public website on 21 December 2026. Kept as a historical record: nothing in this
folder is built, served or linked. The pictures beside this file were in `public/images/projects`.

## Project record, from `src/lib/projects.ts`

```ts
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
```

## Interface drawing, from `src/components/work/Parts.tsx`

```tsx
  "hostel-operations-system": (
    <div className="ui lt" aria-hidden="true">
      <div className="pane">
        <b>Dinner vote</b>
        <div className="vote">
          <span style={{ width: "88%" }}>Veg biryani</span>
          <span style={{ width: "62%" }}>Chapati and dal</span>
          <span style={{ width: "37%" }}>Tomato rice</span>
        </div>
        <b>Tomorrow’s menu</b>
        <p>
          Breakfast: idli
          <br />
          Lunch: rice, sambar, curd
          <br />
          Dinner: veg biryani, raita
        </p>
      </div>
      <div className="pane">
        <b>To buy for the menu</b>
        <p>
          Basmati rice
          <br />
          Vegetables
          <br />
          Curd
        </p>
        <b>Message to parents</b>
        <div className="box">This week’s menu is ready. Residents chose Wednesday’s dinner.</div>
        <b>Requests</b>
        <p>Water filter, second floor</p>
      </div>
    </div>
  ),
```

```css
.vote {
  display: grid;
  gap: 9px;
  margin-bottom: 18px;
}
.vote span {
  display: block;
  border-bottom: 7px solid var(--cyan);
  padding-bottom: 3px;
  white-space: nowrap;
}
```
