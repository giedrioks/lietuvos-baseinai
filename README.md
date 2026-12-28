# Pools of Lithuania tracker

A static page (`index.html`) that saves to your own Google Sheet through a small script (`Code.gs`).
Visitors need no Google or Claude account, only the group PIN.

## 1. Create the storage (about 5 minutes)

1. Create an empty Google Sheet. A personal Google account is best, since company accounts often block step 5.
2. Open **Extensions > Apps Script**, delete the sample code and paste in all of `Code.gs`.
3. Change `change-me` in `const PIN = 'change-me';` to a phrase that is hard to guess, then save.
4. Click **Deploy > New deployment**, and choose the type **Web app**.
5. Set **Execute as** to *Me* and **Who has access** to *Anyone*. Click **Deploy** and approve the access request.
   Google may warn that the app is not verified. It is your own script: choose **Advanced**, then continue.
6. Copy the web app URL that ends in `/exec`.

## 2. Link the page

Open `config.js` and paste the URL between the quotes:

    window.SHEET_URL = 'https://script.google.com/macros/s/.../exec';

## 3. Put it online

**GitHub Pages:** create a repository and upload `index.html` and `config.js`. In **Settings > Pages**, choose
*Deploy from a branch*, then `main` and `/ (root)`. On a free GitHub plan the repository must be public.

**Vercel:** import the repository as a project with the framework preset *Other* and no build command.

Open the address, enter the PIN once on each device, and start ticking.

## Good to know

- Never upload `Code.gs` after you have put your PIN in it.
- Ticks made without a connection stay on the device and are sent once the sheet answers.
- Other people's changes appear within about 20 seconds.
- You can edit the sheet by hand. Keep the tab names, the header row and the `id` column as they are.
- Ticket prices and other expenses are both in the `prices` tab. Rows with an id ending in `:other` are other expenses.
- If you change `Code.gs` or the PIN later, use **Deploy > Manage deployments > Edit > New version**.
  This keeps the same URL.
- While `config.js` is empty, the page works as a demo and saves in one browser only. Demo ticks do not move to the sheet.
