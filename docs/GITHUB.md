# Publish on GitHub

Suggested repository name: `keigo-business-japanese-checker`.

Create a new public repository on GitHub. Do not initialize it with README, .gitignore or license because the ZIP already has README and .gitignore. Extract the ZIP, open PowerShell inside the `keigo-checker` folder, and verify the application using the README first.

## Commit 1: repository foundation

```powershell
git init -b main
git add README.md .gitignore requirements.txt
git commit -m "Initialize project documentation and dependencies"
git remote add origin https://github.com/YOUR_USERNAME/keigo-business-japanese-checker.git
git push -u origin main
git switch -c dev
```

## Commit 2: working implementation

After reviewing the code and running the app and tests locally, add the implementation, documentation and any actual screenshots.

```powershell
git add app.py keigo data templates static tests docs README.md
git status
git commit -m "Implement recipient-aware Japanese business language checker"
git push -u origin dev
```

Only merge `dev` to `main` after your own acceptance and explicit approval. If a fix is needed, make a truthful fix commit. Do not backdate or fabricate development history. The two commits represent a real repository setup and implementation import, not separate dates of development. You should be able to explain the design and acknowledge assistance when required.
