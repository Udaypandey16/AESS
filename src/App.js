import React, { useState } from "react";
import "./App.css";


const App = () => {
  const [essay, setEssay] = useState("");
  const [score, setScore] = useState(null);
  const [feedback, setFeedback] = useState("");

  const evaluateEssay = () => {
    const text = essay.trim();

    if (text.length < 50) {
      setScore(0);
      setFeedback("Essay too short. Please write more!");
      return;
    }

    const words = text.split(/\s+/);
    const wordCount = words.length;
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    const vocabRichness = uniqueWords.size / wordCount;

    // Fake spelling error count: long or weird words
    const spellingErrors = words.filter(w => w.length > 15).length;

    // Average sentence length
    const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 0);
    const avgSentenceLen = wordCount / sentences.length;

    // Weighted formula
    let calcScore =
      vocabRichness * 4 +
      (avgSentenceLen / 20) * 2 +
      (1 - spellingErrors / wordCount) * 4;

    calcScore = Math.min(Math.max(calcScore, 0), 10);
    setScore(calcScore.toFixed(2));

    if (calcScore > 8) setFeedback("Excellent! Great vocabulary and structure.");
    else if (calcScore > 5)
      setFeedback("Good essay, but can improve grammar and variety.");
    else setFeedback("Needs improvement. Check spelling and sentence flow.");
  };

  return (
    <div className="container">
      <h1>🧠 Automatic Essay Scoring System</h1>
      <textarea
        placeholder="Write your essay here..."
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
      ></textarea>
      <button onClick={evaluateEssay}>Evaluate Essay</button>

      {score && (
        <div className="result">
          <h2>Score: {score} / 10</h2>
          <p>{feedback}</p>
        </div>
      )}
    </div>
  );
};

export default App;
