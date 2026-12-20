/**
 * NEXOVATE'27 — Single Source of Truth Configuration
 * --------------------------------------------------------------------------
 * Edit values in this file to update the event date, venue, registration
 * links, contacts, events, rules, and FAQ entries across the entire site.
 */

window.NEXOVATE_DATA = {
  /* ========================================================================
   * 1. CORE EVENT IDENTITY
   * ====================================================================== */
  meta: {
    name: "NEXOVATE'27",
    wordmark: "NEXOVATE",
    yearSuffix: "'27",
    type: "National-Level Technical Symposium",
    tagline: "Code becomes design.",
    description:
      "A national-level technical symposium by the Department of Computer Science and Design, Kongu Engineering College.",
    department: "Department of Computer Science and Design",
    institution: "Kongu Engineering College",
    location: "Perundurai, Erode - 638 060",
    organizers: [
      {
        short: "CSDA",
        full: "Computer Science and Design Association"
      },
      {
        short: "CDCC",
        full: "Computer Science and Design Coding Club"
      }
    ],
    // Set an ISO string (e.g. "2027-02-20T09:00:00+05:30") to activate live countdown.
    // Leave as "TBA" to display "Date to be announced".
    eventDate: "TBA",
    eventDateDisplay: "TBA",
    venue: "Kongu Engineering College, Perundurai, Erode - 638 060",
    registrationDeadline: "TBA",
    // last year's details, update when announced
    contacts: [
      {
        name: "Sarvesh",
        phone: "94424 43603",
        tel: "+919442443603"
      },
      {
        name: "Sachin",
        phone: "96267 06653",
        tel: "+919626706653"
      }
    ]
  },

  /* ========================================================================
   * 2. BRAND LOGOS (exact relative paths)
   * ====================================================================== */
  logos: [
    {
      id: "kec",
      src: "assets/logos/kec.png",
      alt: "Kongu Engineering College",
      width: 864,
      height: 333
    },
    {
      id: "csda",
      src: "assets/logos/csda.png",
      alt: "CSDA",
      width: 200,
      height: 200
    },
    {
      id: "cdcc",
      src: "assets/logos/cdcc.png",
      alt: "CDCC",
      width: 154,
      height: 154
    }
  ],

  /* ========================================================================
   * 3. NAVIGATION LINKS
   * ====================================================================== */
  nav: [
    { label: "Events", href: "#events", cursor: "View" },
    { label: "Register", href: "#register", cursor: "View" },
    { label: "FAQ", href: "#faq", cursor: "View" },
    { label: "Contact", href: "#contact", cursor: "View" }
  ],

  /* ========================================================================
   * 4. EVENTS CATALOG (Technical & Non-Technical)
   * ====================================================================== */
  events: [
    {
      id: "paper-presentation",
      name: "Paper Presentation",
      category: "Technical",
      teamSize: "Team 1-3",
      accent: "marigold",
      summary: "Present original ideas, research, or prototypes across any domain.",
      chips: ["Team 1-3", "Any topic", "2-para abstract", "Max 7 slides"],
      rules: [
        "Team size: 1 to 3 participants.",
        "Any topic is welcome.",
        "A 2-paragraph abstract is required.",
        "Maximum 7 slides preferred."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    },
    {
      id: "code-combat",
      name: "Code Combat",
      category: "Technical",
      teamSize: "Team of 2",
      accent: "coral",
      summary: "Head-to-head algorithmic problem solving under strict time limits.",
      chips: ["Team of 2", "C / Java / Python", "No internet"],
      rules: [
        "Team of 2 participants.",
        "Allowed languages: C, Java, or Python.",
        "No internet access during the contest.",
        "Time constraints are strictly followed."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    },
    {
      id: "ui-royale",
      name: "UI Royale",
      category: "Technical",
      teamSize: "Team 1-2",
      accent: "marigold",
      summary: "Craft a crisp, functional interface live in Figma from a surprise brief.",
      chips: ["Team 1-2", "Figma", "On-the-spot topic", "No AI"],
      rules: [
        "Team size: 1 to 2 participants.",
        "Design tool: Figma.",
        "Topic will be given on the spot.",
        "AI usage is strictly prohibited."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    },
    {
      id: "ipl-auction",
      name: "IPL Auction",
      category: "Non-Technical",
      teamSize: "Team 3-4",
      accent: "coral",
      summary: "Strategize, bid smart, and build a balanced franchise squad.",
      chips: ["Team 3-4", "11 players", "Max 4 overseas", "Min 75% spent"],
      rules: [
        "Team size: 3 to 4 participants.",
        "Must finish with exactly 11 players.",
        "Maximum 4 overseas players allowed.",
        "Minimum 75% of the purse must be spent."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    },
    {
      id: "clever-quest",
      name: "Clever Quest",
      category: "Non-Technical",
      teamSize: "Team 2-3",
      accent: "marigold",
      summary: "Crack layered clues and race through two score-based rounds.",
      chips: ["Team 2-3", "Score based", "Clue Cracker", "Seeksphere"],
      rules: [
        "Team size: 2 to 3 participants.",
        "Score-based evaluation across rounds.",
        "Round 1: Clue Cracker.",
        "Round 2: Seeksphere."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    },
    {
      id: "bluff-the-brain",
      name: "Bluff The Brain",
      category: "Non-Technical",
      teamSize: "Team of 2",
      accent: "coral",
      summary: "Decode clues, read between the lines, and outsmart the room.",
      chips: ["Team of 2", "Score based", "3 rounds"],
      rules: [
        "Team of 2 participants.",
        "Score-based competition.",
        "3 rounds in total.",
        "Clues of various means will be given."
      ],
      contact: "Sarvesh: 94424 43603 · Sachin: 96267 06653"
    }
  ],

  /* ========================================================================
   * 5. REGISTRATION (Demo Form <-> Live Google Form Switch)
   * ====================================================================== */
  registration: {
    // Organizers: paste the Google Form share link here
    formUrl: "",
    // Organizers: paste the Google Form embed src link here (Send > < > Embed)
    embedUrl: "",
    deadline: "TBA",
    note: "Each participant must fill the form and pay individually.",
    emailNotice:
      "Further details like the WhatsApp group invite and NEXOVATE ID will be shared by email.",
    steps: [
      {
        num: "01",
        title: "Fill the form",
        detail: "Complete your details and enter a unique team name shared with your teammates."
      },
      {
        num: "02",
        title: "Pay individually",
        detail: "Every participant submits the form and completes payment separately."
      },
      {
        num: "03",
        title: "Check your email",
        detail: "Receive your NEXOVATE ID and the official WhatsApp group invite via email."
      }
    ],
    yearOptions: ["I", "II", "III", "IV"]
  },

  /* ========================================================================
   * 6. FAQ ENTRIES — last year's details, update when announced
   * ====================================================================== */
  faq: [
    // last year's details, update when announced
    {
      id: "prizes-certification",
      question: "Prizes and Certification",
      intro: "Cash prizes for all Tech and Non-Tech events.",
      prizes: [
        { rank: "1st Prize", amount: "Rs. 1500" },
        { rank: "2nd Prize", amount: "Rs. 1250" },
        { rank: "3rd Prize", amount: "Rs. 1000" }
      ],
      note: "Certificates will be provided for all participants."
    },
    // last year's details, update when announced
    {
      id: "bus-facility",
      question: "Bus Facility",
      answer:
        "Kongu Engineering College buses will be available for boarding at Perundurai Bus Stand from 7-8 AM. Students can use the college bus to reach the campus on time."
    },
    // last year's details, update when announced
    {
      id: "refreshments-food",
      question: "Refreshments and Food",
      answer:
        "Food and refreshments will be available for all participants on campus."
    },
    // last year's details, update when announced
    {
      id: "contact-details",
      question: "Contact Details",
      contacts: [
        { name: "Sarvesh", phone: "94424 43603", tel: "+919442443603" },
        { name: "Sachin", phone: "96267 06653", tel: "+919626706653" }
      ]
    }
  ]
};
