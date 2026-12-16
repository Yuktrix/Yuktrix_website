import type { ShapeName } from '~/lib/voxels/shapes'

export interface Service {
  slug: string
  name: string
  group: 'trading' | 'software'
  shape: ShapeName
  /** One line for menus and lists */
  short: string
  headline: string
  lead: string
  gets: string[]
  first: string
  faqs: { q: string; a: string }[]
  projects: string[]
  seo: { title: string; description: string }
}

const price = { q: 'What does it cost?', a: 'You get a fixed price in writing after the free call, before any work starts. If the job turns out smaller than you feared, so will the price.' }
const tips = { q: 'Do you give trading tips?', a: 'No. We build and test software around your own rules. We don’t recommend trades and we don’t promise returns.' }
const own = { q: 'Who owns the code?', a: 'You do. It can run on your own servers, and we hand over everything needed to keep it running without us.' }

export const services: Service[] = [
  {
    slug: 'quant-research', name: 'Quant research', group: 'trading', shape: 'hill',
    short: 'Tell a real pattern from a lucky one',
    headline: 'Spotted a pattern? Let’s see if it’s really there.',
    lead: 'People see faces in clouds and patterns in charts. We write yours as an exact rule, test it on years of data, and tell you whether it holds.',
    gets: ['Your idea, written as exact rules', 'Tests across rising, falling and sideways markets', 'A plain-English report, bad results left in', 'A clear finding: holds, fails or unproven'],
    first: 'We ask you to explain the idea as you would to a colleague. The useful questions start at about the second “it depends”.',
    faqs: [{ q: 'What if the idea doesn’t work?', a: 'Then you’ve found out cheaply. You keep the report and the code, and you’ve crossed one idea off the list.' }, tips, price],
    projects: ['honest-backtester', 'losing-trade-filter', 'market-mood-dashboard'],
    seo: { title: 'Quant research services in India', description: 'Turn a trading idea into exact rules and test it on years of Indian market data. You get a clear answer, with the bad results left in.' },
  },
  {
    slug: 'prediction-models', name: 'Prediction models', group: 'trading', shape: 'fan',
    short: 'Estimate what’s likely, and how sure to be',
    headline: 'A forecast that admits how sure it is',
    lead: 'Nobody can tell you what the market will do tomorrow. Our models estimate what’s likely, show how confident they are, and get judged only on days they’ve never seen.',
    gets: ['Inputs from price, volume and options data', 'Walk-forward tests, so it can’t peek ahead', 'A confidence level with every estimate', 'An alert when the model goes stale'],
    first: 'We pick one question worth predicting and a simple guess to beat. If the model can’t beat the guess, we stop there.',
    faqs: [{ q: 'Can a model predict the market?', a: 'Not with certainty, and be careful with anyone who says otherwise. A model can estimate what’s likely and show you how often it has been wrong. It can also stop working, so we watch for that.' }, tips, price],
    projects: ['rough-weather-model', 'market-mood-dashboard', 'losing-trade-filter'],
    seo: { title: 'Stock market prediction models for India', description: 'Machine learning models for volatility, market regime and price in Indian markets, judged only on data they’ve never seen.' },
  },
  {
    slug: 'strategy-development', name: 'Strategy development', group: 'trading', shape: 'helix',
    short: 'Turn instinct into rules you can test',
    headline: 'Your best rules were never written down',
    lead: 'Good traders make a hundred small decisions they’d struggle to explain. We help you get yours on paper, then test which ones are doing the work.',
    gets: ['A complete rule book for entries, exits and size', 'Loss limits per trade, per day and overall', 'Different versions compared side by side', 'A version ready to backtest or automate'],
    first: 'We go through your last fifty trades together and look for the rules you’re already following.',
    faqs: [{ q: 'I trade on instinct. Can you still help?', a: 'Usually, yes. Instinct tends to be a set of rules you haven’t named yet. Your trade history shows which ones deserve a name.' }, tips, own],
    projects: ['yuktrix-trading-os', 'losing-trade-filter', 'strategy-autopilot'],
    seo: { title: 'Trading strategy development in India', description: 'Turn discretionary trading into a written, testable rule book with entries, exits, position sizing and loss limits.' },
  },
  {
    slug: 'backtesting', name: 'Backtesting and validation', group: 'trading', shape: 'surface',
    short: 'See what’s left after costs and bad days',
    headline: 'Every strategy is brilliant before brokerage',
    lead: 'We charge your backtest what the market will charge you: brokerage, taxes, slippage and bad fills. Then we replay it minute by minute and see what’s left.',
    gets: ['The market replayed minute by minute', 'Brokerage, taxes and slippage included', 'Tests on data the strategy hasn’t seen', 'A worst-case fall to plan around'],
    first: 'Send us the backtest you already have. We’ll show you what it’s leaving out.',
    faqs: [{ q: 'How far back do you test?', a: 'As far as clean data for that instrument allows. We mark where the data gets thin, because that’s where backtests start telling stories.' }, tips, price],
    projects: ['honest-backtester', 'option-move-analyser', 'yuktrix-trading-os'],
    seo: { title: 'Strategy backtesting services for NSE and F&O', description: 'Backtests that count brokerage, taxes, slippage and corporate actions, with out-of-sample and stress testing.' },
  },
  {
    slug: 'algorithmic-trading', name: 'Algorithmic trading', group: 'trading', shape: 'loop',
    short: 'Your rules, run through your own broker',
    headline: 'You had a plan. Then the market opened.',
    lead: 'Software doesn’t panic at the open or get restless by eleven. We automate your rules through your own broker account, inside the limits you set.',
    gets: ['A connection to your broker’s API', 'Paper trading until you trust it', 'Daily loss limits and a kill switch', 'A log of every decision it makes'],
    first: 'We run your rules on paper beside the live market. Real orders wait until you’re comfortable with how it behaves.',
    faqs: [{ q: 'Is algo trading legal for retail traders?', a: 'Yes, through your broker and within SEBI’s retail algo framework. We design around those rules from the start.' }, { q: 'Do you handle my money?', a: 'Never. Orders go through your own broker account, and you can switch everything off at any time.' }, own],
    projects: ['strategy-autopilot', 'yuktrix-trading-os', 'honest-backtester'],
    seo: { title: 'Algorithmic trading software development, India', description: 'Automate your own trading rules through your own broker, with loss limits and a kill switch. Designed around SEBI’s retail algo framework.' },
  },
  {
    slug: 'equity-derivatives-analytics', name: 'Equity and derivatives analytics', group: 'trading', shape: 'candles',
    short: 'See what options and sectors are doing now',
    headline: 'Right about the index, wrong about the option',
    lead: 'You called the direction and the premium fell anyway. Volatility, time and open interest usually explain it, so we put all three on one screen.',
    gets: ['Option chain, open interest and volatility together', 'Sector and index strength at a glance', 'Intraday and overnight behaviour, strike by strike', 'Alerts on the conditions you choose'],
    first: 'Tell us the first thing you check every morning. We start by making that one check instant.',
    faqs: [{ q: 'Which brokers does it work with?', a: 'Any broker with a usable API. Tell us yours on the call, and we’ll confirm before you commit to anything.' }, tips, price],
    projects: ['option-move-analyser', 'market-mood-dashboard', 'yuktrix-trading-os'],
    seo: { title: 'Option chain and F&O analytics for NSE', description: 'Option chain, open interest, volatility and sector analytics for NIFTY, BANK NIFTY and NSE equities on one screen.' },
  },
  {
    slug: 'ipo-bond-analytics', name: 'IPO and bond analytics', group: 'trading', shape: 'page',
    short: 'Find the pages that matter, compare bonds fairly',
    headline: 'Four hundred pages, three days, one decision',
    lead: 'Offer documents are long and the window is short. We build tools that take you straight to the pages that matter, and put bond yields on equal terms.',
    gets: ['An IPO calendar with document summaries', 'Every answer linked to its page number', 'Bond yield and duration compared fairly', 'Alerts when something new opens'],
    first: 'Pick one offer document you already know well. We’ll show you what the tool finds in it, and you can mark its homework.',
    faqs: [{ q: 'Will it tell me which IPO to apply for?', a: 'No. It helps you read faster and compare fairly. The decision stays yours.' }, own, price],
    projects: ['ipo-and-bond-tracker', 'filings-assistant', 'portfolio-shock-test'],
    seo: { title: 'IPO and bond analytics tools', description: 'Read offer documents faster and compare bond yields on equal terms, with every answer linked to its source page.' },
  },
  {
    slug: 'risk-portfolio-analytics', name: 'Risk and portfolio analytics', group: 'trading', shape: 'sphere',
    short: 'What one bad day does to everything you hold',
    headline: 'Diversified, until everything falls on the same day',
    lead: 'Holdings that look unrelated have a habit of falling together. We replay past crashes on what you own today, so you meet that day on paper first.',
    gets: ['All your brokers in one view', 'Past crashes replayed on today’s holdings', 'Position sizes worked out from your own limit', 'A weekly summary of your exposure'],
    first: 'Share a holdings statement. We replay a few of history’s bad days on it and walk you through the damage.',
    faqs: [{ q: 'Can it connect more than one broker?', a: 'Yes, and it should. The surprises are usually between accounts.' }, tips, price],
    projects: ['portfolio-shock-test', 'market-mood-dashboard', 'yuktrix-trading-os'],
    seo: { title: 'Portfolio risk analytics for Indian investors', description: 'See every broker account in one view and replay past market crashes on the holdings you have today.' },
  },
  {
    slug: 'agentic-ai', name: 'Agentic AI', group: 'software', shape: 'network',
    short: 'Software that does the job, then reports back',
    headline: 'Give the boring work to something that can’t get bored',
    lead: 'An AI agent reads the request, checks your systems and does the job. When it isn’t sure, it asks a person, which is more than some of us manage.',
    gets: ['Agents for sales, support and back office', 'Connections to WhatsApp, email and your ERP', 'Approval steps wherever you want them', 'A full log of everything it did'],
    first: 'We pick one task your team repeats all day and measure how long it takes now. That’s the number to beat.',
    faqs: [{ q: 'What if the agent gets something wrong?', a: 'You decide what it may do alone and what needs approval. Anything it isn’t sure about goes to a person, and every step is logged.' }, own, price],
    projects: ['order-approval-agent', 'whatsapp-sales-agent', 'invoice-reading-agent'],
    seo: { title: 'AI agent development for Indian businesses', description: 'Agentic AI for sales, support and back office. It connects to WhatsApp, email and your ERP, with approval steps and a full log.' },
  },
  {
    slug: 'llm-assistants', name: 'LLM assistants', group: 'software', shape: 'sphere',
    short: 'Ask your own files a question',
    headline: 'The answer is in a file somewhere',
    lead: 'Probably one called “Final_v3_new”. Ask in plain Tamil or English, and get the answer from your own documents, with the page it came from.',
    gets: ['Search across PDFs, sheets and databases', 'A source beside every answer', 'Private models on your own machines, if you prefer', 'Access rules, so people see only what they should'],
    first: 'Give us a folder and ten questions your team asks often. We’ll show you how many it answers correctly.',
    faqs: [{ q: 'Does our data leave the company?', a: 'It doesn’t have to. We can run the model entirely on your own machine, so nothing leaves the building.' }, own, price],
    projects: ['ask-your-data', 'filings-assistant', 'whatsapp-sales-agent'],
    seo: { title: 'Private AI and LLM assistants for business', description: 'Private AI assistants that answer from your own documents in Tamil or English, with sources, on your own servers if you prefer.' },
  },
  {
    slug: 'decision-intelligence', name: 'Decision intelligence', group: 'software', shape: 'fan',
    short: 'See what a decision does before you make it',
    headline: 'Try the decision on a computer first. It’s cheaper there.',
    lead: 'Raise the price? Open on Sundays? Hire two more? We build a working model of your business, so you can see what each choice does to sales, stock and cash.',
    gets: ['A “what if” model built on your own records', 'A best, likely and worst case for each choice', 'Early warning when cash will run short', 'A record of past decisions and how they turned out'],
    first: 'Tell us about one decision you keep putting off. We’ll model that one, and you’ll see whether the numbers argue with your gut.',
    faqs: [{ q: 'How is this different from a dashboard?', a: 'A dashboard shows what has happened. This shows what’s likely to happen next if you do one thing instead of another.' }, { q: 'Does it decide for me?', a: 'Not unless you want it to. It shows the choices and the reasons. If you’d like small decisions handled for you, that’s the owner’s assistant.' }, { q: 'Are the forecasts always right?', a: 'No, and we won’t say they are. You’ll see a range, how accurate past forecasts were, and what would change the answer.' }, price],
    projects: ['what-if-planner', 'cash-warning', 'reorder-agent'],
    seo: { title: 'Decision intelligence for Indian businesses', description: 'Test prices, stock, hiring and cash decisions on a model of your own business before you commit. What-if planning from Yuktrix.' },
  },
  {
    slug: 'machine-learning', name: 'Machine learning', group: 'software', shape: 'wave',
    short: 'Let past sales help plan next month',
    headline: 'Last Pongal knows what this Pongal needs',
    lead: 'What will sell, who’ll pay late, who’s about to leave: the clues are in records you already keep. We find them and put the forecast where you work.',
    gets: ['A test on your own history before you commit', 'Forecasts inside the tools you already use', 'Accuracy you can check every month', 'A plain reason behind each forecast'],
    first: 'We take last year’s records, hide the final three months, and see how close we can get without looking.',
    faqs: [{ q: 'How much data do we need?', a: 'Two years of sales records is a comfortable start. If yours isn’t enough, we’ll say so before you pay for anything.' }, own, price],
    projects: ['demand-forecast', 'ask-your-data', 'invoice-reading-agent'],
    seo: { title: 'Machine learning services for business', description: 'Demand forecasting, churn and payment prediction, tested on your own history before you commit.' },
  },
  {
    slug: 'business-intelligence', name: 'Business intelligence', group: 'software', shape: 'towers',
    short: 'Know how the business is doing, from your phone',
    headline: 'The morning report, without the morning phone calls',
    lead: 'Sales, stock, margin and dues on your phone, up to date. You don’t have to ask anyone, and nobody has to stay late preparing it.',
    gets: ['Connected to Busy, Tally, Excel or SQL', 'A short summary on WhatsApp every morning', 'Branches compared side by side', 'Alerts only when a number needs you', 'Separate views for owners, branches and staff', 'Years of old records brought back to life'],
    first: 'Show us the report you wait for most. We’ll make that one live first.',
    faqs: [{ q: 'We use Busy or Tally. Does that work?', a: 'Yes. Your team carries on exactly as before, and the dashboard reads from there.' }, own, price],
    projects: ['owners-dashboard', 'morning-brief', 'collections-tracker'],
    seo: { title: 'BI dashboards for Busy, Tally, Excel and SQL', description: 'Business intelligence for Indian businesses. Sales, stock, margin and dues on your phone, read straight from Busy, Tally, Excel or SQL.' },
  },
  {
    slug: 'analytics', name: 'Business analytics', group: 'software', shape: 'hill',
    short: 'Find out why the number changed',
    headline: 'Sales fell. Now for the useful question: why?',
    lead: 'A report tells you what happened. We take the number apart by customer, product, branch and day, until the reason is something you can act on.',
    gets: ['Real profit by customer, product and branch', 'The reasons behind a rise or a fall', 'Customers who are quietly drifting away', 'Odd bills, returns and stock gaps worth a look'],
    first: 'Give us one number that surprised you last month. We’ll come back with the reason, and the bills that prove it.',
    faqs: [{ q: 'How is this different from business intelligence?', a: 'Business intelligence shows you the numbers every day. Analytics explains them. Most businesses start with the first and soon want the second.' }, { q: 'Our records are a mess. Can you still help?', a: 'Usually, yes. We clean what we need to answer your question, and tell you plainly when the data can’t support an answer.' }, own, price],
    projects: ['true-profit', 'leak-finder', 'ask-your-data'],
    seo: { title: 'Business analytics: profit, customers and leaks', description: 'Find out why sales or margin changed. Profit by customer and product, customers drifting away, and odd bills worth checking.' },
  },
  {
    slug: 'data-engineering', name: 'Data modelling and engineering', group: 'software', shape: 'slabs',
    short: 'Make every report show the same total',
    headline: 'Three spreadsheets walk into a meeting',
    lead: 'Each has a different total, so nobody believes any of them. We fix the data underneath, so every report says the same thing.',
    gets: ['One data warehouse for every source', 'Automatic loading, every day', 'Checks that catch bad data early', 'Agreed definitions for the numbers that matter'],
    first: 'We take the two reports that disagree the most and trace the exact row where they part ways.',
    faqs: [{ q: 'Do we have to replace our software?', a: 'No. We read from what you have and build the clean layer beside it.' }, own, price],
    projects: ['owners-dashboard', 'demand-forecast', 'ask-your-data'],
    seo: { title: 'Data modelling and data engineering services', description: 'One data warehouse with automatic loading and quality checks, so every report in the company shows the same number.' },
  },
  {
    slug: 'erp', name: 'ERP', group: 'software', shape: 'block',
    short: 'Billing, stock and accounts that agree',
    headline: 'When the software says 40 and the shelf says 31',
    lead: 'Billing, stock, purchase and accounts in one system, built around how you already work. Then counting the shelf becomes a check, and stops being a surprise.',
    gets: ['GST-ready billing and purchase', 'Stock across branches and godowns', 'Your old data moved for you', 'Staff training and support after launch'],
    first: 'Once you say yes, we spend a day following one real order through your business, godown to bill. Then we design for what we saw.',
    faqs: [{ q: 'Can we move over gradually?', a: 'Yes. We start with one branch or one process, run it beside the old system, and switch when you’re happy with it.' }, own, price],
    projects: ['erp-that-fits', 'owners-dashboard', 'collections-tracker'],
    seo: { title: 'Custom ERP software development in Tamil Nadu', description: 'GST-ready billing, stock, purchase and accounts software, built around how your business already works. Your old data comes with you.' },
  },
  {
    slug: 'crm', name: 'CRM', group: 'software', shape: 'funnel',
    short: 'No lead goes quiet because someone forgot',
    headline: 'That lead has been waiting since Tuesday',
    lead: 'You paid to make that phone ring. We make sure somebody calls back, even on the day everybody is busy.',
    gets: ['Leads from your website, WhatsApp and calls', 'Reminders that don’t give up', 'One view of what’s likely to close', 'Field visits logged from the phone'],
    first: 'We count how many of last month’s enquiries never got a second call. It’s a short exercise, and a memorable one.',
    faqs: [{ q: 'Our team won’t fill in forms. What then?', a: 'Then we build fewer forms. Most entries can come from a call, a message or one tap on the phone.' }, own, price],
    projects: ['crm-that-follows-up', 'field-staff-app', 'whatsapp-sales-agent'],
    seo: { title: 'CRM software development for Indian sales teams', description: 'Custom CRM that collects leads from your website, WhatsApp and calls, and makes sure somebody follows up.' },
  },
  {
    slug: 'web-mobile-apps', name: 'Web and mobile apps', group: 'software', shape: 'phone',
    short: 'Apps made for the phones people really have',
    headline: 'Built for cracked screens and one bar of signal',
    lead: 'Your customers and field staff don’t all carry this year’s phone. We design for the one in their hand, in the language they’d rather read.',
    gets: ['Android, iPhone and web', 'Works on weak networks', 'Tamil and English screens', 'Launch and upkeep handled'],
    first: 'We build one screen you can tap through and hand it to someone who’ll really use it. Their first confused look is free advice.',
    faqs: [{ q: 'Do you handle the app stores?', a: 'Yes, from the first submission to the updates that follow.' }, own, price],
    projects: ['dealer-ordering-app', 'field-staff-app', 'erp-that-fits'],
    seo: { title: 'Web and mobile app development company', description: 'Android, iPhone and web apps for customers, dealers and field staff that work on weak networks, in Tamil and English.' },
  },
]

export const trading = services.filter((s) => s.group === 'trading')
export const software = services.filter((s) => s.group === 'software')
export const findService = (slug: string) => services.find((s) => s.slug === slug)
