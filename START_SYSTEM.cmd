@echo off
title NCR Condominium Monitor
pushd "%~dp0"
if errorlevel 1 goto folder_error

where node >nul 2>nul
if errorlevel 1 goto node_missing
where npm.cmd >nul 2>nul
if errorlevel 1 goto node_missing
if not exist "package.json" goto folder_error
if not exist ".env.local" goto config_missing
if not exist "node_modules\vite\bin\vite.js" goto packages_missing

echo Opening NCR Condominium Monitor...
echo Keep this window open while using the website.
echo To stop the system, press Ctrl+C.
echo.
call npm.cmd run dev -- --open
echo.
echo The system has stopped. If an error appeared above, send it to the project owner.
pause
popd
exit /b

:node_missing
echo Node.js or npm was not found.
echo Install Node.js 24 LTS, then reopen this launcher.
echo Read GUIDE_FOR_GROUPMATES.md for the setup steps.
goto finish

:config_missing
echo The database connection file .env.local is missing.
echo Ask the project owner for this file and put it beside package.json.
goto finish

:packages_missing
echo The required packages are missing.
echo Open Command Prompt in this folder and run: npm install
echo After it finishes, double-click this launcher again.
goto finish

:folder_error
echo The project folder could not be opened or package.json is missing.
echo Extract the ZIP and keep this launcher inside the project folder.

:finish
echo.
pause
popd
exit /b 1
