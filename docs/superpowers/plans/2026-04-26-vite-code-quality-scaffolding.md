# Vite & Code Quality Scaffolding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a modern React frontend with Vite, Prettier code formatting, and Tailwind CSS styling while establishing code quality standards.

**Architecture:** Start with a Vite React template, layer in Prettier for consistent code formatting with opinionated rules, then integrate Tailwind CSS with PostCSS processing. The setup flows: Vite scaffold → code formatting rules → styling framework, with each component independently testable.

**Tech Stack:**
- **Build Tool:** Vite (React template)
- **Code Formatter:** Prettier (semi: true, singleQuote: true, trailingComma: "es5")
- **Styling:** Tailwind CSS with PostCSS and Autoprefixer

---

## File Structure

**New directories and files:**
```
frontend/                          # Vite project root (created by scaffolding)
├── .prettierrc                     # Prettier configuration (code formatting rules)
├── package.json                    # Dependencies and scripts (managed by Vite & npm)
├── package-lock.json              # Locked dependency versions
├── vite.config.js                  # Vite configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── postcss.config.js               # PostCSS configuration
├── index.html                      # Entry HTML file
├── src/
│   ├── main.jsx                    # React entry point
│   ├── App.jsx                     # App component
│   ├── App.css                     # (Vite default)
│   └── index.css                   # Tailwind CSS directives
├── public/                         # Static assets
├── node_modules/                   # Dependencies
└── .gitignore                      # Git ignore rules
```

---

## Task 1: Scaffold Vite React Project

**Files:**
- Create: `frontend/` (directory with all Vite scaffold files)

- [ ] **Step 1: Run Vite scaffolding command**

From the repository root, run:
```bash
npm create vite@latest frontend -- --template react
```

Expected output:
```
Need to install the following packages:
create-vite@...
Ok to proceed? (y) y
✔ Scaffolding project in ./frontend...
✔ Done. Now run:

  cd frontend
  npm install
```

- [ ] **Step 2: Install dependencies**

```bash
cd frontend
npm install
```

Expected output: Installation completes successfully with no critical errors.

- [ ] **Step 3: Verify Vite scaffold structure**

Check that these files exist:
```bash
ls -la frontend/
# Should show: vite.config.js, package.json, index.html, src/, public/, etc.

ls -la frontend/src/
# Should show: main.jsx, App.jsx, App.css, index.css, etc.
```

- [ ] **Step 4: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold Vite React project with npm create vite"
```

---

## Task 2: Install and Configure Prettier

**Files:**
- Create: `frontend/.prettierrc`
- Modify: `frontend/package.json` (Prettier added to devDependencies)

- [ ] **Step 1: Install Prettier as dev dependency**

```bash
cd frontend
npm install --save-dev prettier
```

Expected output:
```
added X packages, and audited Y packages in Zs
```

- [ ] **Step 2: Create .prettierrc configuration file**

Create `frontend/.prettierrc` with the exact content:

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5"
}
```

- [ ] **Step 3: Verify configuration is applied**

Run Prettier on the source files to ensure it parses the config:
```bash
npm run preview
# Output should start dev server without errors related to Prettier config
```

- [ ] **Step 4: Format existing code**

Apply Prettier formatting to the scaffold files:
```bash
npx prettier --write src/
```

Expected output shows files being formatted:
```
src/main.jsx 11ms
src/App.jsx 8ms
src/index.css 5ms
```

- [ ] **Step 5: Commit**

```bash
git add frontend/.prettierrc frontend/package.json frontend/package-lock.json frontend/src/
git commit -m "feat: add Prettier configuration with semi:true, singleQuote:true, trailingComma:es5"
```

---

## Task 3: Install and Configure Tailwind CSS

**Files:**
- Create: `frontend/tailwind.config.js`
- Create: `frontend/postcss.config.js`
- Modify: `frontend/src/index.css` (Tailwind directives)
- Modify: `frontend/package.json` (tailwindcss, postcss, autoprefixer added)

- [ ] **Step 1: Install Tailwind CSS and dependencies**

```bash
cd frontend
npm install -D tailwindcss postcss autoprefixer
```

Expected output:
```
added X packages, and audited Y packages in Zs
```

- [ ] **Step 2: Initialize Tailwind configuration**

Run the Tailwind init command with PostCSS config:
```bash
npx tailwindcss init -p
```

Expected output:
```
created tailwind.config.js
created postcss.config.js
```

- [ ] **Step 3: Configure Tailwind content paths**

Edit `frontend/tailwind.config.js` and update the `content` array to include all JSX files:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 4: Add Tailwind CSS directives to index.css**

Edit `frontend/src/index.css` and ensure it has these Tailwind directives (or replace existing content):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: Verify Tailwind is working**

Update `frontend/src/App.jsx` to use a Tailwind class:

```jsx
export default function App() {
  return (
    <div className="flex items-center justify-center h-screen">
      <h1 className="text-4xl font-bold text-blue-600">
        Vite + React + Tailwind
      </h1>
    </div>
  )
}
```

- [ ] **Step 6: Format updated files with Prettier**

```bash
npx prettier --write src/ tailwind.config.js postcss.config.js
```

- [ ] **Step 7: Commit**

```bash
git add frontend/tailwind.config.js frontend/postcss.config.js frontend/src/ frontend/package.json frontend/package-lock.json
git commit -m "feat: configure Tailwind CSS with PostCSS and Autoprefixer"
```

---

## Task 4: Verify Setup and Start Dev Server

**Files:**
- No new files created (verification only)

- [ ] **Step 1: Verify npm scripts are available**

Check `frontend/package.json` has these scripts:

```bash
cd frontend
npm run --list
```

You should see at minimum:
- `dev` - starts dev server
- `build` - builds for production
- `preview` - previews production build

- [ ] **Step 2: Start development server**

```bash
npm run dev
```

Expected output:
```
  VITE v... dev server running at:

  > Local:   http://localhost:5173/
```

Note the port - it should be `5173` by default, but Vite will auto-increment if busy.

- [ ] **Step 3: Verify in browser**

Navigate to `http://localhost:5173/` in your browser. You should see:
- The "Vite + React + Tailwind" heading (styled with Tailwind classes)
- No console errors
- Blue text, centered on the page

- [ ] **Step 4: Verify Prettier formatting on save**

Make a change to a file and save it (if using editor integration with Prettier). The file should be auto-formatted according to .prettierrc rules.

- [ ] **Step 5: Verify build process**

Stop the dev server (Ctrl+C) and run:

```bash
npm run build
```

Expected output:
```
✓ built in XXms

dist/index.html                   0.48 kB │ gzip:  0.31 kB
dist/assets/index-ABC123.js     123.45 kB │ gzip: 40.12 kB
dist/assets/index-DEF456.css      1.23 kB │ gzip:  0.56 kB
```

- [ ] **Step 6: Verify linting script (if configured)**

Check if npm run lint exists:
```bash
npm run lint 2>&1 | head -20
```

Note: The Vite scaffold may not include a linter by default. If `npm run lint` fails, this is expected for now and can be addressed in a follow-up task.

- [ ] **Step 7: Stop dev server and commit verification**

Press Ctrl+C to stop the server.

```bash
git add frontend/src/App.jsx
git commit -m "feat: verify Vite dev server runs on localhost:5173 with Tailwind styling"
```

---

## Specification Coverage Checklist

- [x] **Vite Initialization:** Scaffold using `npm create vite@latest frontend -- --template react` ✓ Task 1
- [x] **Prettier Setup:** Install Prettier ✓ Task 2, Step 1
- [x] **Prettier Configuration:** Create `.prettierrc` with `semi: true, singleQuote: true, trailingComma: "es5"` ✓ Task 2, Step 2
- [x] **Tailwind Installation:** Install tailwindcss, postcss, autoprefixer ✓ Task 3, Step 1
- [x] **Tailwind Init:** Run `npx tailwindcss init -p` ✓ Task 3, Step 2
- [x] **Content Paths:** Configure to include all JSX files ✓ Task 3, Step 3
- [x] **Verification:** Dev server starts on `http://localhost:5173` ✓ Task 4, Step 2-3
- [x] **Verification:** npm run lint is attempted (deferred if not in default scaffold) ✓ Task 4, Step 6

---

## Next Steps

After completing all tasks:
1. **Optional:** Add ESLint for JavaScript linting (separate task)
2. **Optional:** Configure Git pre-commit hooks for Prettier formatting
3. **Optional:** Add component library or UI toolkit on top of Tailwind
