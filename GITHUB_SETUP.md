# GitHub Setup Guide

Follow these steps to get your project on GitHub for collaboration.

## Prerequisites

1. **Install Git** (if not already installed):
   - Download from: https://git-scm.com/download/win
   - Or install via winget: `winget install Git.Git`
   - Verify installation: Open a new terminal and run `git --version`

2. **Create a GitHub Account** (if you don't have one):
   - Go to: https://github.com
   - Sign up for a free account

## Step-by-Step Setup

### 1. Initialize Git Repository

Open PowerShell or Command Prompt in your project directory and run:

```bash
git init
```

### 2. Configure Git (if first time)

Set your name and email (use your GitHub email):

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Add All Files

```bash
git add .
```

### 4. Create Initial Commit

```bash
git commit -m "Initial commit: Virtual Cocktail Menu PWA"
```

### 5. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `virtual-cocktail-menu` (or your preferred name)
3. Description: "AI-powered Progressive Web App for personalized cocktail recommendations"
4. Choose **Public** (for collaboration) or **Private**
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click **Create repository**

### 6. Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/virtual-cocktail-menu.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### 7. Verify Upload

Visit your repository on GitHub to confirm all files are uploaded.

## For Collaboration

### Adding Collaborators

1. Go to your repository on GitHub
2. Click **Settings** → **Collaborators**
3. Click **Add people**
4. Enter their GitHub username or email
5. They'll receive an invitation to collaborate

### Working with the Repository

**Pull latest changes:**
```bash
git pull origin main
```

**Make changes and push:**
```bash
git add .
git commit -m "Description of your changes"
git push origin main
```

**Create a new branch for features:**
```bash
git checkout -b feature-name
# Make your changes
git add .
git commit -m "Add new feature"
git push origin feature-name
```

Then create a Pull Request on GitHub to merge into main.

## Troubleshooting

### If you get authentication errors:
- Use GitHub Personal Access Token instead of password
- Generate token: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
- Use token as password when pushing

### If files are too large:
- Make sure `node_modules` and `dist` are in `.gitignore` (they already are)
- Large image files might need Git LFS if over 100MB

## Quick Reference Commands

```bash
# Check status
git status

# See what changed
git diff

# View commit history
git log

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard local changes
git checkout -- .
```


