# Vibgyor Gurugram 6A Student Portal

Student portal for **Vibgyor Gurugram Grade 6A** featuring School Holidays, 5-Week Canteen Menu, Student Notes (with local file attachments), Class Timetable, Student Info, School Info, Group Photos, and Other Services.

## How to Publish Using GitHub (GitHub Pages — Free)

This repository is already configured with a GitHub Actions workflow (`.github/workflows/deploy.yml`) and subpath-safe assets so it publishes automatically on GitHub Pages.

### Step 1: Create a GitHub Repository
1. Sign in to [GitHub](https://github.com) and click **New repository** (e.g., `vibgyor-6a`).
2. Leave it **Public** (free GitHub Pages requires a public repo on free accounts) and **do not** initialize with an extra README or license if pushing existing files.

### Step 2: Push Your Project Files to GitHub
Download/export this project folder to your computer, open a terminal inside the folder, and run:

```bash
git init
git add .
git commit -m "Initial commit: Vibgyor Gurugram 6A portal"
git branch -M main
git remote add origin https://github.com/<your-github-username>/<your-repo-name>.git
git push -u origin main
```

### Step 3: Turn On GitHub Pages
1. Open your repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to the **Actions** tab to watch the **Deploy Vibgyor Gurugram 6A to GitHub Pages** workflow run (about 1–2 minutes).
4. Once finished, your live URL will appear in **Settings → Pages** (for example: `https://<your-github-username>.github.io/<your-repo-name>/`).

Whenever you push new changes to `main`, GitHub Actions automatically rebuilds and updates your live website.

## Optional: Alternative Hosting via GitHub (Vercel / Netlify)
You can also connect the same GitHub repository to **Vercel** or **Netlify**:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
