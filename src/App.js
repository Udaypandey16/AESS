import React, { useState, useEffect } from "react";
import "./App.css";

const App = () => {
  const [essay, setEssay] = useState("");
  const [score, setScore] = useState(null);
  const [stats, setStats] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [grammarIssues, setGrammarIssues] = useState([]);
  const [toneAnalysis, setToneAnalysis] = useState(null);
  const [keywordDensity, setKeywordDensity] = useState([]);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("essayHistory");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const detectGrammarIssues = (text, words) => {
    const issues = [];
    
    // Check for missing punctuation at end
    if (text.trim().length > 0 && !/[.!?]$/.test(text.trim())) {
      issues.push("Missing punctuation at end of essay");
    }

    // Check for repeated words
    const lowercaseWords = words.map(w => w.toLowerCase());
    const wordFreq = {};
    lowercaseWords.forEach(w => {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    });
    Object.entries(wordFreq).forEach(([word, count]) => {
      if (count > 5 && word.length > 4) {
        issues.push(`Word "${word}" repeated ${count} times - consider using synonyms`);
      }
    });

    // Check for common mistakes
    if (text.match(/\bi\s/gi)) issues.push('Use capital "I" instead of lowercase "i"');
    if (text.match(/\s{2,}/g)) issues.push("Multiple spaces detected - clean up formatting");
    if (text.match(/[!?]{2,}/g)) issues.push("Excessive punctuation marks");

    return issues.slice(0, 3); // Return top 3 issues
  };

  const analyzeTone = (text, words) => {
    const formal = /therefore|moreover|furthermore|consequently|thus|hence/gi;
    const casual = /gonna|wanna|gotta|lol|haha|yeah|cool|awesome/gi;
    const negative = /bad|terrible|awful|hate|worst|horrible/gi;
    const positive = /good|great|excellent|amazing|wonderful|fantastic/gi;

    const formalCount = (text.match(formal) || []).length;
    const casualCount = (text.match(casual) || []).length;
    const negativeCount = (text.match(negative) || []).length;
    const positiveCount = (text.match(positive) || []).length;

    let tone = "Neutral";
    if (formalCount > casualCount && formalCount > 2) tone = "Formal";
    else if (casualCount > formalCount && casualCount > 2) tone = "Casual";
    if (negativeCount > positiveCount + 2) tone += " (Negative)";
    if (positiveCount > negativeCount + 2) tone += " (Positive)";

    return {
      tone,
      sentiment: positiveCount - negativeCount,
      formalityScore: formalCount - casualCount,
    };
  };

  const getKeywordDensity = (words) => {
    const stopwords = new Set([
      "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
      "of", "with", "by", "from", "as", "is", "are", "was", "were", "be",
      "been", "being", "have", "has", "had", "do", "does", "did", "will",
      "would", "should", "could", "may", "might", "must", "can", "i", "you",
      "he", "she", "it", "we", "they", "this", "that", "these", "those"
    ]);

    const filteredWords = words
      .map(w => w.toLowerCase())
      .filter(w => w.length > 3 && !stopwords.has(w));

    const freq = {};
    filteredWords.forEach(w => {
      freq[w] = (freq[w] || 0) + 1;
    });

    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({ word, count }));
  };

  const calculateReadabilityScore = (words, sentences) => {
    const totalSyllables = words.reduce((sum, word) => {
      return sum + (word.match(/[aeiouy]/gi) || []).length;
    }, 0);

    const fleschKincaid = 0.39 * (words.length / sentences.length) + 
                          11.8 * (totalSyllables / words.length) - 15.59;
    
    return Math.max(0, Math.min(18, fleschKincaid));
  };

  const evaluateEssay = () => {
    const text = essay.trim();

    if (text.length < 50) {
      setScore(0);
      setFeedback("Essay too short. Please write more!");
      return;
    }

    const words = text.split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;
    const charCount = text.length;
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    const vocabRichness = uniqueWords.size / wordCount;

    const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length;
    const avgSentenceLen = sentenceCount > 0 ? wordCount / sentenceCount : 0;
    const avgWordLen = charCount / wordCount;

    const spellingErrors = words.filter(w => w.length > 15).length;

    // Main score calculation
    let calcScore = 0;
    calcScore += vocabRichness * 3;
    calcScore += Math.min(avgSentenceLen / 15, 1) * 3;
    calcScore += (1 - Math.min(spellingErrors / wordCount, 1)) * 2;
    calcScore += (wordCount / 100) * 2;

    calcScore = Math.min(Math.max(calcScore, 0), 10);

    // Grammar issues
    const grammar = detectGrammarIssues(text, words);

    // Tone analysis
    const tone = analyzeTone(text, words);

    // Keyword density
    const keywords = getKeywordDensity(words);

    // Readability
    const readability = calculateReadabilityScore(words, sentences);

    setScore(calcScore.toFixed(2));
    setStats({
      wordCount,
      sentenceCount,
      charCount,
      avgWordLen: avgWordLen.toFixed(2),
      vocabDiversity: (vocabRichness * 100).toFixed(1),
      readability: readability.toFixed(1),
    });
    setGrammarIssues(grammar);
    setToneAnalysis(tone);
    setKeywordDensity(keywords);

    if (calcScore > 8)
      setFeedback("Excellent! Great vocabulary and structure.");
    else if (calcScore > 5)
      setFeedback("Good essay, but can improve grammar and variety.");
    else
      setFeedback("Needs improvement. Check spelling and sentence flow.");

    // Save to history
    const result = {
      id: Date.now(),
      score: calcScore.toFixed(2),
      text: text.substring(0, 100),
      date: new Date().toLocaleString(),
    };
    const updated = [result, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem("essayHistory", JSON.stringify(updated));
  };

  const downloadResults = () => {
    if (!score) return;
    const data = {
      score,
      stats,
      feedback,
      grammarIssues,
      toneAnalysis,
      essay,
      date: new Date().toLocaleString(),
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `essay-score-${Date.now()}.json`;
    a.click();
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("essayHistory");
  };

  return (
    <div className="container">
      <h1>🧠 Automatic Essay Scoring System</h1>
      <textarea
        placeholder="Write your essay here..."
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
      ></textarea>
      <div className="button-group">
        <button onClick={evaluateEssay}>Evaluate Essay</button>
        {score && <button onClick={downloadResults} className="secondary">📥 Download</button>}
        <button onClick={() => setShowHistory(!showHistory)} className="secondary">📋 History</button>
      </div>

      {score && (
        <div className="result">
          <h2>Score: {score} / 10</h2>
          <p>{feedback}</p>

          {/* Statistics */}
          <div className="stats">
            <h3>📊 Statistics</h3>
            <div className="stat-grid">
              <div><strong>Words:</strong> {stats.wordCount}</div>
              <div><strong>Sentences:</strong> {stats.sentenceCount}</div>
              <div><strong>Characters:</strong> {stats.charCount}</div>
              <div><strong>Avg Word Length:</strong> {stats.avgWordLen}</div>
              <div><strong>Vocabulary Diversity:</strong> {stats.vocabDiversity}%</div>
              <div><strong>Readability Level:</strong> {stats.readability} (Grade)</div>
            </div>
          </div>

          {/* Grammar Issues */}
          {grammarIssues.length > 0 && (
            <div className="section">
              <h3>⚠️ Grammar Issues</h3>
              <ul>
                {grammarIssues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Tone Analysis */}
          {toneAnalysis && (
            <div className="section">
              <h3>🎭 Tone Analysis</h3>
              <p><strong>Tone:</strong> {toneAnalysis.tone}</p>
              <p><strong>Sentiment Score:</strong> {toneAnalysis.sentiment > 0 ? "Positive" : toneAnalysis.sentiment < 0 ? "Negative" : "Neutral"}</p>
            </div>
          )}

          {/* Keyword Density */}
          {keywordDensity.length > 0 && (
            <div className="section">
              <h3>🔑 Top Keywords</h3>
              <div className="keywords">
                {keywordDensity.map(({ word, count }, i) => (
                  <span key={i} className="keyword">{word} ({count})</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Essay History */}
      {showHistory && (
        <div className="history">
          <h3>📜 Essay History</h3>
          {history.length > 0 ? (
            <>
              <ul>
                {history.map(item => (
                  <li key={item.id}>
                    <strong>Score: {item.score}/10</strong> - {item.date}
                    <p>{item.text}...</p>
                  </li>
                ))}
              </ul>
              <button onClick={clearHistory} className="danger">Clear History</button>
            </>
          ) : (
            <p>No history yet</p>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
