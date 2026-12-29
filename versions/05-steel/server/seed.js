// What the site shows until an event is first saved from the admin page.
const event = (slug, title, rest) => ({ id: slug, slug, title, category: '', tagline: '', summary: '', description: '', team: '', date: '', venue: '', deadline: '', contact: '',
  image: '', imageAlt: '', imageW: 900, imageH: 900, schedule: [], prizes: [], rules: [], needsRegistration: false, registerUrl: '', featured: false, published: true, updatedAt: '', ...rest })

export default [
  event('ventureforge', 'VentureForge', {
    category: 'Startup challenge', tagline: 'From problem to venture', team: 'Teams of 2 to 4', venue: 'Online, then Newton School of Technology, Pune',
    summary: 'Take a real problem to a venture, over three rounds. The top six teams pitch on campus.',
    description: 'A startup challenge that takes you from a problem to a venture. You start with an idea on one page and finish in front of a jury.',
    image: '/img/lotus.webp', imageAlt: 'A lotus with dark metal and gold petals', featured: true, needsRegistration: true,
    schedule: [
      { title: 'Idea submission', when: 'Round 1, online', text: 'Fill in an idea canvas: the problem, who has it, your solution, the market and how it makes money.' },
      { title: 'Venture presentation', when: 'Round 2, online', text: 'Send a pitch deck and a recorded presentation of up to three minutes, with your traction or your plan to get it.' },
      { title: 'Grand finale', when: 'Round 3, on campus', text: 'The top six teams pitch to the jury and take live questions. One leaves as champion.' },
    ],
  }),
  event('brandstorm', 'BrandStorm', {
    category: 'Marketing challenge', tagline: 'Build the brand, win the market', team: 'Teams of 2 to 4', venue: 'Online, then Newton School of Technology, Pune',
    summary: 'Build a campaign, shoot the ad, defend the budget. The top five teams face the jury.',
    description: 'Build the brand, win the market. For people who notice the ad before the product.',
    image: '/img/lamp.webp', imageAlt: 'A brass oil lamp with seven flames', featured: true, needsRegistration: true,
    schedule: [
      { title: 'Marketing aptitude', when: 'Round 1, online', text: 'Questions on branding, how people buy, advertising and digital marketing.' },
      { title: 'Campaign submission', when: 'Round 2, online', text: 'A campaign deck, a 60-second ad or promo video, and a plan for channels and budget.' },
      { title: 'Grand finale', when: 'Round 3, on campus', text: 'The top five teams present to the jury and defend their strategy and the return on it.' },
    ],
  }),
  event('dalaal-street', 'Dalaal Street', {
    category: 'Fun zone', tagline: 'Open to everyone', summary: 'The fun zone. Anyone can walk in and play.',
    description: 'Named after the street where India trades. Drop in between events, bring your friends and see who reads the market best.',
    image: '/img/coins.webp', imageAlt: 'Gold coins stamped with lotus and wheel marks', featured: true,
  }),
  event('startup-dealroom', 'Startup Dealroom', {
    category: 'One-to-one meetings', tagline: 'Meetings of 15 to 20 minutes', summary: 'Sit down one to one with investors, mentors and people from industry.',
    description: 'Arranged meetings with investors, mentors and people from industry. You are matched on what you need, whether that is funding, mentorship, technology, marketing or business development.',
    image: '/img/rings.webp', imageAlt: 'Three linked rings of gold, stone and dark metal', featured: true,
  }),
  event('boardroom-challenge', 'Boardroom Challenge', {
    category: 'Strategy sprint', tagline: 'About two hours, start to finish', summary: 'You get a business brief when you walk in. About two hours later you are pitching your answer.',
    description: 'You get a business brief when you walk in. About two hours later you are pitching your answer. No code needed, just clear thinking and nerve.',
  }),
  event('investors-arena', 'Investors Arena', {
    category: 'Live pitches', tagline: 'From selected ventures', summary: 'Selected early-stage ventures give a short live pitch, then answer questions and get feedback.',
    description: 'Selected early-stage ventures give a short live pitch, then answer questions and get feedback. Investors look at the market, the business model, traction, the team and how far it can scale.',
    rules: ['Taking part does not guarantee investment.'],
  }),
  event('founder-session', 'Celebrity Founder Session', {
    category: 'Keynote', tagline: 'Fireside chat and live Q&A', summary: 'A founder whose name you know, on what it really took.',
    description: 'A founder whose name you know, on what it really took. Bring a question, because the last part belongs to the audience. We will announce the speaker here.',
  }),
  event('concert', 'Concert and DJ Night', { category: 'Closing night', summary: 'The grand closing. Leave the pitch deck in your bag.', description: 'The grand closing. Leave the pitch deck in your bag.' }),
]
