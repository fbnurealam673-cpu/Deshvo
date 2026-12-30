@echo off
rem Double-click to send your changes to GitHub (the VPS then updates itself)
cd /d "%~dp0"
if not exist ".git" (echo This folder is not cloned from GitHub. See DEPLOY.md & pause & exit /b 1)
set "MSG="
set /p MSG="What did you change? "
if "%MSG%"=="" set "MSG=update"
git add -A
git diff --cached --quiet || git commit -m "%MSG%" || goto fail
git pull --rebase origin main || goto fail
git push origin HEAD:main || goto fail
echo Done. Check the Actions tab on GitHub.
pause
exit /b 0
:fail
echo FAILED. Take a screenshot of this window.
pause
exit /b 1
