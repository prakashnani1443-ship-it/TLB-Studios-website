// Homepage copy. Every conversation here is an illustration, not a client
// record, and the UI labels it "Example Workflow".

export const flows = [
  {
    id: "gym",
    label: "Gym",
    steps: [
      { stage: "Enquiry", time: "9:47 pm", text: "Hi, monthly fees entha?" },
      { stage: "Instant Response", time: "9:47 pm", text: "Hi! Fees list idhi. Free trial kavala?" },
      { stage: "Follow-up", time: "Next day, 10 am", text: "Trial ki eppudu vastaru?" },
      { stage: "Booked", time: "10:12 am", text: "Trial, Saturday 6:30 am" },
    ],
  },
  {
    id: "salon",
    label: "Salon",
    steps: [
      { stage: "Enquiry", time: "8:15 pm", text: "Sunday open aa?" },
      { stage: "Instant Response", time: "8:15 pm", text: "Avunu, 10 to 8. Ye service kavali?" },
      { stage: "Follow-up", time: "Saturday, 11 am", text: "4 pm slot undi. Book cheyyala?" },
      { stage: "Booked", time: "11:04 am", text: "Haircut, Sunday 4 pm" },
    ],
  },
  {
    id: "clinic",
    label: "Clinic",
    steps: [
      { stage: "Enquiry", time: "10:05 pm", text: "Doctor repu unnara?" },
      { stage: "Instant Response", time: "10:05 pm", text: "Unnaru, 5 to 8 pm. Appointment kavala?" },
      { stage: "Follow-up", time: "Next day, 9 am", text: "6:15 slot undi. Confirm cheyyala?" },
      { stage: "Booked", time: "9:20 am", text: "Consultation, 6:15 pm" },
    ],
  },
  {
    id: "bakery",
    label: "Bakery",
    steps: [
      { stage: "Enquiry", time: "7:30 pm", text: "1 kg eggless cake, Friday ki kavali" },
      { stage: "Instant Response", time: "7:30 pm", text: "Sure! Flavour and name cheppandi." },
      { stage: "Follow-up", time: "Wednesday, 4 pm", text: "Design photo pampincham. Ok aa?" },
      { stage: "Booked", time: "4:25 pm", text: "Cake order, Friday 5 pm" },
    ],
  },
];

export const register = [
  { note: "Fees adigaru, call cheyyali", title: "Monthly fees", status: "Replied 9:47 pm", next: "Follow up 10 am" },
  { note: "Sunday slot? number ledu", title: "Sunday slot", status: "Number saved", next: "Booked 4 pm" },
  { note: "Cake, Friday or Saturday??", title: "Eggless cake", status: "Friday confirmed", next: "Pickup 5 pm" },
  { note: "Missed call x 2", title: "Missed call", status: "Message sent", next: "Waiting for reply" },
];

export const process = [
  { title: "Discuss", text: "Tell us how enquiries reach you today and where they get stuck." },
  { title: "Demo", text: "See an example made for your kind of business." },
  { title: "Proposal", text: "Read exactly what we would build before you decide." },
  { title: "Build", text: "We build it, and you check it as it comes together." },
  { title: "Support", text: "We help you run it, fix it and adjust it." },
];

export const demoBusinesses = ["gym", "salon", "clinic", "bakery", "shop"];
export const demoNeeds = [
  { label: "A website", phrase: "a website" },
  { label: "Enquiry follow-up", phrase: "enquiry follow-up" },
  { label: "Reels and Instagram", phrase: "reels and Instagram" },
  { label: "Automation", phrase: "automation" },
];
