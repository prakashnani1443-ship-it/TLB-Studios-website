// The scripted demonstration. Four invented businesses, no real people, and
// no AI model behind it. The steps show how TLB would divide the work.

export type Case = {
  name: string;
  document: string;
  fields: [string, string][];
  /** What the reviewer found, when something is unusual. */
  odd?: string;
  /** What each of the first five steps has to say. */
  steps: [string, string, string, string, string];
  draft: string;
  /** The second draft, after "Send back". */
  shorter: string;
  outcome: string;
};

export const roles = [
  "Incoming request",
  "AI reader",
  "Planner",
  "Producer",
  "Reviewer",
  "Human approval",
  "Outcome",
];

export const cases: Case[] = [
  {
    name: "Dental lab",
    document: "Work order",
    fields: [
      ["From", "A clinic, by WhatsApp"],
      ["Work", "Zirconia crown, tooth 26"],
      ["Needed", "Friday"],
    ],
    odd: "The clinic’s note and photo name two different shades.",
    steps: [
      "“Zirconia crown, upper left first molar, shade A2. Can we have it by Friday?”",
      "Crown, tooth 26, shade A2, due Friday. A photo is attached.",
      "Milling is free on Wednesday, glazing on Thursday. Friday is possible.",
      "Opened a work order and drafted a reply to the clinic.",
      "The photo label says A3. The note says A2. Stopped here.",
    ],
    draft:
      "We have your crown for tooth 26 and can deliver on Friday. Your note says shade A2 and the photo says A3. Which one should we use?",
    shorter: "Crown for tooth 26, ready Friday. Please confirm the shade: A2 or A3?",
    outcome: "Reply approved. The job waits for the shade, so nothing is milled twice.",
  },
  {
    name: "Gym",
    document: "Renewal message",
    fields: [
      ["Member", "Sample member"],
      ["Plan", "Ends on Sunday"],
      ["Usual time", "Evenings"],
    ],
    steps: [
      "A membership ends on Sunday. The last visit was three weeks ago.",
      "A renewal, and a member who may be drifting away.",
      "The evening trainer is free on Saturday at 6.",
      "Drafted a message that invites them back before it asks for money.",
      "No discount promised. The member agreed to messages. Nothing unusual.",
    ],
    draft:
      "We have missed you in the evenings. Your plan ends on Sunday. Would you like a session with the trainer on Saturday at 6 before you decide?",
    shorter:
      "Your plan ends on Sunday. The trainer is free on Saturday at 6 if you would like to come back in.",
    outcome: "Message approved. The trainer’s Saturday slot is held.",
  },
  {
    name: "Salon",
    document: "Booking change",
    fields: [
      ["Booking", "Hair colour, 5 pm today"],
      ["Wants", "Tomorrow"],
      ["Stylist", "The same one"],
    ],
    steps: [
      "“Running late at work. Can I move my 5 pm colour to tomorrow?”",
      "A change of booking, not a cancellation.",
      "The same stylist is free tomorrow at 4. One person is waiting for today at 5.",
      "Drafted the reply, and an offer for the person who is waiting.",
      "Colour needs two hours, and 4 pm leaves enough. Nothing unusual.",
    ],
    draft:
      "No problem. Your stylist is free tomorrow at 4 pm, with enough time for the colour. Shall we move you there?",
    shorter: "Tomorrow at 4 pm works, with the same stylist. Shall we move you?",
    outcome: "Reply approved. Today’s 5 pm is offered to the person waiting.",
  },
  {
    name: "Distributor",
    document: "Purchase order",
    fields: [
      ["Item", "Cooking oil, 15 litre tins"],
      ["Stock", "Below the safe level"],
      ["Supplier", "Sample supplier"],
    ],
    odd: "The quantity is twice the usual order.",
    steps: [
      "Evening stock count: cooking oil is below the safe level.",
      "A real shortage. It matches this week’s sales.",
      "Two suppliers can deliver before the weekend.",
      "Drafted a purchase order to the first supplier.",
      "The quantity is twice the usual order. Stopped here.",
    ],
    draft:
      "Please supply cooking oil in 15 litre tins, twice our usual quantity, for delivery before Saturday. Kindly confirm the rate before dispatch.",
    shorter:
      "Please supply our usual quantity of cooking oil in 15 litre tins before Saturday, and confirm the rate first.",
    outcome: "Order approved. The store team knows what is coming, and when.",
  },
];
