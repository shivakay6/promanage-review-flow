/* Built-in review writer: no API key or server needed. */
(function () {
  const BANK = {
    speed: [
      "The loan was processed quickly without making me wait around.",
      "I got my loan sorted much faster than I expected.",
      "The whole loan process moved quickly, which really helped.",
      "Processing was fast and there were no unnecessary delays."
    ],
    valuation: [
      "The gold was valued in front of me and explained clearly.",
      "Gold valuation felt fair and transparent.",
      "They checked my gold carefully and told me how the value was worked out.",
      "I was comfortable with the way the valuation was done."
    ],
    safety: [
      "I feel confident that my gold is being kept safely.",
      "They handled my ornaments with care, which gave me peace of mind.",
      "The security arrangements at the branch made me feel comfortable.",
      "Safety of the pledged gold was explained well."
    ],
    rates: [
      "Interest rates and charges were explained clearly up front.",
      "The staff were open about the charges, so there was no confusion.",
      "I understood the interest and fees before going ahead.",
      "The loan terms and charges were laid out in a simple way."
    ],
    documentation: [
      "Very little paperwork was needed and it was easy to complete.",
      "Documentation was simple and the staff helped me through it.",
      "The paperwork was straightforward, with no running around.",
      "Submitting my documents was quick and hassle free."
    ],
    staff: [
      "The staff were polite and patient with all my questions.",
      "Branch staff treated me respectfully and guided me well.",
      "The team at the counter was friendly and helpful.",
      "Everyone I dealt with was courteous and professional."
    ],
    repayment: [
      "The repayment options are flexible and easy to understand.",
      "I could choose a repayment plan that suits me.",
      "They explained the ways to repay clearly.",
      "Repayment is convenient, which takes some pressure off."
    ]
  };

  const OPEN = [
    "Really happy with my visit to ProManage.",
    "Had a good experience at this ProManage branch.",
    "My gold loan experience with ProManage was pleasant.",
    "Glad I visited ProManage for my loan.",
    "My experience with ProManage has been positive.",
    "Went in a little unsure and came away happy.",
    "Good experience overall.",
    ""
  ];
  const GENERAL = [
    "Everything felt easy and well managed.",
    "The whole process was smooth from start to finish.",
    "The staff are professional and helpful.",
    "Things were handled properly without repeated follow-ups.",
    "I got the help I needed.",
    "Everything was explained clearly and there was no confusion."
  ];
  const CLOSE = [
    "Would definitely recommend this branch.",
    "Happy with the service.",
    "Worth visiting if you need a gold loan.",
    "I would come here again.",
    "I would suggest them to others.",
    "Keep up the good work.",
    "A dependable place.",
    ""
  ];

  const SHORT = [
    "Good experience at ProManage, would recommend.",
    "Happy with ProManage. The staff are helpful.",
    "Yes, I would suggest ProManage. Smooth experience.",
    "Smooth gold loan experience at ProManage.",
    "ProManage did the job well. Happy with it.",
    "Nice visit overall, the staff were helpful."
  ];

  const seen = new Set();
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

  function compose(ids) {
    const chosen = shuffle(ids.filter(id => BANK[id]));
    const short = chosen.length <= 1 && Math.random() < 0.35;
    let parts;
    if (chosen.length) {
      parts = chosen.map(id => pick(BANK[id]));
      if (!short) parts = [pick(OPEN), ...parts, pick(CLOSE)];
    } else {
      parts = short ? [pick(SHORT)]
                    : [pick(OPEN), ...shuffle(GENERAL).slice(0, 1 + Math.floor(Math.random() * 2)), pick(CLOSE)];
    }
    return parts.filter(Boolean).join(" ") || pick(GENERAL);
  }

  window.generateLocalReview = function (ids) {
    let text = compose(ids);
    for (let i = 0; i < 60 && seen.has(text); i++) text = compose(ids);
    seen.add(text);
    return text;
  };
})();
