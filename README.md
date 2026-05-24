# 🗂️ devportfolio-projects

A dynamic, filterable developer portfolio showcasing projects with live GitHub repo integration.

---

## ✨ Features

- 📁 **JSON-driven projects** — all project data loaded from `projects.json`, easy to update
- 🔍 **Real-time search** — search by title, description, tech stack, or category
- 🏷️ **Category filters** — filter by Web, Python, Full-Stack, AI with one click
- ⭐ **Featured section** — highlighted projects displayed separately at the top
- 🪟 **Lightbox modal** — click any card for a full-detail popup view
- 📐 **Grid / List view toggle** — switch between layouts instantly
- 🐙 **Live GitHub API** — fetch and display any user's public repos in real time
- 🎯 **Custom cursor** — smooth cursor + trail effect on desktop
- 📱 **Fully responsive** — mobile-first design with hamburger nav
- 🔢 **Animated counters** — hero stats animate on page load
- ♿ **Accessible** — keyboard navigation, ARIA labels, lazy-loaded images

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Markup | HTML5, Semantic HTML |
| Styling | CSS3, CSS Variables, Flexbox, Grid |
| Logic | Vanilla JavaScript (ES6+) |
| Data | JSON (`projects.json`) |
| Icons | Font Awesome 6 |
| Fonts | Syne + DM Sans (Google Fonts) |
| API | GitHub REST API v3 |

---

## 📁 Project Structure

```
devportfolio-projects/
├── index.html        # Main HTML structure
├── style.css         # All styles, themes, animations
├── app.js            # Core JS — filtering, rendering, GitHub API
└── projects.json     # Your project data (edit this to add projects)
```

---

## 🚀 Getting Started

1. **Clone the repo**
   ```bash
   git clone https://github.com/KhadijaCodes-hub/devportfolio-projects.git
   cd devportfolio-projects
   ```

2. **Open in browser**
   ```bash
   # No build step needed — just open index.html
   open index.html
   ```
   Or use Live Server in VS Code for the best experience.

3. **Add your projects**  
   Edit `projects.json` and add your own project objects:
   ```json
   {
     "id": 1,
     "title": "My Project",
     "description": "What it does.",
     "image_url": "https://...",
     "live_demo_link": "https://...",
     "github_link": "https://github.com/...",
     "category": "Web",
     "technologies": ["HTML5", "CSS3", "JavaScript"],
     "featured": true,
     "stars": 0,
     "forks": 0
   }
   ```

---

## 🔌 GitHub API Section

The live repos section fetches directly from the GitHub API. By default it loads **KhadijaCodes-hub**'s repos — you can type any username in the input and hit **Fetch Repos**.

> **Note:** GitHub's unauthenticated API allows 60 requests/hour per IP. For heavier use, add a personal access token.

---

## 🙋‍♀️ Author

**Khadija Sabir**  
[GitHub](https://github.com/KhadijaCodes-hub)

---

## 📄 License

MIT License — free to use and modify.
