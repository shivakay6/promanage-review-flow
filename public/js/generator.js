/* Built-in review writer: no API key or server needed. */
(function () {
  const BANK = {
    ease: [
      "The dashboard is simple to use and I found my way around quickly.",
      "Everything is laid out clearly, so daily tasks take very little effort.",
      "It is easy to use, even for people on the team who are not very technical.",
      "I like that I can manage things from one screen without any confusion."
    ],
    listings: [
      "Keeping our store listings accurate is much easier now.",
      "Updating details across locations no longer feels like a chore.",
      "Listing management is handled neatly, with everything in one place.",
      "Our business information stays consistent, which really helps customers find us."
    ],
    reviews: [
      "Tracking and replying to reviews from one place saves a lot of time.",
      "Review management has become far more organised for us.",
      "We can respond to customer reviews quickly and not miss any.",
      "Having all our reviews together makes follow-ups simple."
    ],
    seo: [
      "Our stores are showing up better in local searches.",
      "I have noticed an improvement in how easily people find us online.",
      "The focus on local search visibility is very useful for a multi-store business.",
      "It helps each location get noticed by nearby customers."
    ],
    support: [
      "The support team was patient and answered my questions clearly.",
      "Whenever I needed help, the team responded quickly and politely.",
      "Customer support is friendly and actually follows through.",
      "The people I spoke to understood the problem and sorted it out."
    ],
    onboarding: [
      "Onboarding was smooth and well explained.",
      "Getting started was straightforward, with clear guidance at each step.",
      "The team walked us through the setup without rushing.",
      "We were up and running without any hassle."
    ],
    value: [
      "The pricing feels fair for what you get.",
      "It offers good value for the money.",
      "For the features included, the cost is very reasonable.",
      "I feel the plan is worth what we pay."
    ]
  };

  const OPEN = [
    "Really happy with my experience with ProManage.",
    "Had a good experience with the ProManage team.",
    "ProManage has been a pleasant experience so far.",
    "Glad we went with ProManage.",
    "My experience with ProManage has been positive.",
    "Went in not sure what to expect and came away happy.",
    "Good experience overall.",
    ""
  ];
  const GENERAL = [
    "Everything felt easy and well managed.",
    "The whole process was smooth from start to finish.",
    "The team is professional and helpful.",
    "Things were handled properly without repeated follow-ups.",
    "It does what I needed it to do.",
    "Communication was clear and there was no drama at all."
  ];
  const CLOSE = [
    "Would definitely recommend them.",
    "Happy with it.",
    "Worth a try if you manage business locations.",
    "Looking forward to continuing with them.",
    "I would suggest them to others.",
    "Keep up the good work.",
    "A solid choice.",
    ""
  ];

  const SHORT = [
    "Good experience with ProManage, would recommend.",
    "Happy with ProManage. The team is helpful.",
    "Yes, I would suggest ProManage. Smooth experience.",
    "Glad we went with ProManage.",
    "ProManage does the job well. Happy with it.",
    "Nice experience overall, the team was helpful."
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
