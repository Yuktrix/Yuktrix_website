/** Extra interface words: the hero slider, reassurance lines, demo details. */
export const ui = {
  hero: {
    trader: { slider: 'Risk on each trade', readout: '{n} of these 40 simulated accounts lose money. The one on screen falls {fall} along the way.', note: 'Each account makes the same 200 trades every time: 45% winners, with wins 1.3 times the size of losses. Only the risk changes.' },
    business: { slider: 'Hours of repeat work each week', hours: '{n} hours', readout: '{hours} hours a year your team won’t get back', note: 'Over 50 working weeks. Each mark on the clock is one hour a week.' },
  },
  /** Third scene for traders. Same shape as the entries in copy.home.chapters. */
  traderChapter: { title: 'One screen for everything that could go wrong', body: 'Every broker, option and bond in one view, with past crashes replayed on what you hold today. Best read on a quiet Sunday.', services: ['equity-derivatives-analytics', 'risk-portfolio-analytics', 'ipo-bond-analytics'] },
  otherSide: { trader: 'Got a business to run too? See what we’d build for it', business: 'Trade on the side? See what we build for traders' },
  trust: { disclaimer: 'The NISM certification is our founder’s own. It isn’t a SEBI registration.', faqTitle: 'Before you ask', allFaqs: 'Read all the questions' },
  form: {
    needTitle: 'What do you need?', reassure: 'No groups, no tips, no spam calls.', fix: 'Change my number',
    extraTitle: 'Give us a head start (optional)', extraSend: 'Add these details', extraDone: 'Added. That’ll save us both some time.', hi: 'Say hi on WhatsApp', chat: 'WhatsApp',
  },
  demo: {
    reset: 'Start again', checked: 'What it looked up', off: 'Costs left out', lost: 'Lost to costs',
    remind: 'Draft a reminder', reminder: 'Hello {name}, hope business is good. A small reminder that ₹{amount} is overdue. When may we expect it? Thank you.', days: '{n} days late', noDues: 'Nothing overdue here. Enjoy it.',
  },
  projects: { builtOnly: 'Already built', count: '{n} projects', one: '1 project' },
  process: 'Once you book, here’s what happens',
}
