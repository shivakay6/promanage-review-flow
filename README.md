# ProManage AI review flow

A customer scans a store's QR code, says whether the visit was Good or Needs Improvement, then:
- **Good**: gets an AI-drafted review, adjusts it with highlight tags, copies it and goes to Google.
- **Needs Improvement**: leaves name, mobile, issue tags and a comment, then sees a thank-you page.

## Run locally
    node local-server.js        # http://localhost:3000   (Node 18+, nothing to install)

## Deploy
| Where | How | Live AI and feedback delivery |
|---|---|---|
| Vercel | Import the folder or run `npx vercel` (framework: Other) | Yes |
| Any Node host (VM, Render, Railway) | Start command `node local-server.js` | Yes |
| Static hosting (Netlify, S3, cPanel) | Upload the **contents of `public/`** | No: built-in writer, demo-mode feedback |

Use HTTPS so copy-to-clipboard works reliably.

## Before real customers use it
1. **Google review links.** In `public/js/config.js`, set `googleReviewUrl` for every store to
   `https://search.google.com/local/writereview?placeid=PLACE_ID`
   (find the ID with Google's "Place ID Finder"). While empty, the button opens a Google Maps search instead.
2. **Feedback storage.** Set `FEEDBACK_WEBHOOK_URL`. **Until you do, feedback is not sent anywhere**;
   it stays in the customer's own browser.
3. **Live AI (optional).** Set `ANTHROPIC_API_KEY` (and `AI_MODEL` to change model).
   Without it the built-in writer is used, which mixes pre-written sentences.
   The endpoint is public, so set a spending limit on the key and add rate limiting at your host.

## Saving feedback to a Google Sheet
In a new Sheet, open Extensions > Apps Script, paste this, then Deploy > Web app
(execute as: Me, access: Anyone). Use the web app URL as `FEEDBACK_WEBHOOK_URL`.

    function doPost(e) {
      var d = JSON.parse(e.postData.contents);
      SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
        .appendRow([d.submittedAt, d.store, d.name, d.phone, d.issues, d.comment]);
      return ContentService.createTextOutput("ok");
    }

Keep that URL private. Names and phone numbers are personal data, so limit who can open the sheet.

## Stores, tags, QR codes
- Add stores and edit tags in `public/js/config.js`. If you change a tag `id`, update `public/js/generator.js` too.
- After deploying, open `/qr.html` and print one QR code per store.

## Google review policy
Google's Maps policy does not allow merchants to selectively ask happy customers for reviews, and reviews
must reflect a genuine experience. This flow sends only "Good" visitors to Google, as your prototype does.
Setting `showGoogleLinkAfterFeedback: true` also offers the link to unhappy customers, which reduces that risk.
Policy: https://support.google.com/contributionpolicy/answer/7400114

## Logo and colour
Colour `#2A5EFE` is the theme colour published on promanage.ai; change `--brand` in `public/css/styles.css`.
The logo loads from ProManage's own server; see `brand.logo` in the config to self-host it.
