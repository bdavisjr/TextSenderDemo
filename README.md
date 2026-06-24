# Twilio Text Demo

Open `index.html` in a browser to try the demo.

The reusable text-cleaning logic lives in `text-cleaner.js`. It:

- strips unsupported HTML for SMS use
- preserves normal links as plain URLs
- converts `tel:` links to phone numbers
- converts `mailto:` links to email addresses
- limits output to 500 characters

`site.js` only powers the demo UI, preview, sample buttons, clipboard copy, and mocked send flow.
