# How to open NCR Condominium Monitor

This guide is for a Windows computer. Follow the setup steps once. After setup, double-click **START_SYSTEM.cmd** whenever you want to open the system. You do not need to edit code or install a code editor.

The website runs on your computer, while login and tower records come from the group's online database. Keep your internet connection on.

## Before you begin

Ask the project owner for:

- Access to the [GitHub project](https://github.com/deftnetly/Condonium-Thesis).
- A copy of the project's **.env.local** file, sent directly to you. This file is intentionally excluded from GitHub, so downloading the project alone does not include it.
- Your login details, or confirmation that you should create a customer account. Ask the owner to arrange admin access if you need to add, edit, or delete towers.

If the owner gives you a hosted website link, open that link in your browser and sign in. The installation steps below are for running your own downloaded copy. A GitHub repository link is the project files, not a running website.

## First time setup

### 1. Install Node.js

1. Open the [official Node.js download page](https://nodejs.org/en/download).
2. Choose **Node.js 24 LTS**, **Windows**, and the **Windows Installer (.msi)**. For most Windows computers, choose **x64**; use ARM64 only if your computer uses an ARM processor.
3. Run the downloaded installer. Keep the default options, including **npm** and **Add to PATH**.
4. Finish installation. Close any Command Prompt windows you already had open.

Node.js is the program that starts this project. You do not need to learn JavaScript to use it.

### 2. Download and extract the project

1. Open [deftnetly/Condonium-Thesis](https://github.com/deftnetly/Condonium-Thesis). Sign in to GitHub if required.
2. Make sure the branch shown is **main**.
3. Click the green **Code** button, then **Download ZIP**.
4. Find the ZIP in Downloads, right-click it, and choose **Extract All**.
5. Open the extracted folder, then open the project folder inside it. It will usually be named **Condonium-Thesis-main**.
6. Check that you can see **package.json**, **src**, and **index.html**. This is the folder you will use in the next steps.

Do not run the project from inside the ZIP file.

### 3. Add the database connection file

1. Copy the **.env.local** file provided by the owner.
2. Paste it into the project folder, beside **package.json**.
3. In File Explorer, enable **View → Show → File name extensions**. On Windows 10, use the **View** tab and tick **File name extensions**.
4. Check that the file is named exactly **.env.local**, without **.txt** at the end.

The owner should provide this file already configured. Do not create a new database, put your login password in this file, or upload it to GitHub.

### 4. Install the project files

1. While inside the project folder in File Explorer, click the address bar at the top.
2. Type **cmd** and press **Enter**. A Command Prompt window opens in this folder.
3. Copy this command, paste it into the window, and press **Enter**:

```bat
npm install
```

4. Wait until it finishes and the folder prompt appears again. This can take several minutes. Keep the internet connected.

This command downloads the packages the project needs. You normally run it only once for each new downloaded copy. If it ends with an error, use the help table below.

### 5. Open the system

Double-click **START_SYSTEM.cmd** in the project folder. Leave the window open. The login page should open in your browser once the server is ready.

If your copy does not include the launcher yet, open Command Prompt in the project folder as in Step 4 and run:

```bat
npm run dev -- --open
```

If the browser does not open automatically, look for **Local:** in the command window and open the address shown there. It is usually **http://localhost:5173/**. If that port is already in use, the number may be different.

### 6. Sign in

- Enter the email and password arranged with the project owner.
- If you were told to register, choose **Create an account**. Registration creates a customer account. Confirm your email if the system asks you to.
- For password recovery, enter your email in the login form before choosing **Forgot password?**
- If Manage Towers or Manage Users is missing, ask the owner to check your account role.

There is no default password listed in this guide.

## Every time you want to use the system

1. Connect to the internet.
2. Open your extracted project folder.
3. Double-click **START_SYSTEM.cmd**.
4. Keep its window open while using the website.
5. Sign in if asked.

To stop the system, click the command window and press **Ctrl + C**. If it asks **Terminate batch job (Y/N)?**, type **Y** and press Enter. Closing the browser tab alone does not stop the server.

## Quick tour

| Page | What you can do |
| --- | --- |
| Dashboard | See totals and charts. Choose a Data Year and city to narrow the records. |
| Regions | Click a city on the map, choose a year, and search its tower records. |
| Reports | Choose a year, city, report type, and format, then export the report. |
| Tower Data | Browse saved records as a customer. |
| Manage Towers | Admins can add, edit, and delete saved tower records. |

**Data Year** is the year represented by the record and occupancy estimate. **All Years** combines annual records, so the same tower can appear more than once. Selecting an entry from the document catalog fills the form; it is added to the database only after you save it.

Your downloaded copy uses the group's shared database. Saved tower changes can therefore be visible to other group members.

## If something does not work

| What you see | What to do |
| --- | --- |
| GitHub shows 404 or denies access | Check that you are signed in to the correct GitHub account. Ask the owner to grant access. |
| `npm is not recognized` or `node is not recognized` | Install Node.js, then close and reopen Command Prompt. Restart Windows if needed. |
| `npm.ps1 cannot be loaded` | Use **Command Prompt** by typing `cmd` in the folder address bar, or use the launcher. |
| An error mentions missing `package.json` or `ENOENT` | You opened the wrong folder. Find the folder containing `package.json`, then open Command Prompt there. |
| `vite is not recognized` or packages are missing | Run `npm install` inside the project folder and wait for it to finish. |
| Package installation fails | Check your internet connection. Save the full error message and send it to the project owner. |
| Missing Supabase environment variables | Check that `.env.local` is beside `package.json` and is not named `.env.local.txt`. Stop and restart the system after adding the file. |
| Browser says the site cannot be reached | Start the system again and use the exact **Local:** address shown in its window. |
| Login fails or data will not load | Check the internet connection and your credentials. Ask the owner to check the database connection, account profile, and permissions. |

If you need help, send the project owner the error text or a screenshot. Do not include passwords or database keys.

## Getting a newer version

Download and extract the latest **main** ZIP into a new folder. Copy your `.env.local` file into that new project folder, run `npm install`, then use the launcher there. Keep your old copy until the new one opens successfully.

The **localhost** address only works on the computer running the system. Sending that address to someone on another computer will not open your copy for them.
