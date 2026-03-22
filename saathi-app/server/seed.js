// server/seed.js – Default Saathi Feb 2026 content
const DEFAULT_WEEKS = [
  {
    id: 'w1', label: 'Week 5', range_text: 'Feb 3–7, 2026', color: '#4285f4', sort_order: 1,
    posts: [
      { id: 'p01', date_label: 'Monday, February 3',    day: 'Mon', time_label: '9:30 AM IST',  topic: 'Can AI Really Help Lonely Elderly? A Geriatric Psychiatrist Weighs In',     type_label: 'Expert Collaboration', type_color: '#4285f4', type_bg: 'rgba(66,133,244,.12)', key_msg: 'Third-party clinical validation — credibility through expert voice.', cta: 'Healthcare professionals: Share your perspective in comments', hashtags: '#ExpertOpinion #Gerontology #MentalHealth #ClinicalPerspective', visual: 'Split photo: expert + elderly using app. Quote card overlay.', special: null, sort_order: 1 },
      { id: 'p02', date_label: 'Wednesday, February 5', day: 'Wed', time_label: '10:00 AM IST', topic: '5 Ways Saathi Supports Elderly Mental Wellness Daily',                         type_label: 'Product Carousel',      type_color: '#0f9d58', type_bg: 'rgba(15,157,88,.12)',  key_msg: 'Show practical use cases with real screenshots and examples.',          cta: 'Which feature would help your parents most? Comment below', hashtags: '#ProductFeatures #ElderCare #MentalWellness #Saathi', visual: '5-slide carousel with screenshots. Clean white background.', special: null, sort_order: 2 },
      { id: 'p03', date_label: 'Friday, February 7',    day: 'Fri', time_label: '2:00 PM IST',  topic: 'Our January 2026 Impact Report — Numbers That Matter',                       type_label: 'Impact Report',          type_color: '#d93025', type_bg: 'rgba(217,48,37,.12)', key_msg: 'Monthly growth, user satisfaction, total engagement hours.',            cta: 'Want detailed reports? DM for CSR deck', hashtags: '#ImpactReport #SocialImpact #Metrics #Transparency', visual: 'Professional infographic. Key metrics in bold numbers.', special: null, sort_order: 3 },
    ]
  },
  {
    id: 'w2', label: 'Week 6', range_text: 'Feb 10–14, 2026', color: '#ea4335', sort_order: 2,
    posts: [
      { id: 'p04', date_label: 'Monday, February 10',   day: 'Mon', time_label: '9:00 AM IST',  topic: "From Silence to Smiles: Mrs. Lakshmi's 30-Day Transformation",               type_label: 'User Story',             type_color: '#d93025', type_bg: 'rgba(217,48,37,.12)', key_msg: 'Deep-dive emotional storytelling — one powerful user transformation.', cta: 'Every elderly person deserves this. CSR partners needed.', hashtags: '#UserStory #Transformation #ElderCare #MentalHealth', visual: 'Illustrated story format or 60-sec video.', special: null, sort_order: 1 },
      { id: 'p05', date_label: 'Wednesday, February 12',day: 'Wed', time_label: '11:00 AM IST', topic: 'Why Technology Is FAILING Elderly People (And How To Fix It)',                type_label: 'Thought Leadership',     type_color: '#f29900', type_bg: 'rgba(242,153,0,.12)', key_msg: 'Provocative take on age-inclusive design. Position Saathi as solution.',  cta: "Agree? Disagree? Let's discuss in comments", hashtags: '#ThoughtLeadership #TechForGood #DigitalInclusion', visual: 'Bold statement typography. Dark background, white text.', special: null, sort_order: 2 },
      { id: 'p06', date_label: 'Friday, February 14',   day: 'Fri', time_label: '8:00 AM IST',  topic: "Love Doesn't Retire At 60: Celebrating Elderly Love Stories",                 type_label: "Valentine's Day Special",type_color: '#c5221f', type_bg: 'rgba(197,34,31,.08)', key_msg: "Connect brand to Valentine's Day — elderly deserve love.",             cta: 'Share a photo of your grandparents in comments', hashtags: "#ValentinesDay #ElderlyLove #FamilyLove #ElderCare", visual: 'Heartwarming elderly couple images. Soft pink palette.', special: "Valentine's Day", sort_order: 3 },
    ]
  },
  {
    id: 'w3', label: 'Week 7', range_text: 'Feb 17–21, 2026', color: '#34a853', sort_order: 3,
    posts: [
      { id: 'p07', date_label: 'Monday, February 17',   day: 'Mon', time_label: '9:30 AM IST',  topic: '5 Myths About Elderly Mental Health DEBUNKED',                               type_label: 'Myth-Busting Carousel',  type_color: '#34a853', type_bg: 'rgba(52,168,83,.12)',  key_msg: 'Challenge misconceptions. Establish Saathi as expert authority.',      cta: 'What other myths have you heard? Share below', hashtags: '#MythBusting #MentalHealthAwareness #ElderCare', visual: 'Myth vs Reality card format. 5 slides.', special: null, sort_order: 1 },
      { id: 'p08', date_label: 'Wednesday, February 19',day: 'Wed', time_label: '10:00 AM IST', topic: 'How [Company] Could Create Measurable Impact With ₹25L CSR Funding',          type_label: 'CSR Case Study',         type_color: '#4285f4', type_bg: 'rgba(66,133,244,.12)', key_msg: 'Quantified ROI and social impact metrics for CSR investment.',          cta: 'Want a custom proposal? DM us — ready in 48 hrs', hashtags: '#CSR #ROI #ImpactInvesting #SocialImpact #ESG', visual: 'Professional case study layout. Numbers prominent.', special: 'Tag Healthcare/Pharma companies', sort_order: 2 },
      { id: 'p09', date_label: 'Friday, February 21',   day: 'Fri', time_label: '11:00 AM IST', topic: 'Why Saathi Speaks 8 Languages: The Localization Story',                       type_label: 'Behind-the-Scenes Tech', type_color: '#7627bb', type_bg: 'rgba(118,39,187,.1)', key_msg: 'Show complexity and care in building an inclusive product.',            cta: 'Which language should we add next? Vote below', hashtags: '#Localization #IndianLanguages #Inclusion #DeepTech', visual: 'Map of India with languages highlighted. Screenshots.', special: null, sort_order: 3 },
    ]
  },
  {
    id: 'w4', label: 'Week 8', range_text: 'Feb 24–28, 2026', color: '#fbbc04', sort_order: 4,
    posts: [
      { id: 'p10', date_label: 'Monday, February 24',   day: 'Mon', time_label: '9:00 AM IST',  topic: "Why India's Aging Population Is An Opportunity, Not A Crisis",                type_label: 'Industry Insight',       type_color: '#34a853', type_bg: 'rgba(52,168,83,.12)',  key_msg: 'Position Saathi as thought leader. Link to external research.',         cta: "What's your take on India's silver economy?", hashtags: '#AgingPopulation #Demographics #SilverEconomy #India', visual: 'Article screenshot with Saathi commentary overlay.', special: null, sort_order: 1 },
      { id: 'p11', date_label: 'Wednesday, February 26',day: 'Wed', time_label: '10:30 AM IST', topic: "Meet Priya: The Psychologist Behind Saathi's Empathy Engine",                  type_label: 'Team Spotlight',         type_color: '#f29900', type_bg: 'rgba(242,153,0,.12)', key_msg: 'Humanize team. Show psychology + AI expertise.',                        cta: "We're hiring! Check link in bio", hashtags: '#TeamSpotlight #Psychology #DeepTech #Careers', visual: 'Professional + candid team photos. Quote card overlay.', special: null, sort_order: 2 },
      { id: 'p12', date_label: 'Friday, February 28',   day: 'Fri', time_label: '2:00 PM IST',  topic: 'February 2026: 28 Days, By The Numbers',                                      type_label: 'Month Recap',            type_color: '#d93025', type_bg: 'rgba(217,48,37,.12)', key_msg: 'Full month momentum, growth, user testimonials.',                      cta: 'March goal: 20% CSR growth. Help us get there!', hashtags: '#MonthlyRecap #ImpactReport #Growth #Saathi', visual: 'Monthly dashboard graphic. Key metrics bold.', special: null, sort_order: 3 },
    ]
  }
];

function seedUserData(db, userId) {
  const weekStmt = db.prepare(`
    INSERT OR IGNORE INTO weeks (id, user_id, label, range_text, color, sort_order)
    VALUES (@id, @user_id, @label, @range_text, @color, @sort_order)
  `);
  const postStmt = db.prepare(`
    INSERT OR IGNORE INTO posts
      (id, user_id, week_id, date_label, day, time_label, topic, type_label,
       type_color, type_bg, key_msg, cta, hashtags, visual, special, sort_order)
    VALUES
      (@id, @user_id, @week_id, @date_label, @day, @time_label, @topic, @type_label,
       @type_color, @type_bg, @key_msg, @cta, @hashtags, @visual, @special, @sort_order)
  `);

  const seedAll = db.transaction(() => {
    for (const week of DEFAULT_WEEKS) {
      weekStmt.run({
        id: `${userId}_${week.id}`,
        user_id: userId,
        label: week.label,
        range_text: week.range_text,
        color: week.color,
        sort_order: week.sort_order
      });
      for (const post of week.posts) {
        postStmt.run({
          ...post,
          id: `${userId}_${post.id}`,
          user_id: userId,
          week_id: `${userId}_${week.id}`
        });
      }
    }
  });
  seedAll();
}

module.exports = { seedUserData };
