// Test file for InterpretationEngine and UsageEngine
import { interpretQuote } from '../services/InterpretationEngine';
import { getUsage } from '../services/UsageEngine';

// Test quotes covering different themes and scenarios
const testQuotes = [
  // Fear theme
  { quote: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller", expectedTheme: "fear" },
  { quote: "Fear is the path to the dark side.", author: "Yoda", expectedTheme: "fear" },
  
  // Belief theme
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", expectedTheme: "belief" },
  { quote: "Have confidence in yourself and your abilities.", author: "Anonymous", expectedTheme: "belief" },
  
  // Change/Growth theme
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs", expectedTheme: "action" },
  { quote: "Change is the law of life.", author: "John F. Kennedy", expectedTheme: "change" },
  
  // Success theme
  { quote: "Success is not final, failure is not fatal.", author: "Winston Churchill", expectedTheme: "success" },
  { quote: "Achieve your goals through hard work.", author: "Anonymous", expectedTheme: "success" },
  
  // Persistence theme
  { quote: "Never give up on your dreams.", author: "Anonymous", expectedTheme: "persistence" },
  { quote: "Keep going, even when it's hard.", author: "Anonymous", expectedTheme: "persistence" },
  
  // Hope theme
  { quote: "Hope is the thing with feathers.", author: "Emily Dickinson", expectedTheme: "hope" },
  { quote: "Dream big and dare to fail.", author: "Norman Vaughan", expectedTheme: "hope" },
  
  // Action theme
  { quote: "Do something today that matters.", author: "Anonymous", expectedTheme: "action" },
  { quote: "Make your dreams happen.", author: "Anonymous", expectedTheme: "action" },
  
  // General/No specific theme
  { quote: "Life is a journey.", author: "Anonymous", expectedTheme: "general" },
  { quote: "The sun rises every morning.", author: "Anonymous", expectedTheme: "general" }
];

// Test InterpretationEngine
export const testInterpretationEngine = () => {
  console.log('🧪 Testing InterpretationEngine...');
  
  let passedTests = 0;
  let totalTests = testQuotes.length;
  
  testQuotes.forEach((test, index) => {
    const result = interpretQuote(test.quote);
    
    // Check if result has expected structure
    const hasCorrectStructure = typeof result === 'object' && 
      result.interpretation && 
      typeof result.confidence === 'number' &&
      result.theme;
    
    // Check if theme matches expected (or is general for ambiguous quotes)
    const themeMatches = result.theme === test.expectedTheme || 
      (test.expectedTheme === 'general' && result.theme === 'general');
    
    // Check confidence score is reasonable
    const confidenceReasonable = result.confidence >= 0 && result.confidence <= 1;
    
    // Check interpretation is not empty
    const interpretationValid = result.interpretation.length > 20;
    
    const testPassed = hasCorrectStructure && themeMatches && confidenceReasonable && interpretationValid;
    
    if (testPassed) {
      passedTests++;
      console.log(`✅ Test ${index + 1}: "${test.quote.substring(0, 30)}..." - Theme: ${result.theme} (${Math.round(result.confidence * 100)}% confidence)`);
    } else {
      console.log(`❌ Test ${index + 1}: "${test.quote.substring(0, 30)}..." - Expected: ${test.expectedTheme}, Got: ${result.theme}`);
      console.log(`   Structure: ${hasCorrectStructure}, Confidence: ${confidenceReasonable}, Interpretation: ${interpretationValid}`);
    }
  });
  
  console.log(`\n📊 InterpretationEngine Results: ${passedTests}/${totalTests} tests passed (${Math.round(passedTests/totalTests * 100)}%)`);
  return passedTests === totalTests;
};

// Test UsageEngine with different quote types
export const testUsageEngine = () => {
  console.log('\n🧪 Testing UsageEngine...');
  
  const usageTestCases = [
    // Short quotes
    { quote: "Just do it.", expectedLength: "short" },
    { quote: "Dream big.", expectedLength: "short" },
    
    // Medium quotes
    { quote: "The best way to predict the future is to create it.", expectedLength: "medium" },
    { quote: "Success is not final, failure is not fatal.", expectedLength: "medium" },
    
    // Long quotes
    { quote: "The only impossible journey is the one you never begin, so start today and make your dreams happen.", expectedLength: "long" },
    { quote: "In the middle of every difficulty lies opportunity, so embrace challenges and grow stronger through adversity.", expectedLength: "long" },
    
    // Emotional themes
    { quote: "Achieve your goals through hard work and dedication.", expectedTheme: "motivational" },
    { quote: "Continue even when it's difficult and never give up.", expectedTheme: "perseverance" },
    { quote: "Life teaches us many lessons about wisdom and experience.", expectedTheme: "wisdom" }
  ];
  
  let passedTests = 0;
  let totalTests = usageTestCases.length;
  
  usageTestCases.forEach((test, index) => {
    const result = getUsage(test.quote);
    
    // Check if result is a non-empty string
    const isValidResult = typeof result === 'string' && result.length > 10;
    
    // Check if usage suggestion makes sense for quote length
    const lengthAppropriate = test.expectedLength ? 
      (test.expectedLength === 'short' && result.includes('social media') || result.includes('quick')) ||
      (test.expectedLength === 'medium' && result.includes('journaling') || result.includes('email')) ||
      (test.expectedLength === 'long' && result.includes('blog') || result.includes('speech')) ||
      !test.expectedLength : true;
    
    // Check if usage suggestion is relevant to emotional theme
    const themeAppropriate = test.expectedTheme ?
      (test.expectedTheme === 'motivational' && (result.includes('team') || result.includes('project'))) ||
      (test.expectedTheme === 'perseverance' && (result.includes('challenging') || result.includes('resilience'))) ||
      (test.expectedTheme === 'wisdom' && (result.includes('mentorship') || result.includes('philosophical'))) ||
      !test.expectedTheme : true;
    
    const testPassed = isValidResult && (lengthAppropriate || themeAppropriate);
    
    if (testPassed) {
      passedTests++;
      console.log(`✅ Usage Test ${index + 1}: "${test.quote.substring(0, 30)}..." - Usage: ${result.substring(0, 50)}...`);
    } else {
      console.log(`❌ Usage Test ${index + 1}: "${test.quote.substring(0, 30)}..."`);
      console.log(`   Valid: ${isValidResult}, Length: ${lengthAppropriate}, Theme: ${themeAppropriate}`);
    }
  });
  
  console.log(`\n📊 UsageEngine Results: ${passedTests}/${totalTests} tests passed (${Math.round(passedTests/totalTests * 100)}%)`);
  return passedTests === totalTests;
};

// Run all tests
export const runAllEngineTests = () => {
  console.log('🚀 Starting Engine Tests...\n');
  
  const interpretationResults = testInterpretationEngine();
  const usageResults = testUsageEngine();
  
  const allTestsPassed = interpretationResults && usageResults;
  
  console.log('\n🎯 Final Results:');
  console.log(`InterpretationEngine: ${interpretationResults ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`UsageEngine: ${usageResults ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Overall: ${allTestsPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  
  return allTestsPassed;
};

// Export for use in browser console or other test runners
if (typeof window !== 'undefined') {
  window.testInterpretationEngine = testInterpretationEngine;
  window.testUsageEngine = testUsageEngine;
  window.runAllEngineTests = runAllEngineTests;
}
