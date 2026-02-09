export const interpretQuote = (quoteText) => {
  const lowerQuote = quoteText.toLowerCase();
  
  const keywordInterpretations = {
    fear: {
      keywords: ['fear', 'afraid', 'scared', 'terror', 'anxiety', 'worry'],
      interpretation: "This quote speaks to overcoming fear and finding courage in the face of uncertainty."
    },
    belief: {
      keywords: ['believe', 'confidence', 'faith', 'trust', 'conviction'],
      interpretation: "This quote emphasizes the power of self-belief and confidence in achieving your goals."
    },
    change: {
      keywords: ['change', 'future', 'transform', 'evolve', 'adapt', 'growth'],
      interpretation: "This quote highlights the importance of embracing change and personal growth."
    },
    success: {
      keywords: ['success', 'achieve', 'accomplish', 'victory', 'win'],
      interpretation: "This quote offers wisdom about the nature of success and achievement."
    },
    struggle: {
      keywords: ['struggle', 'hard', 'difficult', 'challenge', 'obstacle'],
      interpretation: "This quote provides perspective on overcoming challenges and finding strength in adversity."
    },
    hope: {
      keywords: ['hope', 'dream', 'wish', 'aspiration', 'optimism'],
      interpretation: "This quote inspires hope and encourages looking toward a brighter future."
    },
    action: {
      keywords: ['do', 'act', 'make', 'create', 'start', 'begin'],
      interpretation: "This quote motivates taking action and making things happen rather than waiting."
    },
    persistence: {
      keywords: ['continue', 'keep', 'never', 'stop', 'quit', 'give up'],
      interpretation: "This quote teaches the value of persistence and not giving up on your journey."
    }
  };
  
  for (const [, data] of Object.entries(keywordInterpretations)) {
    if (data.keywords.some(keyword => lowerQuote.includes(keyword))) {
      return data.interpretation;
    }
  }
  
  return "This quote offers timeless wisdom and motivation for personal growth and self-improvement.";
};
