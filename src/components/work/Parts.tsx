// The pieces a project is shown with, on the homepage and on its own page.
import type { ReactNode } from "react";
import type { Project } from "@/lib/projects";

/** Solid mark: standing. Outlined mark: not finished. */
export function Status({ project }: { project: Project }) {
  const stands = project.floors.every((f) => f.built) || project.status === "Live";
  const mark = "M5 17 15 7 25 17";
  return (
    <p className="status">
      <svg
        viewBox="0 0 30 22"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={mark} stroke="var(--ink)" strokeWidth={stands ? 8 : 9} />
        {!stands && <path d={mark} stroke="var(--paper)" strokeWidth="6.6" />}
      </svg>
      {project.statusLine}
    </p>
  );
}

/** The system as an architect would draw it. A dashed floor does not exist yet. */
export function Section({ project }: { project: Project }) {
  return (
    <figure>
      <svg className="roof" viewBox="0 0 100 54" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 54 50 2 100 54" />
      </svg>
      <ol className="sec">
        {project.floors.map((f) => (
          <li key={f.name} className={f.built ? undefined : "no"}>
            <b>{f.name}</b>
            <span>{f.does}</span>
          </li>
        ))}
      </ol>
      <figcaption>{project.floorsNote}</figcaption>
    </figure>
  );
}

export function Facts({ project }: { project: Project }) {
  return (
    <dl className="facts">
      {project.facts.map((f) => (
        <div key={f.name}>
          <dt>{f.name}</dt>
          <dd>{f.text}</dd>
        </div>
      ))}
    </dl>
  );
}

const rows = [
  ["Website", "Sample client A", "30 Jan", "Active"],
  ["Reels, first batch", "Sample client A", "12 Feb", "Active"],
  ["Stock sheet", "Sample client B", "No date", "On hold"],
  ["Logo files", "Sample client C", "4 Jan", "Completed"],
];

/* Drawn interfaces with sample content. Each one is labelled under the picture. */
const screens: Record<string, ReactNode> = {
  "tlb-os": (
    <div className="ui" aria-hidden="true">
      <div className="side">
        <b>TLB-OS</b>
        <span>Dashboard</span>
        <span className="now">Projects</span>
        <span>Clients</span>
        <span>Tasks</span>
        <span>Settings</span>
      </div>
      <div className="main">
        <b>Projects</b>
        <div className="fl">
          <span>Search projects</span>
          <span>All statuses</span>
          <span className="opt">All clients</span>
          <span className="opt">Newest first</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>Project</th>
              <th className="opt">Client</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
            {rows.map(([name, client, due, status]) => (
              <tr key={name}>
                <td>{name}</td>
                <td className="opt">{client}</td>
                <td>{due}</td>
                <td>{status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
  "content-creation-automation": (
    <div className="ui lt" aria-hidden="true">
      <div className="pane">
        <b>Title</b>
        <div className="box">Five ways to look after a wooden table</div>
        <b>Caption, first draft</b>
        <p>
          Wood lasts longer when it is cleaned dry. Start with a soft cloth, and keep hot cups off
          the surface.
        </p>
        <b>Hashtags</b>
        <p>#woodcare #homecare #hyderabad</p>
        <b>Waiting for</b>
        <p>A person to approve</p>
      </div>
      <div className="pane">
        <b>Calendar</b>
        <div className="week">
          {["Mon", "Tue", "Wed draft", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <i key={day} className={day.includes(" ") ? "f" : undefined}>
              {day}
            </i>
          ))}
        </div>
        <b>Steps</b>
        <p>
          Title
          <br />
          Caption and hashtags
          <br />
          Approval
          <br />
          Calendar
          <br />
          Ready to publish
        </p>
      </div>
    </div>
  ),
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
};

export function Preview({ project }: { project: Project }) {
  if (!project.preview) return null;
  return (
    <figure>
      {screens[project.slug]}
      <figcaption>{project.preview}</figcaption>
    </figure>
  );
}
