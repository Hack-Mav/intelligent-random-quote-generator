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
  
  let bestMatch = null;
  let highestScore = 0;
  
  for (const [theme, data] of Object.entries(keywordInterpretations)) {
    const score = calculateConfidenceScore(lowerQuote, data.keywords);
    if (score > highestScore) {
      highestScore = score;
      bestMatch = {
        theme,
        interpretation: data.interpretation,
        confidence: score
      };
    }
  }
  
  if (bestMatch && highestScore > 0.1) {
    return bestMatch;
  }
  
  return {
    theme: 'general',
    interpretation: "This quote offers timeless wisdom and motivation for personal growth and self-improvement.",
    confidence: 0.3
  };
};

const calculateConfidenceScore = (quoteText, keywords) => {
  let score = 0;
  let matchedKeywords = 0;
  
  for (const keyword of keywords) {
    let matched = false;
    
    if (keyword.includes(' ')) {
      // Handle multi-word phrases
      matched = quoteText.includes(keyword);
    } else {
      // Check for exact word boundaries and also handle common plurals
      const regex = new RegExp(`\\b${keyword}(s|es)?\\b`, 'i');
      matched = regex.test(quoteText);
    }
    
    if (matched) {
      matchedKeywords++;
      // Higher score for exact keyword matches
      score += 0.4;
      
      // Bonus for keyword appearing multiple times
      if (keyword.includes(' ')) {
        const matches = quoteText.split(keyword).length - 1;
        if (matches > 1) {
          score += 0.2 * (matches - 1);
        }
      } else {
        const matches = quoteText.match(new RegExp(`\\b${keyword}(s|es)?\\b`, 'gi'));
        if (matches && matches.length > 1) {
          score += 0.2 * (matches.length - 1);
        }
      }
    }
  }
  
  // Bonus for multiple keywords from same theme
  if (matchedKeywords > 1) {
    score += 0.2 * (matchedKeywords - 1);
  }
  
  // Cap the score at 1.0
  return Math.min(score, 1.0);
};
