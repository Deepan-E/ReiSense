# Import the update into dev

Test the extracted folder first. In your existing checkout run git switch dev and git status. Preserve any uncommitted work before copying. Compare changes to the original ZIP with your own edits, particularly README.md and docs. Copy the contents of the extracted ReiSense folder into the existing checkout. Keep .git, .venv and docs/screenshots. The old images depict V1, so keep them as historical images or replace them during the next acceptance check.

After testing in the checkout, stage only the intended changes.

```powershell
git add app.py data keigo static templates tests docs README.md requirements.txt .gitignore
git diff --cached --stat
git diff --cached --check
git commit -m "Build ReiSense contextual review, editing, templates and practice tools"
git push origin dev
```

Review before pushing. The repository name, release tags and main branch are unchanged by this workflow.
