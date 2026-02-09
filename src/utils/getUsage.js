export const getUsage = (quoteText) => {
  const quoteLength = quoteText.length;
  const lowerQuote = quoteText.toLowerCase();
  
  const usageContexts = {
    short: {
      condition: quoteLength < 80,
      usages: [
        "Perfect for social media captions and quick inspiration",
        "Great for daily motivation messages or text reminders",
        "Ideal for presentation slides or meeting openers"
      ]
    },
    medium: {
      condition: quoteLength >= 80 && quoteLength < 150,
      usages: [
        "Excellent for journaling prompts or reflection exercises",
        "Perfect for email signatures or team motivation",
        "Great for vision boards or personal manifestos"
      ]
    },
    long: {
      condition: quoteLength >= 150,
      usages: [
        "Ideal for blog posts or article introductions",
        "Perfect for speeches or presentations",
        "Great for educational materials or workshops"
      ]
    }
  };
  
  const emotionContexts = {
    motivational: {
      keywords: ['success', 'achieve', 'goal', 'dream', 'believe', 'can'],
      usages: [
        "Use for team meetings or project kick-offs",
        "Perfect for personal development workshops",
        "Great for goal-setting sessions"
      ]
    },
    perseverance: {
      keywords: ['struggle', 'hard', 'difficult', 'continue', 'never', 'keep'],
      usages: [
        "Ideal for challenging times or setbacks",
        "Perfect for resilience training or coaching",
        "Great for overcoming obstacles workshops"
      ]
    },
    wisdom: {
      keywords: ['life', 'learn', 'wisdom', 'understand', 'know', 'experience'],
      usages: [
        "Perfect for mentorship sessions or teaching",
        "Great for philosophical discussions or debates",
        "Ideal for leadership development programs"
      ]
    }
  };
  
  let selectedUsages = [];
  
  for (const [, data] of Object.entries(usageContexts)) {
    if (data.condition) {
      selectedUsages = data.usages;
      break;
    }
  }
  
  for (const [, data] of Object.entries(emotionContexts)) {
    if (data.keywords.some(keyword => lowerQuote.includes(keyword))) {
      selectedUsages = [...selectedUsages, ...data.usages];
      break;
    }
  }
  
  if (selectedUsages.length === 0) {
    selectedUsages = [
      "Great for daily inspiration and motivation",
      "Perfect for sharing with friends and family",
      "Ideal for personal reflection and growth"
    ];
  }
  
  return selectedUsages[Math.floor(Math.random() * selectedUsages.length)];
};
