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

  // "label" is shown to customers. The keys match the sentence bank in generator.js.
  aspects: [
    { id: "ease",       label: "Ease of Use" },
    { id: "listings",   label: "Listing Management" },
    { id: "reviews",    label: "Review Management" },
    { id: "seo",        label: "Local Search Visibility" },
    { id: "support",    label: "Customer Support" },
    { id: "onboarding", label: "Onboarding" },
    { id: "value",      label: "Pricing and Value" }
  ],

  // Try the server's live AI first; falls back to the built-in writer if unavailable.
  useLiveAI: true,

  // false = as in the prototype. true also offers the Google link after negative feedback
  // (see "Google review policy" in the README).
  showGoogleLinkAfterFeedback: false
};
