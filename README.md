# Job Opportunities Portal

A high-performance, production-ready, and highly accessible **Job Opportunities Portal** built entirely with semantic HTML5, CSS3, and modern Vanilla ES6+ JavaScript. No frameworks or heavy libraries are used, ensuring a sub-second load time, responsive fluidity, and clean modular code.

## 🚀 Key Features

- **Dynamic API Mapping**: Fetches real user profiles from `https://dummyjson.com/users` and maps them deterministically into detailed, realistic job opportunity cards with Indian tech hub locations (Bangalore, Hyderabad, etc.) and industry-leading companies (Google, Microsoft, Amazon, etc.).
- **Cohesive Filter & Search System**: Combining active search query checks (Title, Skills, Keywords, Company name) with multi-selection filters (Location, Company, Job Type). Results update instantly on change or keyboard input.
- **Stateful Pagination**: Controls display of 6 cards per page. Dynamically renders page counts, active highlights, previous/next triggers, boundary disabling, and accessibility attributes.
- **Rich Dark Mode**: Offers smooth theme toggling with automated system color preference detection. Saves settings to local storage to preserve theme choice across page reloads.
- **UX & Transitions**: Beautiful hover transitions, responsive sliding menus, glassmorphism headers, custom inputs, floating mobile action buttons, and animated shimmering loading cards.
- **Robust Error Handling**: Gracefully handles API network failure with professional warning interfaces, description details, and explicit connection retries.
- **Accessibility (WCAG Compliant)**: Standardized HTML landmark semantics (`<header>`, `<main>`, `<aside>`, `<nav>`, `<footer>`), bypass skip-links for keyboard navigators, visible focus borders, and detailed ARIA labels (`aria-expanded`, `aria-current`, `aria-live`).

---

## 📁 Folder Structure

```text
Job-Opportunities-Portal/
│
├── index.html            # Main semantic markup & shell
│
├── css/
│   ├── style.css         # Styling system, colors, components, skeletons, & themes
│   └── responsive.css    # Viewport overrides, mobile nav menu, & drawer overlays
│
├── js/
│   ├── app.js            # App orchestrator, event delegation, & toast alerts
│   ├── api.js            # Fetch and mapping transformations
│   ├── filter.js         # Intersecting filter algorithms
│   ├── pagination.js     # Paginated boundaries & mathematical offsets
│   └── darkmode.js       # LocalStorage preference & document attributes
│
├── assets/
│   ├── images/           # Image assets directory
│   └── icons/            # Brand/portal icons directory
│
├── .gitignore            # Git exclusion guidelines
└── README.md             # Project documentation
```

---

## 🛠️ Technologies Used

- **HTML5**: Semantic tags, landmark layouts, accessibility integration.
- **CSS3**: Custom CSS properties, CSS Grid, Flexbox, blur filters, keyframes, transitions.
- **JavaScript (ES6+)**: ES Modules (`import`/`export`), async/await fetch, event delegation, dynamic style injections, localStorage API, state management.
- **Fonts & Icons**: Google Fonts (Inter) and Google Material Symbols (Outlined).

---

## 📥 Installation & Running Locally

1. Clone or download this project folder:
   ```bash
   git clone <repository-url>
   cd Job-Opportunities-Portal
   ```

2. Open `index.html` directly in your web browser:
   Double-click the `index.html` file, or right-click and open it with Chrome, Firefox, Safari, or Edge.

3. **Recommended**: Run using a simple HTTP development server to support proper ES Modules and avoid browser CORS/file-system policies on certain configurations:
   ```bash
   # Using Node.js (npx)
   npx http-server ./
   
   # Or using Python 3
   python -m http.server 8000
   ```
   Open your browser to `http://localhost:8080` (npx) or `http://localhost:8000` (python).

---

## 📸 Screenshots & UI States

### 1. Job Card Grid (Desktop - Light Mode)
Modern card cards using CSS Grid, clean typography, badge shapes, and responsive filter cards on the left.

### 2. Dark Mode Activation
Premium slate/dark blue color theme applying consistent high-contrast colors and smooth background fades.

### 3. Shimmer Loading Skeletons
Skeleton blocks pulsing and sweeping light reflections before remote API details resolve, eliminating lay-out shifts.

---

## 🔮 Future Enhancements

- **Saved Jobs Drawer**: Allow users to click bookmark buttons and store target jobs in local storage.
- **Resume Application Form**: Implement a modal form where users can upload resumes and fill details with local validation.
- **Advanced Sorting**: Allow users to sort job cards by salary ranges, experience, or date added.
