# NEXOVATE'27

Static website for **NEXOVATE'27**, the national-level technical symposium organized by the **Department of Computer Science and Design**, Kongu Engineering College, Perundurai, Erode - 638 060 (**CSDA** & **CDCC**).

Built with plain HTML, CSS, and vanilla JavaScript — no build step, no frameworks, and no database. Only GSAP, ScrollTrigger, and Lenis are loaded from CDN.

## Project Structure

```
nexovate_27/
├── index.html          # Page layout & semantic structure
├── css/
│   └── styles.css      # Light theme design system & responsive styles
├── js/
│   ├── data.js         # Single file to edit all site content & links
│   └── main.js         # UI rendering, rules drawer, demo form & animations
├── assets/
│   └── logos/
│       ├── kec.png     # Kongu Engineering College logo
│       ├── csda.png    # CSDA logo
│       └── cdcc.png    # CDCC logo
└── README.md
```

## How to update this website

Almost everything on the site is loaded from **`js/data.js`**. You do not need to touch `index.html`, `css/styles.css`, or `js/main.js` for routine updates.

### 1. Edit `js/data.js`

Open `js/data.js` in any text editor (VS Code, Notepad, etc.) and update the sections inside `window.NEXOVATE_DATA`:

- **Event date & countdown (`meta.eventDate` / `meta.eventDateDisplay`)**
  - Leave `eventDate` as `"TBA"` to show *"Date to be announced"*.
  - To enable the live ticking countdown, set `eventDate` to an ISO date string, for example:
    `"2027-02-20T09:00:00+05:30"`
  - Update `eventDateDisplay` (for example `"Feb 20, 2027"`).
- **Venue & college info (`meta.venue`, `meta.location`)**
  - Edit the venue string directly.
- **Contact numbers (`meta.contacts` and `faq`)**
  - Update `name`, `phone` (display format), and `tel` (`+91...` tap-to-call format).
  - Update the same numbers inside the `contact-details` FAQ entry (marked `last year's details, update when announced`).
- **Events & rules (`events`)**
  - Each event has `name`, `category` (`"Technical"` or `"Non-Technical"`), `teamSize`, `summary`, `chips`, `rules` (array of strings), and `contact`.
  - Editing an event automatically updates its card, its Rules Drawer, and the Event dropdown inside the Demo Form.
- **FAQ (`faq`)**
  - All four FAQ entries currently carry last year's details (`// last year's details, update when announced`). Update prize amounts, bus timings, food info, or contact numbers directly there.
- **Registration deadline & live Google Form (`registration`)**
  - Update `registration.deadline` (e.g., `"Feb 15, 2027"`).
  - While `registration.embedUrl` is empty (`""`), the site shows the built-in **DEMO FORM** (which validates fields locally and sends nothing).
  - To switch to your real Google Form:
    1. Open your Google Form → click **Send** → copy the **share link** and paste it into `registration.formUrl`.
    2. Click **Send** → choose the **`< >` Embed HTML** tab → copy **only the `src="..."` URL** inside the `<iframe>` code and paste it into `registration.embedUrl`.
    3. Save `js/data.js`. The demo form is replaced automatically by your live Google Form iframe and an **Open form in new tab** button.

### 2. Logos (`assets/logos/`)

Replace any logo by saving a file with the **same filename** inside `assets/logos/`:

- `assets/logos/kec.png` (wide banner logo, ~2.6:1 ratio)
- `assets/logos/csda.png` (square logo, 1:1)
- `assets/logos/cdcc.png` (square logo, 1:1)

Keep each file under ~300 KB. Logos with white backgrounds blend smoothly onto the light mint/white logo chips automatically.

### 3. Run locally

No build tools are required. Open a terminal inside the project folder and start any simple static server:

```bash
python -m http.server 8080
```

Then open **http://localhost:8080** in your browser. (Press `Ctrl + C` in the terminal to stop the server.)

### 4. Deploy

Because this is a pure static site, you can host it free anywhere with zero configuration:

- **GitHub Pages**: push the folder to a GitHub repo → **Settings → Pages → Deploy from branch (`main`, `/ (root)`)**.
- **Netlify**: drag and drop the `nexovate_27` folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect your Git repo (no build command, publish directory `.`).
- **Vercel / Cloudflare Pages**: connect your Git repo with no build command and output directory `.` (root).
