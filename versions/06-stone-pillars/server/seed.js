// What the site shows until an event is first saved from the admin page.
const event = (slug, title, rest) => ({ id: slug, slug, title, category: '', tagline: '', summary: '', description: '', team: '', date: '29 January 2027', venue: 'Newton School of Technology, Pune', deadline: '', contact: '',
  image: '', imageAlt: '', imageW: 1200, imageH: 1200, schedule: [], prizes: [], rules: [], needsRegistration: false, registerUrl: '', featured: false, published: true, updatedAt: '', ...rest })
const finale = { title: 'Grand finale', when: 'Round 3, on campus', text: 'The top six teams pitch live at Newton School of Technology, Pune.' }

export default [
  event('ventureforge', 'VentureForge', {
    category: 'Entrepreneurship', tagline: 'From problem to venture.', team: 'Teams of 2 to 4', date: 'Grand finale on 29 January 2027', venue: 'Online, then Newton School of Technology, Pune',
    summary: 'Find a real problem and build a startup idea that can work and grow, from zero to pitch-ready.',
    description: 'Find a real problem and build a startup idea that can work and grow. You begin with an idea on a page and finish in front of founders and investors.',
    image: '/img/venture-forge.webp', imageAlt: 'Block-style illustration of a student pitching a startup to three judges in an open-air stone hall', featured: true, needsRegistration: true,
    prizes: [{ title: 'in prizes', amount: '₹1,00,000', text: '' }],
    schedule: [{ title: 'Idea submission', when: 'Round 1, online', text: '' }, { title: 'Venture presentation', when: 'Round 2, online', text: '' }, finale],
    rules: ['Teams of 2 to 4. Members can come from different colleges and courses.', 'Bring an original problem statement, proof that the market wants it, and a revenue or impact model.', 'The top six teams pitch live before founders and investors.'],
  }),
  event('brandstorm', 'BrandStorm', {
    category: 'Marketing', tagline: 'Build the brand. Win the market.', team: 'Teams of 2 to 4', date: 'Grand finale on 29 January 2027', venue: 'Online, then Newton School of Technology, Pune',
    summary: 'Create the positioning, launch campaign and story that make a breakthrough product impossible to forget.',
    description: 'Create the positioning, launch campaign and story that make a breakthrough product impossible to forget. For people who notice the ad before the product.',
    image: '/img/brand-storm.webp', imageAlt: 'Block-style illustration of a student team planning a product launch around a screen', featured: true, needsRegistration: true,
    prizes: [{ title: 'in prizes', amount: '₹40,000', text: '' }],
    schedule: [{ title: 'Campaign concept', when: 'Round 1, online', text: '' }, { title: 'Go-to-market and creative pitch', when: 'Round 2, online', text: '' }, finale],
    rules: ['Teams of 2 to 4. Members can come from different colleges and courses.', 'You are judged on market insight, distribution strategy and creative execution.'],
  }),
  event('investors-arena', 'Investors Arena', {
    category: 'Live pitches', tagline: 'Pitch your startup to investors.', summary: 'Pitch your startup to investors, get their feedback and explore what could come next.',
    description: 'Selected early-stage ventures give a short live pitch, then answer questions and get feedback. Investors look at the market, the business model, traction, the team and how far it can scale.',
    rules: ['Taking part does not guarantee investment.'],
  }),
  event('startup-dealroom', 'Startup Dealroom', {
    category: 'One-to-one meetings', tagline: 'Meetings that move you forward.', summary: 'Sit down one to one with investors, mentors and people from industry.',
    description: 'Arranged meetings with investors, mentors and people from industry. You are matched on what you need, whether that is funding, mentorship, technology, marketing or business development.',
  }),
  event('emerging-ventures', 'Emerging Ventures Showcase', {
    category: 'Startup showcase', tagline: 'Meet the people building.', summary: 'Discover new startups, try their products and meet the people building them.',
    description: 'Discover new startups, try their products and meet the people building them.',
  }),
  event('mentor-hours', 'Mentor Hours', {
    category: 'Mentorship', tagline: 'Practical help for your startup.', summary: 'Practical guidance on product, technology, finance, marketing and running a startup.',
    description: 'Get practical guidance on product, technology, finance, marketing and running a startup from people who have done it.',
  }),
  event('boardroom-challenge', 'Boardroom Challenge', {
    category: 'Strategy sprint', tagline: 'About two hours, start to finish.', summary: 'You get a business brief when you walk in. About two hours later you are pitching your answer.',
    description: 'You get a business brief when you walk in. About two hours later you are pitching your answer. No code needed, just clear thinking and nerve.',
  }),
  event('founder-session', 'Celebrity Founder Session', {
    category: 'Keynote', tagline: 'Fireside chat and live Q&A.', summary: 'A founder whose name you know, on what it really took.',
    description: 'A founder whose name you know, on what it really took. Bring a question, because the last part belongs to the audience.',
  }),
  event('dalaal-street', 'Dalaal Street', {
    category: 'Fun zone', tagline: 'Open to everyone.', summary: 'The fun zone. Anyone can walk in and play.',
    description: 'Named after the street where India trades. Drop in between events, bring your friends and see who reads the market best.',
  }),
  event('concert', 'Concert and DJ Night', { category: 'Closing night', summary: 'The grand closing. Leave the pitch deck in your bag.', description: 'The grand closing. Leave the pitch deck in your bag.' }),
]
