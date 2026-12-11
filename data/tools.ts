/** The free tools. Order is the order of a trading day. */
export interface Tool {
  slug: string; name: string; when: 'before' | 'click' | 'after' | 'business'
  short: string; title: string; lead: string
  seo: { title: string; description: string }
  read: string[]
  faqs: { q: string; a: string }[]
}

export const toolCopy = {
  seo: { title: 'Free option trading tools and calculators | Yuktrix', description: 'Free tools for intraday option buyers and sellers: lot size, break-even, charges, payoff, seller risk and a trading coach. Sign in once, no tips.' },
  title: 'Discipline is easier with numbers',
  lead: 'Free tools for intraday option buyers and sellers. Set your limit before the bell, know what a trade can cost before you click, and find out after the close which habits are eating your money.',
  start: 'Find my costliest habit',
  groups: { before: 'Before the market opens', click: 'Before you click', after: 'After the close', business: 'If you run a business' },
  honest: 'What these tools won’t do',
  honestBody: 'They won’t tell you what to buy, and they can’t promise a profit. Nobody can. They show you the cost, the risk and your own track record, which is the part you control.',
  hint: 'These are example numbers. Type in what your broker’s screen shows.',
  note: 'A calculator, not advice. It works on what you type and doesn’t use live prices.',
  badPremium: 'That premium doesn’t fit that strike and expiry. Check the numbers on the left.',
  offer: 'Want this on live prices, inside your own setup?', offerBody: 'We build trading tools around your rules. Leave your number for a free call.', offerButton: 'Yes, message me',
  signIn: {
    title: 'Sign in to use the free tools', body: 'Once for all eight. It’s free, and there’s no password to forget.',
    name: 'Your name', phone: 'WhatsApp number', mail: 'Email', either: 'Give us one of these, or both.',
    button: 'Open the tools', sending: 'Opening…', out: 'Sign out', hello: 'Signed in as {name}', note: 'Free. Sign in once with your name, and your WhatsApp number or email.',
    consent: 'We’ll keep these to follow up about the tools and our services. Ask us to stop any time. Read our {link}.', privacy: 'privacy policy',
    errors: { name: 'Please add your name.', phone: 'Please enter a 10-digit mobile number.', mail: 'That email looks incomplete.', either: 'Add a WhatsApp number or an email.' },
  },
  read: 'How to read it', faqs: 'Good questions', more: 'More free tools', back: 'All free tools', open: 'Open',
}

export const tools: Tool[] = [
  {
    slug: 'option-lot-size-calculator', name: 'Lot size calculator', when: 'before',
    short: 'How many lots your account can survive.',
    title: 'How many lots can you afford to be wrong on?',
    lead: 'Most accounts don’t die of bad ideas. They die of good ideas in the wrong size. Set your limits here, then trade inside them.',
    seo: { title: 'Option lot size calculator for Nifty, Bank Nifty and Sensex | Yuktrix', description: 'Work out how many Nifty, Bank Nifty or Sensex lots fit your capital, stop-loss and daily loss limit. Free, with charges included.' },
    read: ['Pick the share of your money you’re willing to lose on one trade. Many careful traders stay at or below 1%.', 'Enter where you’ll get out if you’re wrong, not where you hope to get out.', 'If the answer is zero lots, the trade doesn’t fit your account. That answer just saved you money.'],
    faqs: [
      { q: 'Why does it say zero lots?', a: 'Because even one lot would lose more than the limit you set. You can wait for a trade with a closer stop, choose a smaller contract, or skip it.' },
      { q: 'Does it include brokerage and taxes?', a: 'Yes. The loss shown includes brokerage, STT, exchange charges, GST and stamp duty.' },
      { q: 'Will I always get out at my stop?', a: 'No. In a fast market your stop can fill at a worse price, so treat the number as the polite version of the loss.' },
    ],
  },
  {
    slug: 'strategy-stress-test', name: 'Strategy stress test', when: 'before',
    short: 'Your next 200 trades, a thousand different ways.',
    title: 'Break your strategy here. The market charges more.',
    lead: 'Enter how often you win, how big your wins are and how much you risk. We’ll show you the bad luck you should be ready for.',
    seo: { title: 'Trading strategy stress test and risk of ruin calculator | Yuktrix', description: 'Run your win rate, reward and risk through a thousand simulations to see the chance of a 30% fall and the losing streak to prepare for.' },
    read: ['Use your real win rate, from your journal, not from memory. Memory is an optimist.', 'Watch the orange. That’s how many runs lost 30% at some point, even with rules that work.', 'Halve the risk on each trade and look again. It’s usually the cheapest improvement there is.'],
    faqs: [
      { q: 'Can a winning strategy still fall 30%?', a: 'Yes, often. A good edge with too much size can still hit a long losing streak. That’s what this test shows.' },
      { q: 'Is this a forecast?', a: 'No. It’s a simulation of the numbers you enter. If the numbers are wrong, so is the answer.' },
    ],
  },
  {
    slug: 'option-buyer-calculator', name: 'Option buyer check', when: 'click',
    short: 'How far the index must move before you make a rupee.',
    title: 'You bought time. How fast is it melting?',
    lead: 'See how many points the index has to move, and how soon, just to pay for time decay and charges.',
    seo: { title: 'Option buying calculator: break-even points and time decay | Yuktrix', description: 'For intraday option buyers: see how many points Nifty, Bank Nifty or Sensex must move to beat time decay and charges, minute by minute.' },
    read: ['Set how long you plan to hold. The points you need grow every minute you wait.', 'Compare them with a usual move. If you need more than that, you’re betting on an unusual day.', 'In the table, look at “Nowhere”. That’s the price of being early.'],
    faqs: [
      { q: 'What is time decay?', a: 'An option loses some value every minute, because there’s less time left for something to happen. On expiry day it melts fastest.' },
      { q: 'Where does the usual move come from?', a: 'From the premium you typed. The price of an option tells you how much movement the market expects. We turn that into points.' },
      { q: 'Why might my broker’s number differ?', a: 'This uses a standard model and keeps volatility steady. After big news, volatility often drops and premiums fall faster than shown.' },
    ],
  },
  {
    slug: 'option-seller-calculator', name: 'Option seller check', when: 'click',
    short: 'What one sudden move would do to your premium.',
    title: 'Selling feels easy, until the one day it isn’t',
    lead: 'Small wins most days, one big loss some day. See how big, before it finds you, and what a safety net would change.',
    seo: { title: 'Option selling risk calculator: strike touch chance and gap loss | Yuktrix', description: 'For intraday option sellers: see the chance of your strike being touched, what a sudden 1% move costs and how a hedge limits the loss.' },
    read: ['The first number is how often the index would touch your strike, if it moves as much as the premium suggests.', 'Compare the most you can make with what a 1% jump costs. That gap is the job you’re being paid for.', 'Switch on the safety net and watch the long bars shrink. It costs a little premium and buys a floor.'],
    faqs: [
      { q: 'Is a high chance of winning a good trade?', a: 'Not by itself. If you win ₹1,000 nineteen times and lose ₹25,000 once, you’ve lost money. Both numbers matter.' },
      { q: 'Won’t my stop-loss protect me?', a: 'Usually, but not always. When the index jumps past your stop, you get the next price available, which can be far worse.' },
      { q: 'How is the chance worked out?', a: 'With a standard options model, using the premium you typed. Real markets jump more often than the model expects.' },
    ],
  },
  {
    slug: 'option-payoff-calculator', name: 'Payoff chart', when: 'click',
    short: 'Draw any spread, straddle or condor before you pay for it.',
    title: 'Draw the trade before you place it',
    lead: 'Pick a strategy or build your own. See the most you can make, the most you can lose, and where it breaks even.',
    seo: { title: 'Option payoff calculator for spreads, straddles and condors | Yuktrix', description: 'Draw the payoff of any option strategy: iron condor, straddle, strangle, spread or your own. See maximum profit, loss and break-even.' },
    read: ['The white line is your result at expiry. The dashed line is a rough guess of what it’s worth right now.', 'Find where the white line crosses zero. Those are your break-even prices.', 'If it says “No limit” under the loss, take it literally.'],
    faqs: [
      { q: 'Why is the dashed line different?', a: 'Before expiry, options still hold some time value. As expiry comes closer, the dashed line settles onto the white one.' },
      { q: 'Does it show the margin I need?', a: 'No. Margin changes daily and your broker decides it, so check their calculator before you trade.' },
    ],
  },
  {
    slug: 'option-charges-calculator', name: 'Charges calculator', when: 'click',
    short: 'What every trade costs you, even the good ones.',
    title: 'The market takes its fee first',
    lead: 'Brokerage, STT, exchange charges, GST and stamp duty. Add them up before they add up.',
    seo: { title: 'Option charges calculator: brokerage, STT and GST | Yuktrix', description: 'Work out brokerage, STT, exchange charges, GST and stamp duty on Nifty, Bank Nifty and Sensex options, per trade and per month.' },
    read: ['Look at the points. That’s how far the premium must move before you’ve made anything at all.', 'Move the “Trades a day” slider to your real number, then look at the month.', 'Fewer trades is the one discount every broker offers.'],
    faqs: [
      { q: 'Which rates does it use?', a: 'STT at 0.15% of the sell premium, NSE at 0.03553% or BSE at 0.0325%, GST at 18%, stamp duty at 0.003% on the buy side, and the brokerage you type. Checked on 11 December 2026.' },
      { q: 'What if I hold till expiry?', a: 'Then the tax is different: 0.15% of what the option is worth when it’s exercised. This tool is for trades you close yourself.' },
    ],
  },
  {
    slug: 'trading-journal', name: 'Trading coach and journal', when: 'after',
    short: 'Finds the habit that costs you most, and helps you fix it.',
    title: 'The trader to beat is yesterday’s you',
    lead: 'Log your trades and say what you think went wrong. The report shows what your numbers say, what it cost, and the one thing to fix next.',
    seo: { title: 'Free trading journal that finds your mistakes | Yuktrix', description: 'A free trading journal for intraday option traders. See which habits cost you money, set a daily loss limit, and fix one mistake at a time.' },
    read: ['Set your limits when you’re calm. They’re for the version of you that isn’t.', 'Log every trade, above all the embarrassing ones. Those are where the money is.', 'Pick one habit and work on it for ten trades. Fixing five things at once fixes nothing.'],
    faqs: [
      { q: 'Who can see my trades?', a: 'Only you. When you sign in we get your name and contact details, but your trades stay in this browser on this device. Clearing your browser data deletes them, so download a copy now and then.' },
      { q: 'Will my trades follow me to another phone?', a: 'Not yet. They stay on the device where you typed them.' },
      { q: 'How does it find my mistakes?', a: 'It adds up the trades you tagged, and spots patterns you may not have noticed: trading right after a loss, trading bigger than usual, losing more than you planned, or carrying on past your own limit.' },
      { q: 'Can it stop me from trading?', a: 'No, it can only tell you to. If you want rules that lock your terminal, that’s something we can build.' },
      { q: 'Does the profit include charges?', a: 'Yes. Each trade shows what you kept after brokerage and taxes, at ₹20 an order and NSE rates.' },
    ],
  },
  {
    slug: 'manual-work-calculator', name: 'Lost hours calculator', when: 'business',
    short: 'What copy-paste costs your business in a year.',
    title: 'Copy-paste isn’t free. See your bill.',
    lead: 'Add up the hours your team spends on work a computer could do, and what they cost you in a year.',
    seo: { title: 'Manual work cost calculator for small business | Yuktrix', description: 'Work out how many hours and rupees your business loses each year to repeat work, and what automating half of it would be worth.' },
    read: ['Count only repeat work: typing, copying, checking, chasing.', 'Use the full cost of an hour, not just the salary.', 'The last number assumes you automate half. We’d rather be pleasantly wrong.'],
    faqs: [{ q: 'What counts as repeat work?', a: 'Anything done the same way every time: typing bills into Tally, updating stock sheets, sending payment reminders, making the same report each Monday.' }],
  },
]
export const findTool = (slug: string) => tools.find((t) => t.slug === slug)
