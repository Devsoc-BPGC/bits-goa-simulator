@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
set "mode="
if not "%~2"=="" goto usage
if /i "%~1"=="--dry-run" set "mode=--dry-run"
if not "%~1"=="" if not defined mode goto usage

where.exe node.exe >nul 2>&1 || goto nonode
set "npmTool=npm.cmd"
rem Some Windows nvm installations only expose node.exe on PATH.
for /f "delims=" %%V in ('node.exe --version') do if exist "%LOCALAPPDATA%\Author Software\nvm\installs\%%V\npm.cmd" set "npmTool=%LOCALAPPDATA%\Author Software\nvm\installs\%%V\npm.cmd"
if not exist "node_modules\.bin\vite.cmd" (
  call "%npmTool%" ci
  if errorlevel 1 exit /b 1
)
if not exist "cloudflare\node_modules\.bin\wrangler.cmd" (
  call "%npmTool%" --prefix cloudflare ci
  if errorlevel 1 exit /b 1
)
call "%npmTool%" run build
if errorlevel 1 exit /b 1
call ".\cloudflare\node_modules\.bin\wrangler.cmd" deploy %mode%
exit /b %errorlevel%

:usage
echo Run deploy.cmd to publish or deploy.cmd --dry-run to check without publishing.
exit /b 2

:nonode
echo Install Node.js 24 with npm, then reopen your terminal.
exit /b 1
