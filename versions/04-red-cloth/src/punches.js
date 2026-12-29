// Each punch is one even-odd silhouette in a 48 × 48 die, shared by the
// event list, metal height map and the visitor's finished piece.
function circle(x, y, r) {
  return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0Z`
}

export const punches = [
  {
    // The forge's sun, with long rays at the cardinal points.
    slug: 'ventureforge',
    path: circle(24, 24, 11.5) + circle(24, 24, 6.5) + circle(24, 24, 2.8) +
      'M21 10L22 3L24 1L26 3L27 10ZM28.5 10.5L35 5L33.5 13.5ZM34.5 14.5L43 13L37.5 19.5Z' +
      'M38 21L45 22L47 24L45 26L38 27ZM37.5 28.5L43 35L34.5 33.5ZM33.5 34.5L35 43L28.5 37.5Z' +
      'M27 38L26 45L24 47L22 45L21 38ZM19.5 37.5L13 43L14.5 34.5ZM13.5 33.5L5 35L10.5 28.5Z' +
      'M10 27L3 26L1 24L3 22L10 21ZM10.5 19.5L5 13L13.5 14.5ZM14.5 13.5L13 5L19.5 10.5Z',
  },
  {
    // An eye for the audience.
    slug: 'brandstorm',
    path: 'M1 24Q24 -2 47 24Q24 50 1 24ZM8 24Q24 7 40 24Q24 41 8 24Z' +
      circle(24, 24, 5.7) +
      'M21 8L24 1L27 8ZM8 6L16 9L11 12ZM40 6L37 12L32 9Z' +
      'M21 40L24 47L27 40ZM8 42L11 36L16 39ZM40 42L32 39L37 36Z',
  },
  {
    // A market bull.
    slug: 'dalaal-street',
    path: 'M5 3Q3 15 14 15H34Q45 15 43 3Q53 17 36 21L32 33H16L12 21Q-5 17 5 3Z' +
      'M16 20L22 22L20 26ZM32 20L28 26L26 22Z' +
      'M14 41L17 35H31L34 41L30 45H18Z' + circle(20, 40, 1.8) + circle(28, 40, 1.8) +
      'M18 9L24 2L30 9L24 12Z',
  },
  {
    // Two people meeting around a single facet.
    slug: 'startup-dealroom',
    path: 'M19 11A13.5 13.5 0 1 0 19 37L16 32A8.1 8.1 0 1 1 16 16Z' +
      'M29 11A13.5 13.5 0 1 1 29 37L32 32A8.1 8.1 0 1 0 32 16Z' +
      'M24 11L33 24L24 37L15 24ZM24 19L21 24L24 29L27 24Z' +
      circle(24, 5, 3) + circle(24, 43, 3),
  },
  {
    // An eight-spoked wheel for strategy.
    slug: 'boardroom-challenge',
    path: circle(24, 24, 21) + circle(24, 24, 4) +
      'M26 8Q30 8 34 11L28 17L26 16ZM37 14Q40 18 40 22L32 22L31 20Z' +
      'M40 26Q40 30 37 34L31 28L32 26ZM34 37Q30 40 26 40L26 32L28 31Z' +
      'M22 40Q18 40 14 37L20 31L22 32ZM11 34Q8 30 8 26L16 26L17 28Z' +
      'M8 22Q8 18 11 14L17 20L16 22ZM14 11Q18 8 22 8L22 16L20 17Z',
  },
  {
    // Growth tree with a three-step base.
    slug: 'investors-arena',
    path: 'M21 36V30L6 23L2 15L11 17L21 24V15L17 10L24 1L31 10L27 15V24L37 17L46 15L42 23L27 30V36L37 36L41 41H7L11 36Z' +
      'M15 44H33L30 47H18Z' + circle(10, 9, 3.4) + circle(38, 9, 3.4) + circle(8, 31, 3) + circle(40, 31, 3),
  },
  {
    // A flame passed on.
    slug: 'founder-session',
    path: 'M25 1Q25 11 35 16Q36 13 35 10Q48 24 32 32H26Q32 25 24 17Q16 25 22 32H16Q0 24 13 10Q12 15 13 17Q20 13 25 1Z' +
      'M3 32Q24 40 45 32L39 40H9ZM16 43H32L35 47H13Z',
  },
  {
    // A beat and two pairs of sound waves.
    slug: 'concert',
    path: 'M24 8L30 24L24 40L18 24Z' +
      'M18 12Q11 24 18 36L14 39Q4 24 14 9ZM30 12Q37 24 30 36L34 39Q44 24 34 9Z' +
      'M11 6Q2 24 11 42L7 45Q-4 24 7 3ZM37 6Q46 24 37 42L41 45Q52 24 41 3Z',
  },
  {
    // A cut rosette for newly added events.
    slug: '',
    path: 'M24 1L31 17L47 24L31 31L24 47L17 31L1 24L17 17ZM24 16L16 24L24 32L32 24Z' +
      circle(10, 10, 3.5) + circle(38, 10, 3.5) + circle(10, 38, 3.5) + circle(38, 38, 3.5),
  },
]
