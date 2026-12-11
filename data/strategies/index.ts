import list from './list.json'
import type { Card, Lesson } from '~/lib/strategy/types'

/** The strategy library. Each full lesson is its own file in ./lessons, and loads only when it's opened. */
export const cards = list as unknown as Card[]
const files = import.meta.glob<{ default: unknown }>('./lessons/*.json')
export const loadLesson = async (slug: string) => {
  const file = files[`./lessons/${slug}.json`]
  return file ? ((await file()).default as Lesson) : undefined
}

export const groups = [
  { id: 'smc', name: 'Smart Money Concepts', line: 'The idea: big players leave footprints, and you can follow them.' },
  { id: 'ict', name: 'ICT', line: 'Short for Inner Circle Trader. The idea: the market sets a trap first, then moves.' },
  { id: 'classic', name: 'The classics', line: 'Older than the courses that sell them. Simple rules on a simple chart.' },
  { id: 'options', name: 'Only for options', line: 'Ideas that use the option’s own price, instead of the index.' },
]

export const strategyCopy = {
  seo: { title: 'Free option buying strategies: ICT, SMC, ORB and more | Yuktrix', description: 'Sixteen intraday option buying strategies people pay for, explained simply in 3D. Free lessons on ICT, SMC, VWAP and more for Nifty, Bank Nifty and Sensex.' },
  title: 'The strategies people pay for. Free.',
  lead: 'Sixteen intraday option buying strategies, explained with moving candles and plain words. No fees, no tips, no secret group.',
  another: 'Show me another', openLesson: 'open the lesson', done: 'Done',
  truth: {
    title: 'Everyone has a strategy. 88 in 100 still lost money.',
    chart: 'A hundred beads, one for every hundred traders. Eighty-eight are orange: they lost money.',
    source: 'That’s the regulator’s own count of people trading futures and options, in the year to March 2026.', link: 'Read SEBI’s study', url: 'https://www.sebi.gov.in/sebi_data/attachdocs/aug-2026/1787233506209.pdf',
    body: 'A strategy tells you what to do. It can’t stop you moving your stop at 10:42 am because you have a good feeling. Software doesn’t get feelings. That’s the part we build.',
    button: 'Automate my rules',
  },
  drawings: 'In many of these drawings the trade works. Drawings do that. They show you the idea, not the odds.',
  indicesTitle: 'Six indices, six tempers', indicesLead: 'The same strategy behaves differently on each one. Lot sizes and expiry days change, so check them with your broker.',
  all: 'All strategies', alsoCalled: 'Also sold as',
  open: 'Step 1 is open. The rest opens with a free sign-in.',
  back: 'Back', next: 'Next', toPlan: 'See the trade plan', step: 'Step {n} of {m}',
  signIn: { title: 'Open the full lesson', body: 'Free. No password, no payment, and all sixteen lessons open at once.', button: 'Open the lesson', back: 'Back to step 1' },
  lockedTitle: 'What opens when you sign in',
  locked: ['Every step in 3D, at your own speed', 'The full trade plan: when, where in, where out', 'How it loses money, and when to leave it alone', 'A one-question test, and a two-minute game most traders fail'],
  planTitle: 'The trade plan', planNote: 'A teaching example with invented prices. Test it on paper before you trust it with money.',
  plan: { window: 'When', chart: 'Chart', setup: 'Wait for', entry: 'Get in', buy: 'Buy', stop: 'Stop', target: 'Target', timeExit: 'Out by', skip: 'Skip it when' },
  losesTitle: 'How it loses money', truthTitle: 'Does it really work?', quizTitle: 'Quick check',
  right: 'Right.', wrong: 'Not quite.',
  hardTitle: 'Now the hard part',
  hard: {
    intro: 'You know the rule. Let’s see if you can follow it. The trade and the prices are invented.',
    ask: 'Your stop is hit. Getting out now costs ₹1,300.', out: 'Get out', wait: 'One more candle',
    bounceWaited: 'It came back! That’s the most expensive lesson in trading: next time, you’ll wait again.',
    bounceLeft: 'It bounced without you. You did the right thing, and it feels terrible. Will you do it again tomorrow?',
    tomorrow: 'Go to tomorrow', askAgain: 'Next day. Same setup, same stop. Out now costs ₹1,300.',
    endWaited: 'One more candle, on the wrong day. You lost ₹4,550 instead of ₹1,300.',
    endLeft: 'You lost ₹1,300. The people who waited lost ₹4,550. Now do that every day, for a year.',
    again: 'Play again',
  },
  followTitle: 'You learned it in ten minutes. Following it takes every morning.', emotionTitle: 'Where people break it',
  computer: 'A computer can follow', you: 'You still decide',
  offer: 'Want your rules followed for you?', offerBody: 'We turn your strategy into software, and test it first. If it isn’t worth automating, we’ll tell you.', offerButton: 'Yes, message me',
  nextLesson: 'Next lesson',
}
