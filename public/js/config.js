/* Everything you are likely to change lives in this file. */
window.APP_CONFIG = {
  brand: {
    name: "ProManage",
    // Official logo from promanage.ai. To self-host it, save the file in public/assets
    // and change this to e.g. "assets/logo.png". If it cannot load, "PM" is shown.
    logo: "https://blob.promanage.biz/promanage/images/logo-color-230x60.png"
  },

  // One entry per store. The QR code for a store points to  .../?store=<key>
  stores: {
    "delhi-new-friends-colony": {
      name: "ProManage-Delhi-New Friends Colony",
      // REPLACE with the store's real link:
      // https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID
      googleReviewUrl: ""
    },
    "ghaziabad-indirapuram": {
      name: "ProManage-Ghaziabad-Indirapuram",
      googleReviewUrl: ""
    }
  },
  defaultStore: "delhi-new-friends-colony",

  // Tells the live AI what kind of business this is.
  businessType: "gold loan and financial services branch",

  // "label" is shown to customers. The ids match the sentence bank in generator.js.
  aspects: [
    { id: "speed",         label: "Quick Loan Processing" },
    { id: "valuation",     label: "Gold Valuation" },
    { id: "safety",        label: "Gold Safety and Security" },
    { id: "rates",         label: "Interest Rates and Charges" },
    { id: "documentation", label: "Simple Documentation" },
    { id: "staff",         label: "Staff Behaviour" },
    { id: "repayment",     label: "Repayment Options" }
  ],

  // Try the server's live AI first; falls back to the built-in writer if unavailable.
  useLiveAI: true,

  // false = as in the prototype. true also offers the Google link after negative feedback
  // (see "Google review policy" in the README).
  showGoogleLinkAfterFeedback: false
};
