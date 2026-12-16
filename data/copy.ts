/**
 * Every word on the site that isn't a service (services.ts) or a project (projects.ts).
 * Edit the words freely. Keep the names on the left, and anything in {curly braces}.
 */
export const copy = {
  nav: {
    services: 'Services', assistant: 'Owner’s assistant', projects: 'Projects', strategies: 'Free strategies', tools: 'Free tools', about: 'About', blog: 'Blog', faq: 'Questions',
    book: 'Book a free call', menu: 'Menu', close: 'Close', skip: 'Skip to content',
    trading: 'Trading and markets', software: 'AI, data and software', allServices: 'See all services',
  },
  home: {
    seo: {
      title: 'Yuktrix | Quant research, algo trading, AI and software',
      description: 'We test and automate trading strategies for Indian markets, and build AI assistants, analytics, ERP, CRM and apps for business owners.',
    },
    switchLabel: 'What brings you here?',
    trader: {
      tab: 'I trade the markets',
      title: 'Good strategy, or just a good year? Let’s test it.',
      lead: 'Yuktrix researches, tests and automates strategies across Indian equities, derivatives, IPOs and bonds. Your rules, your broker, your call.',
      main: 'Stress-test my strategy',
      hint: 'An options volatility surface. Run your cursor over it and give it a shock.',
    },
    business: {
      tab: 'I run a business',
      title: 'Your business runs on Excel, WhatsApp and one person’s memory.',
      lead: 'We connect all of it, then give you one assistant that answers, suggests and, if you allow it, decides. Even when that person is on leave.',
      main: 'See what it would decide',
      hint: 'Four departments, one system. Nudge them with your cursor.',
    },
    /** Five scenes the 3D object moves through as you scroll */
    chapters: [
      { title: 'First, we try to prove you wrong', body: 'Your idea faces years of rallies, crashes and dull sideways months, with every cost counted. If it breaks, it breaks here, with no money involved.', services: ['quant-research', 'prediction-models', 'backtesting'] },
      { title: 'Then we automate it, minus the nerves', body: 'At 9:16 on a bad morning, everyone wants to improvise. Your system follows the plan through your own broker, with a daily loss limit and an off switch.', services: ['strategy-development', 'algorithmic-trading'] },
      { title: 'The small decisions stop waiting for you', body: 'AI agents answer the 11 pm customer, approve the safe order and refill the shelf. When something is large or unclear, they bring it to you.', services: ['decision-intelligence', 'agentic-ai', 'llm-assistants'] },
      { title: 'One set of numbers. No more arguments.', body: 'Sales, stock, margin and dues, straight from Busy, Tally or Excel. Every report shows the same total, so meetings can be about what to do next.', services: ['business-intelligence', 'analytics', 'machine-learning', 'data-engineering'] },
      { title: 'Sales, stock and accounts, finally talking', body: 'ERP, CRM and apps shaped around how your people already work, on the phones they already carry.', services: ['erp', 'crm', 'web-mobile-apps'] },
    ],
    stress: {
      title: 'Break your strategy here. The market charges more.', titleBusiness: 'Copy-paste isn’t free. See your bill.',
      lead: 'Move the sliders. We’ll play out your next 200 trades a thousand different ways.',
      leadBusiness: 'Move the sliders. Each square is one working day in your year.',
    },
    demos: {
      title: 'Don’t take our word for it. Press the buttons.',
      lead: 'Three small working models of things we build. The data is made up. The buttons are real.',
    },
    work: {
      title: 'One of these is probably yours', all: 'See all {n} projects',
      lead: 'Some are already built. The rest are designed, and waiting for someone to say “that’s us”.',
    },
    process: {
      title: 'You’ll always know what happens next',
      steps: [
        { title: 'A free 15-minute call', body: 'Tell us the problem. If we’re the wrong people for it, we’ll say so.' },
        { title: 'A plan in writing', body: 'What we’ll build, what it costs, and how you’ll know it worked.' },
        { title: 'Something to click, every week', body: 'You try it as we build it, while changing your mind is still cheap.' },
        { title: 'Yours to keep', body: 'The code and the data are yours. If you ever leave us, they leave with you.' },
      ],
    },
    about: {
      title: 'Seven people who don’t trust a perfect result',
      body: 'Founder Rajkumar Kanagasabai is a NISM Certified Research Analyst with more than eight years in data, AI and fintech. The team works from Pallur, Ranipet, in Tamil Nadu.',
      points: [
        { title: 'Bad news comes first', body: 'If your idea doesn’t work, you’ll hear it from us before you hear it from your account.' },
        { title: 'No tips, no promised returns', body: 'Anyone who’s certain about tomorrow’s market is selling something.' },
        { title: 'Your data stays with you', body: 'Much of what we build can run on your own machines, even the AI.' },
      ],
      pointsBusiness: [
        { title: 'Bad news comes first', body: 'If you don’t need new software, we’ll say so. It’s the cheapest thing we sell.' },
        { title: 'You see it every week', body: 'You’ll use a working version long before it’s finished, so there are no surprises at the end.' },
        { title: 'Your data stays with you', body: 'Much of what we build can run on your own machines, even the AI.' },
      ],
      link: 'More about us',
    },
  },
  stressTest: {
    win: 'Trades you win', ratio: 'Average win, compared with average loss', risk: 'Risked on each trade',
    people: 'People doing repeat work', hours: 'Hours each, every week', cost: 'Cost of one hour',
    broke: 'Chance of a 30% fall along the way', streak: 'Losing streak to prepare for', even: 'Wins needed to break even',
    yearly: 'What it costs you each year', yearHours: 'Hours spent each year', saved: 'Value of half those hours',
    streakUnit: '{n} trades', hoursUnit: '{n} hours',
    ends: ['{n} of 100 fall 30%', '{n} don’t'],
    chart: 'We play your next 200 trades a thousand times. Each bead is ten of those runs. Orange beads lost 30% of the account along the way.',
    days: '{n} working days a year go into work a computer could do.',
    verdicts: {
      losing: 'On these numbers, the average trade loses money. Automating it would only lose it faster. Fix the rules first.',
      high: '{n} of every 100 runs lose 30% along the way. At half that risk, it’s {half} of every 100.',
      middle: '{n} of every 100 runs lose 30% along the way. Would you still follow your rules the next morning?',
      low: 'Steady, if these numbers are real. Check them after costs, and on months you haven’t tested yet.',
    },
    offerTrader: 'Want this run on your real trades?', offerBusiness: 'Want to know what to automate first?',
    offerBody: 'Leave your number. We’ll message you to set up a free call.', offerButton: 'Yes, message me',
    moreTools: 'See all eight free tools', lessons: 'Learn 16 strategies, free',
    note: 'A simulation of the numbers you enter. It isn’t a forecast or advice.',
  },
  demos: {
    tabs: { tester: 'Test a strategy', agent: 'Talk to an AI agent', board: 'Run a business' },
    tester: {
      title: 'Looks great. Now add the costs.',
      body: 'Choose a rule, then switch on brokerage, taxes and slippage. This is the part a hopeful backtest leaves out.',
      rules: { breakout: '20-day breakout', cross: 'Moving average cross', dip: 'Buy the dip' },
      costs: 'Include real costs', trades: 'Trades', before: 'Before costs', after: 'After costs',
      note: 'Made-up prices, for illustration only.',
    },
    agent: {
      title: 'The shop is shut. Be the customer.',
      body: 'Pick a question. The agent answers from stock, prices and dues, and calls a person when it should.',
      name: 'Sample Agro Traders', status: 'Agent replying', language: 'Language', start: 'Choose a question to begin',
    },
    board: {
      title: 'Your whole business, before the filter coffee cools',
      body: 'Pick a branch. Sales, stock and dues change with it.',
      branches: 'Branch', all: 'All branches', sales: 'Sales this month', stock: 'Stock value', dues: 'Overdue', call: 'Call today',
      note: 'Sample business, made-up numbers.',
    },
    cta: 'Build one for me',
  },
  services: {
    seo: { title: 'Algo trading, AI and software services | Yuktrix', description: 'Quant research, backtesting, trading automation, AI agents, decision intelligence, analytics, ERP, CRM and app development from Yuktrix.' },
    title: 'Trading systems and business software, tested until they behave',
    lead: 'In the market, a wrong number costs you the same afternoon. That made us careful people, and the habit follows us into everything we build.',
    gets: 'What you get', first: 'Where we start', faqs: 'Good questions', related: 'What this can look like', next: 'Also worth a look', ask: 'Ask us about this',
  },
  projects: {
    seo: { title: 'Trading, AI, ERP and CRM projects | Yuktrix', description: 'Trading tools, AI agents, dashboards, ERP, CRM and apps. Some already built, the rest ready to build for your business.' },
    title: 'Start with a problem you recognise',
    lead: 'Each of these began as a small daily headache. Find yours, and let’s talk about making it stop.',
    all: 'Everything', built: 'Built', ready: 'Ready to build', problem: 'The problem', inside: 'What’s inside', fit: 'Best for', back: 'All projects', more: 'More like this',
    ctaBuilt: 'Ask for a demo', ctaReady: 'Build this with us',
  },
  about: {
    seo: { title: 'About Yuktrix | Quant research and software, Ranipet', description: 'Yuktrix is a quant research, trading automation and software company in Ranipet, Tamil Nadu, led by a NISM Certified Research Analyst.' },
    title: 'We’d rather tell you no than sell you a maybe',
    lead: 'Yuktrix is a small team of researchers and engineers in Ranipet, Tamil Nadu. We test trading ideas, automate the ones that survive, and build business software with the same stubbornness.',
    storyTitle: 'Why trading made us better at software',
    story: [
      'Markets are a strict teacher. Get a number wrong in most jobs and somebody sends you a polite email. Get one wrong in trading and the money is gone by lunch.',
      'So we learned to check the data first, test on what we hadn’t seen, plan for the worst day, and always build an off switch. That turns out to be a good way to make a billing system too.',
    ],
    founderTitle: 'Rajkumar Kanagasabai',
    founderRole: 'Founder, NISM Certified Research Analyst',
    founder: 'More than eight years in data, AI and fintech shaped the way Yuktrix works. They also left behind one question, which still opens every project: how would we know if we’re wrong?',
    beliefsTitle: 'What you can hold us to',
  },
  faq: {
    seo: { title: 'Questions and answers | Yuktrix', description: 'What Yuktrix does, what it costs, who owns the code, how your data is handled, and why we don’t give trading tips.' },
    title: 'Fair questions, straight answers',
    items: [
      { q: 'What does Yuktrix do?', a: 'Two things. We research, test and automate trading strategies for Indian markets. And we build AI assistants, analytics, ERP, CRM and apps for businesses.' },
      { q: 'Do you give trading tips or signals?', a: 'No. We build tools around your own rules. What to trade, and when, is always your decision.' },
      { q: 'Are you registered with SEBI?', a: 'No, Yuktrix is not registered with SEBI. Our founder is a NISM Certified Research Analyst, which is a certification for an individual and not a SEBI registration. We provide software, analytics and education, and we don’t give investment advice.' },
      { q: 'What happens on the free call?', a: 'You tell us what’s wrong, in plain words, for about 15 minutes. If we can help, you get a plan and a price in writing. If we can’t, we’ll tell you that instead.' },
      { q: 'How much does a project cost?', a: 'It depends on the job, so we won’t guess here. After the free call you get a fixed price in writing. You don’t pay anything before that.' },
      { q: 'Who owns what you build?', a: 'You do: the code, the data and the servers it runs on.' },
      { q: 'Will my strategy stay private?', a: 'Yes. It can run entirely on your own machine, and we don’t reuse or share your logic.' },
      { q: 'I only have a hunch. Is that enough to start?', a: 'Yes. A hunch you can describe is a hunch we can test. We’ll help you turn it into exact rules first.' },
      { q: 'Which brokers do you work with?', a: 'We’ve worked with Upstox, Angel One and Groww. If yours has an API, we can usually connect to it.' },
      { q: 'We already use Busy or Tally. Do we have to switch?', a: 'No. Most of what we build reads from what you have, so your team can carry on as usual.' },
      { q: 'Will an AI agent replace my staff?', a: 'That isn’t what we build them for. The agent takes the typing and the repeat questions. Your people keep the judgement, and the customers who want to speak to a human.' },
      { q: 'We’re a small business. Is this for us?', a: 'Probably. Most of our ideas begin with one person doing one boring job every day. If software won’t pay for itself, we’ll tell you.' },
      { q: 'Do you work in Tamil?', a: 'Yes. We can talk in Tamil or English, and build screens in both.' },
      { q: 'Can AI make decisions for my business?', a: 'Small, routine ones, yes, if you allow it. You set a rupee limit, and anything above it comes to you. Complaints, staff matters and contracts always go to a person.' },
    ],
  },
  blog: {
    seo: { title: 'Trading and markets blog | Yuktrix', description: 'Short, plain-English notes on how markets move, trend following, order execution and trading psychology, from the Yuktrix team.' },
    title: 'Notes from the test bench', lead: 'How markets work, how trading rules fail, and why clever people move their stop-losses. Short enough to read before the open.', back: 'All posts', more: 'Read next',
  },
  form: {
    title: 'What should we build first?', lead: 'Two taps, your name and a phone number. We’ll reply within 24 hours with a time for your free call.',
    pageTitle: 'Tell us what’s annoying you', seo: { title: 'Book a free call | Yuktrix', description: 'A strategy to test, or a job you’re tired of doing by hand? Tell us what you need and book a free 15-minute call with Yuktrix.' },
    whatsapp: 'Prefer to chat? Message us on WhatsApp', email: 'Prefer email? Write to {email}',
    needTitle: 'What do you need?',
    needs: ['Test a trading idea', 'Automate my trading', 'An owner’s assistant', 'An AI agent', 'A dashboard', 'ERP or CRM', 'A website or app', 'Something else'],
    stageTitle: 'Where are you now?',
    stages: ['Just exploring', 'I know what I want', 'I need it soon'],
    detailsTitle: 'Where should we reach you?',
    name: 'Your name', phone: 'WhatsApp number', mail: 'Email (optional)', note: 'Anything we should know? (optional)',
    consent: 'We’ll use these details only to reply to you. Read our {link}.', privacy: 'privacy policy',
    send: 'Book my free call', sending: 'Sending…', back: 'Back', step: 'Step {n} of 3',
    doneTitle: 'Got it, {name}', done: 'We’ll message you on {phone} within 24 hours to fix a time.', again: 'Send another request',
    errors: {
      name: 'Please add your name, so we know who to ask for.', phone: 'Please enter a 10-digit mobile number.', mail: 'That email looks incomplete. Fix it, or leave it blank.',
      send: 'That didn’t go through. Please try again, or email {email}.',
    },
  },
  footer: {
    line: 'Trading systems we’ve tried to break, and business software built the same way.',
    place: 'Pallur, Ranipet, Tamil Nadu',
    legal: 'Yuktrix provides software, analytics and education. NISM certification is held by our founder and is not a SEBI registration. We don’t give trading tips or promise returns. Simulations show what could happen with the numbers you enter and are not forecasts. Trading involves risk of loss.',
    privacy: 'Privacy', terms: 'Terms', rights: '© {year} Yuktrix',
  },
  error: {
    missingTitle: 'This page didn’t survive testing', missing: 'It may have moved, or it may never have existed. These ones do.',
    brokenTitle: 'Something broke on our side', broken: 'Please refresh the page. If it keeps happening, email {email}.',
    home: 'Back to the homepage',
  },
}

/** Fill in {placeholders}. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole))
