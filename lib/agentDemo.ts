/** Scripted WhatsApp agent. Sample business, sample stock. */
export type Lang = 'en' | 'ta'
export interface Question { id: string; ask: Record<Lang, string>; work: Record<Lang, string>; answer: Record<Lang, string> }

export const questions: Question[] = [
  {
    id: 'stock',
    ask: { en: 'Do you have 50 bags of urea in Vellore?', ta: 'வேலூரில் 50 மூட்டை யூரியா இருக்கா?' },
    work: { en: 'Checked stock at the Vellore branch', ta: 'வேலூர் கிளையின் இருப்பைப் பார்த்தது' },
    answer: {
      en: 'Yes, 64 bags are in stock at Vellore. We can deliver on Thursday. Shall I hold 50 for you?',
      ta: 'இருக்கு. வேலூரில் 64 மூட்டை இருக்கு. வியாழக்கிழமை டெலிவரி செய்யலாம். 50 மூட்டை எடுத்து வைக்கட்டுமா?',
    },
  },
  {
    id: 'due',
    ask: { en: 'How much do I owe you?', ta: 'நான் எவ்வளவு பாக்கி தரணும்?' },
    work: { en: 'Matched the phone number, then checked the ledger', ta: 'எண்ணைச் சரிபார்த்து, கணக்கைப் பார்த்தது' },
    answer: {
      en: 'Your balance is ₹38,400. ₹12,000 of that is due this Friday. Would you like the statement?',
      ta: 'உங்க பாக்கி ₹38,400. அதில் ₹12,000 இந்த வெள்ளிக்கிழமைக்குள் கட்டணும். ஸ்டேட்மென்ட் அனுப்பட்டுமா?',
    },
  },
  {
    id: 'discount',
    ask: { en: 'Give me 20% off and I’ll take 200 bags', ta: '20% தள்ளுபடி கொடுங்க, 200 மூட்டை எடுத்துக்கறேன்' },
    work: { en: 'Above its 5% limit, so it asked a person', ta: '5% வரம்புக்கு மேல், அதனால் ஒருவரிடம் கேட்டது' },
    answer: {
      en: 'That’s a big order, thank you. A discount like that needs the manager’s approval, so I’ve asked now. You’ll get a call at 9 tomorrow morning.',
      ta: 'பெரிய ஆர்டர், நன்றி. இந்தத் தள்ளுபடிக்கு மேனேஜர் அனுமதி வேணும். இப்பவே கேட்டிருக்கேன். நாளை காலை 9 மணிக்கு உங்களைக் கூப்பிடுவாங்க.',
    },
  },
  {
    id: 'crop',
    ask: { en: 'My paddy leaves are yellow. What should I spray?', ta: 'நெல் இலை மஞ்சளா இருக்கு. என்ன அடிக்கணும்?' },
    work: { en: 'Not something it may answer, so it booked a visit', ta: 'இதற்குப் பதில் சொல்ல அனுமதி இல்லை, அதனால் நேரில் வர ஏற்பாடு செய்தது' },
    answer: {
      en: 'I don’t want to guess with your crop. Please send a photo. I’ve asked our field officer to visit you tomorrow.',
      ta: 'உங்க பயிர் விஷயத்துல யூகமா சொல்ல விரும்பல. ஒரு போட்டோ அனுப்புங்க. நாளைக்கு எங்க கள அலுவலர் நேரில் வருவார்.',
    },
  },
]
