# Shivaganga Traders - GST Billing

## Use it
Open `shivaganga-billing.html` (or `dist/shivaganga-billing.html` after a build) in Chrome or Edge.
No internet, server or login needed. Nothing is saved: closing the page clears the bill.

## Change the code (needs Node.js)
    npm install
    npm start        # local server
    npm run build    # rebuilds the single HTML file in dist/

Shop details: `src/business.js`. Calculations: `src/billing.js`. Invoice design: `src/layout.js`
(shared by preview, print and PDF).
