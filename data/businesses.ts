import type { ShapeName } from '~/lib/voxels/shapes'

/** One thing the assistant could do today. `amount` is the money involved. `hold` means a person always decides, whatever the limit. */
export interface Decision { what: string; why: string; amount: number; hold?: string }
export interface Ask { q: string; a: string; from: string }
export interface Business {
  slug: string
  name: string
  /** "a distributor", as it reads in a sentence */
  one: string
  shape: ShapeName
  short: string
  headline: string
  lead: string
  decisions: Decision[]
  asks: Ask[]
  projects: string[]
  seo: { title: string; description: string }
}

/** Every company and number here is made up. Keep six decisions and three questions each. */
export const businesses: Business[] = [
  {
    slug: 'distributors-wholesalers', name: 'Distributors and wholesalers', one: 'a distributor', shape: 'funnel',
    short: 'Dues, stock and salesmen on the road',
    headline: 'Your money is sitting in other people’s shops',
    lead: 'Stock in the godown, dues in the market, salesmen on the road. Your assistant watches all three and tells you which one needs you today.',
    decisions: [
      { what: 'Refund a damaged carton', why: 'Photo received, and it matches the bill', amount: 1800 },
      { what: 'Give Murugan Stores 2% off', why: 'Still above your minimum margin', amount: 4300 },
      { what: 'Reorder 10 tins of cooking oil', why: 'Stock ends Friday. Usual supplier, usual price', amount: 22500 },
      { what: 'Release an order on credit', why: 'Inside their limit, and they pay in 30 days', amount: 64000 },
      { what: 'Buy extra stock for the festival', why: 'It sold out early in the last two years', amount: 160000 },
      { what: 'Stop supply to a late payer', why: 'Their dues are 75 days old', amount: 38000, hold: 'it could cost you a customer' },
    ],
    asks: [
      { q: 'Who should I call first today?', a: 'Murugan Stores. They owe ₹2.8 lakh and are 48 days late, but they usually pay the day after a call. Two others can wait till tomorrow.', from: 'Accounts, call log' },
      { q: 'Why was last month’s margin low?', a: 'It fell from 9% to 7.4%. Most of that is one scheme: your team kept giving a 3% discount after the company had ended it.', from: 'Sales bills, company schemes' },
      { q: 'What isn’t moving?', a: '41 items haven’t sold in 90 days, and they’re holding ₹5.6 lakh. Twelve of them can still go back to the company.', from: 'Stock, purchase terms' },
    ],
    projects: ['collections-tracker', 'reorder-agent', 'dealer-ordering-app'],
    seo: { title: 'AI and software for distributors and wholesalers', description: 'An AI assistant for distributors: dues, stock, credit orders and reorders, connected to Tally or Busy, with you setting the limits.' },
  },
  {
    slug: 'manufacturers', name: 'Manufacturers', one: 'a manufacturer', shape: 'block',
    short: 'Job costs, raw material and dispatch dates',
    headline: 'Know which jobs make money before you say yes',
    lead: 'You quote from experience, steel moves overnight, and the true cost turns up after dispatch. Your assistant keeps the cost of every job honest.',
    decisions: [
      { what: 'Approve three hours of overtime', why: 'Friday’s dispatch is 10 pieces short', amount: 1900 },
      { what: 'Send a job out for plating', why: 'Your own line is full till Thursday', amount: 8500 },
      { what: 'Reorder cutting oil and inserts', why: 'Four days left. Usual supplier', amount: 14200 },
      { what: 'Quote a repeat order', why: 'Same part as March, with material cost updated', amount: 72000 },
      { what: 'Buy steel at today’s rate', why: 'Two confirmed orders need it next week', amount: 185000 },
      { what: 'Take back a rejected batch', why: 'The customer says the holes are off-size', amount: 46000, hold: 'it’s a quality complaint' },
    ],
    asks: [
      { q: 'Which jobs lost money last month?', a: 'Two of eleven. The bracket job lost ₹18,400, mostly to rework. The shaft job lost ₹6,200 because steel went up after you quoted.', from: 'Job cards, purchase bills' },
      { q: 'Will Friday’s dispatch go out?', a: 'Only just. 310 of 400 pieces are ready, and you make about 40 a day, so you’d be 10 short. Three hours of overtime covers it.', from: 'Production log, orders' },
      { q: 'Where does machine 3’s time go?', a: 'It ran for 61% of its shifts last week. About half of the lost time was spent waiting for tools.', from: 'Machine log, tool register' },
    ],
    projects: ['true-profit', 'reorder-agent', 'erp-that-fits'],
    seo: { title: 'AI and ERP software for small manufacturers', description: 'An AI assistant for manufacturers: job costing, raw material, overtime and dispatch, connected to your ERP, with approval limits you set.' },
  },
  {
    slug: 'leather-footwear-garments', name: 'Leather, footwear and garments', one: 'a leather or garment maker', shape: 'wave',
    short: 'Export orders, job work and buyer deadlines',
    headline: 'The buyer’s deadline doesn’t care whose fault it was',
    lead: 'Hides, job workers, colours, samples, shipping dates. Your assistant follows each order through every pair of hands, and speaks up while there’s still time.',
    decisions: [
      { what: 'Pay for a faster courier', why: 'The buyer is waiting for the sample', amount: 4200 },
      { what: 'Reorder thread and zips', why: 'The jacket order needs them by Monday', amount: 11800 },
      { what: 'Send 300 pieces to your second unit', why: 'The first unit is three days behind', amount: 36000 },
      { what: 'Buy lining for the bag order', why: 'The supplier holds this price till tomorrow', amount: 58000 },
      { what: 'Book space on the ship', why: 'Goods are ready five days before it sails', amount: 140000 },
      { what: 'Ship with a colour difference', why: 'Lot 7 is a shade darker than the sample', amount: 95000, hold: 'your name is on the box' },
    ],
    asks: [
      { q: 'Which orders are running late?', a: 'One of six. The brown wallets are three days behind at stitching. Moving 300 pieces to your second unit brings them back on time.', from: 'Job work register, orders' },
      { q: 'How much leather are we wasting?', a: 'Cutting waste was 14% on the last lot, against 11% on the one before. On ₹9 lakh of leather, the extra 3% cost you ₹27,000.', from: 'Cutting register, purchase bills' },
      { q: 'Which buyer is worth the trouble?', a: 'Buyer B orders less, but leaves you 16% after samples, air freight and rework. Buyer A leaves 7%.', from: 'Orders, freight bills, rework log' },
    ],
    projects: ['erp-that-fits', 'true-profit', 'what-if-planner'],
    seo: { title: 'AI and software for leather, footwear and garments', description: 'An AI assistant for leather, footwear and garment makers: order tracking, job work, wastage and shipping dates, with limits you set.' },
  },
  {
    slug: 'retail-supermarkets', name: 'Retail chains and supermarkets', one: 'a retail chain', shape: 'towers',
    short: 'Every branch, shelf and counter',
    headline: 'One shop has no rice. The other has it to the ceiling.',
    lead: 'Your assistant sees every shelf in every branch at once. It moves stock before the customer walks out, and notices when a counter’s numbers look odd.',
    decisions: [
      { what: 'Refund a customer without the bill', why: 'Found the sale from their phone number', amount: 850 },
      { what: 'Mark down bread that expires tonight', why: 'Your rule: 30% off after 6 pm', amount: 1400 },
      { what: 'Move 20 bags of rice to branch 2', why: 'It runs out tomorrow. Branch 1 has 60 spare', amount: 24000 },
      { what: 'Reorder soft drinks', why: 'A hot week ahead, with five days of stock', amount: 47000 },
      { what: 'Stock up for the festival', why: 'Last year’s list, minus what didn’t sell', amount: 190000 },
      { what: 'Look into missing stock', why: 'Branch 3 is 22 items short', amount: 16500, hold: 'it may involve your staff' },
    ],
    asks: [
      { q: 'Which branch needs me today?', a: 'Branch 3. Sales are normal, but 19 bills were cancelled this week, against 4 in a usual week. All of them were on one counter.', from: 'Billing, branch history' },
      { q: 'What should I stop buying?', a: '26 items sold fewer than five pieces each in three months. They take up two full shelves and ₹1.3 lakh.', from: 'Stock, sales bills' },
      { q: 'Did the weekend offer work?', a: 'Less than it looked. Sales rose by ₹82,000, but profit rose by only ₹3,100 once the discount was counted.', from: 'Billing, purchase cost' },
    ],
    projects: ['leak-finder', 'reorder-agent', 'owners-dashboard'],
    seo: { title: 'AI and software for retail chains and supermarkets', description: 'An AI assistant for retail chains: stock across branches, reorders, markdowns and odd bills, connected to your billing software.' },
  },
  {
    slug: 'hospitals-clinics-pharmacies', name: 'Hospitals, clinics and pharmacies', one: 'a hospital or clinic', shape: 'helix',
    short: 'Billing gaps, claims and medicine expiry',
    headline: 'Doctors look after the patients. Who looks after the paperwork?',
    lead: 'Unbilled tests, stuck insurance claims, medicines close to expiry. Your assistant takes the paperwork, and leaves every medical decision to the doctors.',
    decisions: [
      { what: 'Add a missed test to a bill', why: 'The lab did it, but billing never heard', amount: 1200 },
      { what: 'Return medicines close to expiry', why: 'The supplier accepts them until Saturday', amount: 8900 },
      { what: 'Reorder gloves and syringes', why: 'Six days left. Usual supplier', amount: 12600 },
      { what: 'Send an insurance claim again', why: 'The missing discharge summary is attached', amount: 42000 },
      { what: 'Renew the scanner’s service contract', why: 'Ends on the 30th. Same terms as last year', amount: 110000 },
      { what: 'Swap a medicine for another brand', why: 'The usual one is out of stock', amount: 3400, hold: 'only a doctor can decide that' },
    ],
    asks: [
      { q: 'How much is stuck with insurers?', a: '₹7.4 lakh, across 23 claims. Nine of them, worth ₹2.9 lakh, are only waiting for a document from us.', from: 'Claims register, billing' },
      { q: 'When are we short of staff?', a: 'On Mondays, from 10 to 12. Patients wait about 50 minutes then, against 20 on other mornings.', from: 'Appointments, duty roster' },
      { q: 'What are we forgetting to bill?', a: 'Last month, nurses recorded 31 dressings and 12 injections that never reached a bill. Together they come to ₹9,700.', from: 'Ward records, billing' },
    ],
    projects: ['leak-finder', 'ask-your-data', 'erp-that-fits'],
    seo: { title: 'AI and software for hospitals, clinics and pharmacies', description: 'An AI assistant for the paperwork side of healthcare: billing gaps, insurance claims, stock and expiry. Medical decisions stay with doctors.' },
  },
  {
    slug: 'builders-contractors', name: 'Builders and contractors', one: 'a builder', shape: 'slabs',
    short: 'Site costs, materials and stage payments',
    headline: 'Over budget? Better to hear it in week 3 than month 9',
    lead: 'Cement, sand, labour, part payments, and a site engineer’s notebook. Your assistant compares every site with its budget, every evening.',
    decisions: [
      { what: 'Hire an extra mixer for a day', why: 'The slab pour needs two', amount: 4500 },
      { what: 'Order 40 bags of cement', why: 'Slab work starts on Thursday', amount: 15600 },
      { what: 'Order tiles for two flats', why: 'The client chose the design this morning', amount: 38000 },
      { what: 'Approve the electrician’s stage bill', why: 'Checked by the engineer, photos attached', amount: 68000 },
      { what: 'Send the client a stage invoice', why: 'The second-floor slab is finished', amount: 175000 },
      { what: 'Agree to shift a wall', why: 'The client asked on site this morning', amount: 90000, hold: 'it changes the contract' },
    ],
    asks: [
      { q: 'Which site is over budget?', a: 'Site B, by ₹76,000. Steel is on plan. Labour isn’t: 340 days of work so far, against 260 planned.', from: 'Site attendance, budget' },
      { q: 'Who hasn’t paid their stage payment?', a: 'Two clients, ₹8.5 lakh in total. Flat 4B is 22 days late. The other fell due yesterday, so give them a day.', from: 'Accounts, agreements' },
      { q: 'Is there enough steel for next week?', a: 'At Site A, yes. Site B needs 1.8 tonnes and has 1.1. If you order by Wednesday, work won’t stop.', from: 'Site stock, work plan' },
    ],
    projects: ['what-if-planner', 'cash-warning', 'field-staff-app'],
    seo: { title: 'AI and software for builders and contractors', description: 'An AI assistant for construction: site budgets, materials, labour and stage payments in one place, with approval limits you set.' },
  },
  {
    slug: 'transport-logistics', name: 'Transport and logistics', one: 'a transport company', shape: 'loop',
    short: 'Fuel, return trips and freight bills',
    headline: 'An empty truck drinks nearly as much diesel',
    lead: 'Trips, fuel, tolls, tyres, and freight bills that take months to come back. Your assistant knows what each trip earned, and which truck is coming home empty.',
    decisions: [
      { what: 'Approve a fuel top-up', why: 'It matches the distance left to go', amount: 6200 },
      { what: 'Book a service for truck 4', why: 'Due in 300 km, and it’s free on Sunday', amount: 13800 },
      { what: 'Take a return load from Salem', why: 'The truck is coming back empty anyway', amount: 19500 },
      { what: 'Replace two tyres', why: 'Too worn at the last check', amount: 44000 },
      { what: 'Accept a one-month contract', why: 'A regular customer who pays in 20 days', amount: 150000 },
      { what: 'Ask a driver about missing fuel', why: '28 litres more than the route needs', amount: 2700, hold: 'that talk should come from a person' },
    ],
    asks: [
      { q: 'Which truck earned the least?', a: 'Truck 7. It ran 5,200 km and left ₹11,000 after fuel, tolls and the driver. For 1,900 km of that, it was empty.', from: 'Trip sheets, fuel card' },
      { q: 'Who owes us freight?', a: 'Eleven customers, ₹9.3 lakh in total. Four more bills were never sent, so nobody’s in a hurry to pay those.', from: 'Accounts, trip sheets' },
      { q: 'Is the Chennai route worth it?', a: 'On weekdays, yes: about ₹4,100 a trip. On Saturdays it loses about ₹900, mostly from waiting to unload.', from: 'Trip sheets, tolls, fuel' },
    ],
    projects: ['true-profit', 'collections-tracker', 'field-staff-app'],
    seo: { title: 'AI and software for transport and logistics', description: 'An AI assistant for transport companies: trip profit, fuel, return loads, servicing and freight bills, with approval limits you set.' },
  },
  {
    slug: 'food-agri-dairy', name: 'Food, agri and dairy', one: 'a food or dairy business', shape: 'hill',
    short: 'Spoilage, daily prices and batch records',
    headline: 'Your stock has a deadline of its own',
    lead: 'Prices change by morning, and goods spoil by evening. Your assistant watches both, and can trace any batch back to where it came from.',
    decisions: [
      { what: 'Sell extra curd at 10% off', why: 'It expires in two days', amount: 3200 },
      { what: 'Buy 500 kg of tomatoes', why: 'Below your usual price, and the plant has room', amount: 12500 },
      { what: 'Reorder packing pouches', why: 'Nine days left, and delivery takes six', amount: 21000 },
      { what: 'Rent cold storage for a month', why: 'This harvest won’t fit in yours', amount: 56000 },
      { what: 'Approve the farmers’ weekly bill', why: 'Weights and fat readings match', amount: 88000 },
      { what: 'Hold back a batch', why: 'One temperature reading was high', amount: 31000, hold: 'it’s about food safety' },
    ],
    asks: [
      { q: 'How much did we lose to spoilage?', a: '₹38,000 last month, about 2% of what you bought. Most of it was on the two days the delivery van came late.', from: 'Stock, delivery log' },
      { q: 'Where did batch 218 go?', a: 'To eleven shops in Vellore and Arcot, on the 4th. It used milk from three collection centres. The full list is ready to print.', from: 'Batch records, delivery bills' },
      { q: 'Should we make more paneer?', a: 'A little more looks safe. It earns about ₹46 a kilo, against ₹19 for curd, and you ran out on five days last month.', from: 'Production cost, sales' },
    ],
    projects: ['demand-forecast', 'reorder-agent', 'erp-that-fits'],
    seo: { title: 'AI and software for food, agri and dairy businesses', description: 'An AI assistant for food, agri and dairy: spoilage, daily prices, batch tracing and farmer payments, with approval limits you set.' },
  },
  {
    slug: 'schools-colleges-coaching', name: 'Schools, colleges and coaching centres', one: 'a school or coaching centre', shape: 'page',
    short: 'Fees, admissions and parents’ questions',
    headline: 'Teachers should teach. Let something else chase the fees.',
    lead: 'Admissions, fees, attendance, and four hundred parents with the same question. Your assistant answers the routine ones and brings you the ones that matter.',
    decisions: [
      { what: 'Refund a cancelled bus seat', why: 'Cancelled before the 5th, as your rule says', amount: 2400 },
      { what: 'Order lab supplies', why: 'Practicals begin next week', amount: 6800 },
      { what: 'Let a parent pay in two parts', why: 'They’ve always paid before the term ends', amount: 9000 },
      { what: 'Repair a school bus', why: 'Its fitness test is on the 20th', amount: 28000 },
      { what: 'Print next term’s notebooks', why: 'Same printer, 3% cheaper than last year', amount: 64000 },
      { what: 'Waive a student’s fee', why: 'The family lost its income in August', amount: 18000, hold: 'a family’s trouble needs a person' },
    ],
    asks: [
      { q: 'How many admissions are we losing?', a: 'Of 140 enquiries, 52 visited and 31 joined. Another 23 were never called back, so that’s the place to start.', from: 'Enquiries, call log' },
      { q: 'Which students need attention?', a: 'Seven have missed more than five days this month. Two of them were hardly ever absent before. Their class teachers have the names.', from: 'Attendance' },
      { q: 'Will fees cover next month?', a: 'Yes, if the usual 80% pay by the 15th. If they don’t, you’d be ₹1.6 lakh short for salaries.', from: 'Fee register, accounts' },
    ],
    projects: ['crm-that-follows-up', 'cash-warning', 'whatsapp-sales-agent'],
    seo: { title: 'AI and software for schools, colleges and coaching', description: 'An AI assistant for schools and coaching centres: fees, admissions, attendance and parents’ questions, with approval limits you set.' },
  },
  {
    slug: 'hotels-restaurants', name: 'Hotels and restaurants', one: 'a hotel or restaurant', shape: 'sphere',
    short: 'Food cost, staff and several outlets',
    headline: 'Full tables, and still no profit?',
    lead: 'Food cost creeps up one spoon at a time. Your assistant compares what was bought, cooked, sold and thrown away, in every outlet.',
    decisions: [
      { what: 'Refund a late delivery', why: 'It arrived 50 minutes late', amount: 640 },
      { what: 'Call in two extra staff', why: 'A party of 40 is booked for Saturday', amount: 2200 },
      { what: 'Order tomorrow’s vegetables', why: 'Based on your last four Fridays', amount: 7400 },
      { what: 'Reorder rice and oil', why: 'Five days left. Usual supplier', amount: 32000 },
      { what: 'Confirm a wedding booking', why: 'The hall is free and the advance is in', amount: 150000 },
      { what: 'Compensate an unhappy guest', why: 'The AC in their room failed overnight', amount: 5000, hold: 'an apology should come from you' },
    ],
    asks: [
      { q: 'Why did food cost go up?', a: 'It went from 31% to 35% of sales. Chicken rose by ₹24 a kilo, and each biryani is using 60 grams more than the recipe says.', from: 'Purchase bills, recipes, sales' },
      { q: 'Which dishes should go?', a: 'Nine dishes sold fewer than ten plates last month. They need 14 ingredients that nothing else on the menu uses.', from: 'Billing, recipes' },
      { q: 'Which outlet needs help?', a: 'The one on the bypass. Sales are down 12% in three weeks, and most of the fall is after 8 pm.', from: 'Billing, by outlet and hour' },
    ],
    projects: ['leak-finder', 'demand-forecast', 'owners-dashboard'],
    seo: { title: 'AI and software for hotels and restaurants', description: 'An AI assistant for hotels and restaurants: food cost, purchase, staff and bookings across outlets, with approval limits you set.' },
  },
]

export const findBusiness = (slug: string) => businesses.find((b) => b.slug === slug)

/** The limits on the slider, in rupees. The first means "ask me about everything". */
export const limits = [0, 2000, 5000, 10000, 25000, 50000, 100000, 200000]

/** Words for the owner's assistant page, the shutter demo and the ten business pages. */
export const owner = {
  nav: 'Owner’s assistant',
  seo: { title: 'An AI assistant for business owners | Yuktrix', description: 'One AI assistant connected to your ERP, CRM, accounts, stock and WhatsApp. It answers, suggests, and decides only within limits you set.' },
  title: 'It knows your whole business. You decide how much it decides.',
  lead: 'One assistant, connected to your sales, stock, accounts, customers and staff. It answers your questions, suggests what to do next, and handles small decisions itself, if you allow it.',
  try: 'Try it',
  desk: {
    title: 'Set the limit. It stops there.',
    lead: 'Six decisions from one ordinary day. Raise the shutter, and the assistant clears everything that fits under it.',
    business: 'Show me', slider: 'It may decide alone, up to', none: 'Ask me everything',
    readout: '{done} of today’s {all} decisions are settled. {wait}.', waits: ['Nothing is waiting for you', '1 is waiting for you', '{n} are waiting for you'],
    yours: 'Waiting for you', its: 'Done', approve: 'Approve', refuse: 'No', approved: 'You approved it', refused: 'You said no',
    always: 'Your call: {hold}', undo: 'Undo',
    note: 'A sample business with made-up numbers.', picture: 'Parcels on a conveyor, each as tall as its amount. A shutter set to your limit lets {done} through and stops {wait}.',
  },
  ask: {
    title: 'Ask it what you’d ask your best manager', lead: 'In Tamil or English, typed or spoken. Every answer says where it came from, so you can check.',
    from: 'Read from', hint: 'Choose a question', sample: 'Sample answers, made-up numbers.',
  },
  sees: {
    title: 'It reads everything, so you don’t have to',
    lead: 'It connects to the software you already use: Tally, Busy, Excel, SQL, your ERP or CRM, and WhatsApp. Nobody has to learn a new system.',
    items: [
      { name: 'Sales', body: 'What sold, to whom, and at what margin' },
      { name: 'Stock', body: 'What’s running out, stuck or missing' },
      { name: 'Purchase', body: 'Bills that don’t match the order or the price' },
      { name: 'Money', body: 'Who owes you, what’s due, and what’s left at month end' },
      { name: 'Customers', body: 'Enquiries nobody answered, and regulars who went quiet' },
      { name: 'People', body: 'Attendance, field visits and overtime' },
      { name: 'Operations', body: 'Jobs, trips, sites or shifts that are slipping' },
      { name: 'Complaints', body: 'What customers are unhappy about, before it becomes a review' },
    ],
  },
  trust: {
    title: 'It earns the right to decide',
    steps: [
      { title: 'First, it only reads', body: 'It connects to your systems and answers questions. It can’t change anything.' },
      { title: 'Then we test it on your past', body: 'It goes through decisions from your own records, and you see where it agrees with you and where it doesn’t.' },
      { title: 'Then it suggests', body: 'It drafts the order or the reply, and you tap yes or no. Your answers teach it your rules.' },
      { title: 'Then you raise the limit', body: 'One kind of decision at a time, up to an amount you choose. Lower it whenever you like.' },
    ],
    always: { title: 'Whatever the limit', points: ['Every decision is written down, with its reason', 'You can stop it at any moment', 'It never pays from your bank account. A person does that', 'Complaints, staff matters and contracts always come to a person'] },
  },
  list: { title: 'Find your kind of business', lead: 'We work with any business. These ten have the most to gain, because the small decisions never stop.' },
  page: { first: 'What we’d build first', others: 'Other businesses', all: 'How the assistant works', ask: 'Ask about this for my business' },
  faqs: [
    { q: 'Can it really decide without asking me?', a: 'Only if you allow it, and only up to the amount you choose. Start at zero, and it asks about everything.' },
    { q: 'What if it decides wrongly?', a: 'It can happen, which is why limits start small. Every decision is logged with its reason, so you can see what went wrong, reverse it where possible, and lower the limit.' },
    { q: 'Do I have to change my software?', a: 'Usually not. It reads from what you have, such as Tally, Busy, Excel or your own ERP. If something can’t be connected, we’ll tell you on the first call.' },
    { q: 'Who can see my company’s data?', a: 'The people you choose. It can run on your own machines, and each person sees only what their job needs.' },
    { q: 'What does it cost?', a: 'It depends on how many systems it connects to and what it handles. You get a fixed price in writing after the free call, before any work starts.' },
  ],
}
