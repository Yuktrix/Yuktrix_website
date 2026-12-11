export const useBlogPosts = () => {
  const blogPosts = {
    "why-markets-move": {
      slug: "why-markets-move",
      title: "Why did the market just move?",
      excerpt:
        "The news gets the credit. Three quieter things often do the work.",
      category: "How markets work",
      date: "Nov 24, 2025",
      readTime: "2 min read",
      heroImage: "/shapes/surface.webp",
      featuredImage: "/shapes/surface.webp",
      author: {
        name: "The Yuktrix team",
        role: "Research",
        initials: "Y",
      },
      content: [
        {
          type: "paragraph",
          text: "Say NIFTY drops eighty points at 2:40 in the afternoon. By 2:45 every channel has a reason. By 3:00 some of them have a better one.",
        },
        {
          type: "paragraph",
          text: "News matters, but it’s rarely the whole story. The same kind of headline can shake the market one day and barely wake it the next. Three quieter questions help explain the difference.",
        },
        {
          type: "numbered",
          items: [
            {
              title: "How many people are waiting to trade?",
              text: "That’s all liquidity means. When plenty of orders are queued near the current price, a big trade goes through with hardly a ripple. When the queue is short, an ordinary trade can push the price through several levels. Some breakouts come from real conviction. Others are a few orders falling through a thin book.",
            },
            {
              title: "Is everyone already on the same side?",
              text: "If most traders have already bought, there are fewer left to buy, and a lot of stop-losses sitting just below. One dip triggers the first few, which causes the next dip, which triggers a few more. Everybody leaves by the same door, and it’s a small door.",
            },
            {
              title: "What mood is the market in?",
              text: "Researchers call this a regime. In a calm, trending spell, moves tend to continue. In a choppy one, they tend to fade. In a panic, things that normally have nothing to do with each other fall together. A rule that suits one mood can be exactly wrong for the next, and moods change without sending a notice.",
            },
          ],
        },
        {
          type: "heading",
          text: "A better question to ask",
        },
        {
          type: "paragraph",
          text: "Next time the market lurches, try asking who was crowded, how thin the book was and what mood it was in, before you ask what the news was. You won’t always get an answer. Order books and open interest give clues, and clues can mislead.",
        },
        {
          type: "paragraph",
          text: "That’s worth knowing too. A strategy that only works when you’ve guessed the reason correctly isn’t much of a strategy.",
        },
        {
          type: "callout",
          title: "In short",
          text: "News lights the match. Liquidity, positioning and mood decide whether there’s anything to burn.",
        },
      ],
    },
    "trend-following-model": {
      slug: "trend-following-model",
      title: "Trend following: four rules and a lot of patience",
      excerpt:
        "The rules fit on a postcard. Living with them is the difficult part.",
      category: "Strategy",
      date: "Nov 22, 2025",
      readTime: "2 min read",
      heroImage: "/shapes/fan.webp",
      featuredImage: "/shapes/fan.webp",
      author: {
        name: "The Yuktrix team",
        role: "Strategy",
        initials: "Y",
      },
      content: [
        {
          type: "paragraph",
          text: "Trend following has a grand reputation and a simple idea. When a price has been moving one way, assume it might carry on, and leave quickly if it doesn’t. A basic model needs four rules.",
        },
        {
          type: "numbered",
          items: [
            {
              title: "Decide what counts as a trend",
              text: "“It looks like it’s going up” can’t be tested. “The 50-day average is above the 200-day average” can. Pick a definition, write it down, and accept that it will sometimes be late. Every definition of a trend is late. That’s what waiting for evidence costs.",
            },
            {
              title: "Decide when to get in",
              text: "Some models enter the moment a trend is confirmed. Others wait for a pullback, which means a better price when it comes and a missed trade when it doesn’t. Neither is always right, so a careful tester tries both.",
            },
            {
              title: "Decide how much being wrong may cost",
              text: "The exit gets fixed before the entry, and the position is sized so that the loss is affordable. Trend models are wrong often. This rule does more work than the other three put together.",
            },
            {
              title: "Decide when it’s over",
              text: "Most versions hold until the trend breaks, which means giving back part of every good move. It feels like a mistake each time. It’s also the price of still being there if the move turns out to be a long one.",
            },
          ],
        },
        {
          type: "heading",
          text: "Why it’s hard to live with",
        },
        {
          type: "paragraph",
          text: "On a good stretch, the pattern is many small losses and a few large gains. On a bad stretch you get the small losses without the large gains, and that can go on for a long time. The model asks you to be wrong most weeks and carry on calmly. That’s a strange thing to ask of a person, which is one reason people hand the job to a computer.",
        },
        {
          type: "quote",
          text: "The exit you wrote down on Sunday is usually wiser than the one you invent on Wednesday.",
        },
        {
          type: "heading",
          text: "So does it work?",
        },
        {
          type: "paragraph",
          text: "Researchers have studied trend following for decades, across many markets. The record is mixed: some long good spells, some long painful ones, and results that shrink once costs are counted. Nobody can promise how the next spell will go.",
        },
        {
          type: "paragraph",
          text: "What you can do is test your own version on Indian data, charge it full costs, and ask one honest question. Could you have sat through its worst stretch without touching it?",
        },
      ],
    },
    "order-execution-secrets": {
      slug: "order-execution-secrets",
      title: "Slippage: what your order button doesn’t say",
      excerpt: "The price on the screen and the price you get are different numbers. The gap adds up.",
      category: "Execution",
      date: "Nov 20, 2025",
      readTime: "2 min read",
      heroImage: "/shapes/candles.webp",
      featuredImage: "/shapes/candles.webp",
      author: {
        name: "The Yuktrix team",
        role: "Execution",
        initials: "Y",
      },
      content: [
        {
          type: "paragraph",
          text: "The chart says 102.40. You press buy. The contract note says 102.65. Nothing went wrong. That’s just what trading costs.",
        },
        {
          type: "paragraph",
          text: "A quarter of a rupee sounds like nothing. Pay it going in and coming out, several times a week, and it becomes one of the bigger bills in your trading, with no invoice to show for it. Here’s where it goes.",
        },
        {
          type: "numbered",
          items: [
            {
              title: "You pay for being in a hurry",
              text: "There are always two prices: the most a buyer is offering and the least a seller will take. A market order crosses that gap immediately. On a busy stock the gap is tiny. On a far-away option strike it can be a painful slice of the premium.",
            },
            {
              title: "Your own order moves the price",
              text: "The first price on the screen only has so much quantity behind it. If your order is bigger than that, the rest fills at the next price, and then the next. You end up bidding against yourself.",
            },
            {
              title: "Rough days charge more",
              text: "When volatility jumps, the gap between buyers and sellers widens and the queue gets shorter. That’s also when stop-losses fire, which is how a stop at 95 can fill at 93.",
            },
            {
              title: "A correct idea can still lose money",
              text: "An idea that makes a little on each trade can lose once it has paid the spread, the brokerage and the taxes. The thinking was right. The arithmetic had other plans.",
            },
          ],
        },
        {
          type: "heading",
          text: "Three things worth checking this week",
        },
        {
          type: "list",
          items: [
            "Compare a few contract notes with the price you remember seeing when you pressed the button.",
            "Look at the gap between the best buy and sell prices before you look at the chart, especially in options.",
            "Add your real costs to your backtest and run it again. Sit down first.",
          ],
        },
        {
          type: "paragraph",
          text: "Software can help with some of this, because it’s patient and never taps twice by accident. It can’t make a thin market thick. Nobody can.",
        },
        {
          type: "callout",
          title: "In short",
          text: "The chart shows you a price. The contract note shows you what you paid. Only one of them comes out of your account.",
        },
      ],
    },
    "market-living-system": {
      slug: "market-living-system",
      title: "Who’s on the other side of your trade?",
      excerpt: "Every time you buy, somebody sells. It helps to wonder why they did.",
      category: "How markets work",
      date: "Nov 18, 2025",
      readTime: "2 min read",
      heroImage: "/shapes/network.webp",
      featuredImage: "/shapes/network.webp",
      author: {
        name: "The Yuktrix team",
        role: "Research",
        initials: "Y",
      },
      content: [
        {
          type: "paragraph",
          text: "Every time you buy, somebody sells to you. They had a reason. It’s worth wondering what it was.",
        },
        {
          type: "paragraph",
          text: "People talk about the market as if it were one giant mind with opinions. Think of a busy junction instead. Buses, lorries, autos and a traffic policeman, each following different rules and each getting in the others’ way. The pattern you see from above comes from the mix.",
        },
        {
          type: "numbered",
          items: [
            {
              title: "The buses: mutual funds",
              text: "They move large sums on something like a timetable. SIP money arrives every month and has to go somewhere. They think in years, and they can’t change lanes quickly.",
            },
            {
              title: "The lorries: large institutions",
              text: "Heavy, slow to turn, and everyone feels it when they do. A foreign fund may be selling because of a decision made in another country, for reasons that have nothing to do with the company you’re watching.",
            },
            {
              title: "The traffic police: option writers and market makers",
              text: "They quote prices, sell options, and buy or sell the underlying to balance their risk. On some days that balancing can hold the index near a popular strike. On others it can hurry the index along.",
            },
            {
              title: "The autos: retail traders",
              text: "Quick, alert, and able to fit through gaps nobody else would try. Also the first to brake hard when somebody sounds a horn. That’s most of us.",
            },
          ],
        },
        {
          type: "heading",
          text: "What this changes",
        },
        {
          type: "paragraph",
          text: "One price move can have several causes at once. A fund is selling because its investors asked for money back. An option writer is hedging. A thousand people put their stop at the same round number. None of them was sending you a message.",
        },
        {
          type: "paragraph",
          text: "So before treating a move as information, ask who might have been forced to trade. From the outside, a forced trade looks a lot like a strong opinion.",
        },
        {
          type: "callout",
          title: "In short",
          text: "Price tells you what people did. It doesn’t tell you why. Remember the gap, and the market may surprise you a little less often.",
        },
      ],
    },
    "brain-hates-stop-losses": {
      slug: "brain-hates-stop-losses",
      title: "Why your brain hates stop-losses",
      excerpt: "You set it calmly and moved it in a panic. There’s a reason for that, and a few things that help.",
      category: "Trading psychology",
      date: "Nov 15, 2025",
      readTime: "2 min read",
      heroImage: "/shapes/hill.webp",
      featuredImage: "/shapes/hill.webp",
      author: {
        name: "The Yuktrix team",
        role: "Research",
        initials: "Y",
      },
      content: [
        {
          type: "paragraph",
          text: "You set a stop-loss at 240. The price touches 241. You move the stop to 235, to give the trade some room. Then to 228, because it has had such a hard day.",
        },
        {
          type: "paragraph",
          text: "Nearly everyone who trades has done this, clever people included. The human brain is good at many things, and taking small losses isn’t one of them. Four habits get in the way.",
        },
        {
          type: "numbered",
          items: [
            {
              title: "Losing hurts more than winning pleases",
              text: "The psychologists Daniel Kahneman and Amos Tversky found that a loss tends to weigh roughly twice as much as a gain of the same size. Losing ₹500 feels far worse than making ₹500 feels nice. So we hold on, hoping never to feel it.",
            },
            {
              title: "A loss on paper doesn’t feel real yet",
              text: "Until you press sell, there’s still a version of the story where you were right. Pressing sell ends the story. Most of us will pay a surprising amount to keep it going.",
            },
            {
              title: "Big losses set off the alarm",
              text: "The body treats a growing loss like any other threat: fight, run or freeze. Fighting means doubling up. Running means selling at the bottom. Freezing means closing the app and making tea.",
            },
            {
              title: "We want it back from the same place",
              text: "A stock doesn’t know you own it, and it doesn’t owe you anything. We still wait for this particular one to return what this particular one took.",
            },
          ],
        },
        {
          type: "heading",
          text: "What helps",
        },
        {
          type: "list",
          items: [
            "Decide the exit before you enter, while you’re still calm.",
            "Next to the reason you think you’re right, write down what would prove you wrong.",
            "Keep the size small enough that a loss is annoying and nothing more.",
            "Place the stop with your broker. It can still slip in a fast market, but a stop kept in your head is only a wish.",
            "If your hand keeps moving it, let software hold it for you.",
          ],
        },
        {
          type: "callout",
          title: "In short",
          text: "You can’t talk your brain out of hating losses. You can make the decision earlier, before there’s anything to hate.",
        },
      ],
    },
  };

  // Get all posts as array
  const getAllPosts = () => {
    return Object.keys(blogPosts).map((key) => ({
      ...blogPosts[key],
      slug: key,
    }));
  };

  // Get single post by slug
  const getPostBySlug = (slug) => {
    return blogPosts[slug] || null;
  };

  return {
    blogPosts,
    getAllPosts,
    getPostBySlug,
  };
};
