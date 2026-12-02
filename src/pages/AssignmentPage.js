import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { questionAPI } from '../services/api';
import './AssignmentPage.css';

const normalizeOptions = (question) => {
  if (Array.isArray(question.options) && question.options.length === 4) {
    return question.options.map((option) =>
      typeof option === 'string'
        ? { key: option, text: option, imageUrl: '' }
        : { key: option.key, text: option.text || '', imageUrl: option.imageUrl || '' }
    );
  }

  return ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key, imageUrl: '' }));
};

const AssignmentPage = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(300);
  const [failedImages, setFailedImages] = useState(new Set());

  useEffect(() => {
    let active = true;

    const loadQuestions = async () => {
      try {
        const response = await questionAPI.getAssignment();
        if (active) setQuestions(response.data.data || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load assignment questions');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadQuestions();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (submitted || loading || error || questions.length === 0) return undefined;

    const timerId = window.setInterval(() => {
      setSecondsRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [submitted, loading, error, questions.length]);

  useEffect(() => {
    if (!submitted && secondsRemaining === 0 && !loading && !error && questions.length > 0) {
      setSubmitted(true);
    }
  }, [secondsRemaining, submitted, loading, error, questions.length]);

  useEffect(() => {
    if (!questions.length) return;
    setSecondsRemaining(questions[currentIndex].durationSeconds || 300);
  }, [currentIndex, questions]);

  const submitAssignment = () => setSubmitted(true);
  const reviewAssignment = () => {
    setSubmitted(false);
    if (secondsRemaining === 0) setSecondsRemaining(questions[currentIndex].durationSeconds || 300);
  };

  const changeQuestion = (index) => {
    setCurrentIndex(index);
    setSecondsRemaining(questions[index].durationSeconds || 300);
  };

  if (loading) return <main className="assignment-page"><div className="assignment-loading">Loading assignment...</div></main>;
  if (error) return <main className="assignment-page"><div className="assignment-error">{error}</div></main>;
  if (!questions.length) return (
    <main className="assignment-page">
      <div className="assignment-result">
        <h2>No active questions</h2>
        <p>This assignment does not contain any published questions yet.</p>
        <Link className="assignment-button" to="/">Back to home</Link>
      </div>
    </main>
  );

  const current = questions[currentIndex];
  const currentOptions = normalizeOptions(current);
  const currentAnswer = answers[current.id];

  const selectAnswer = (key) => {
    setAnswers((currentAnswers) => ({ ...currentAnswers, [current.id]: key }));
  };

  if (submitted) {
    const score = questions.reduce((total, question) => total + (answers[question.id] === question.answer ? 1 : 0), 0);
    const answeredCount = Object.keys(answers).length;

    return (
      <main className="assignment-page">
        <div className="assignment-result">
          <h2>Assignment submitted</h2>
          <p><strong>Score:</strong> {score} / {questions.length}</p>
          <p><strong>Answered:</strong> {answeredCount} / {questions.length}</p>
          <div className="assignment-actions">
            <button className="assignment-button secondary" type="button" onClick={reviewAssignment}>Review answers</button>
            <Link className="assignment-button" to="/">Back to home</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="assignment-page">
      <div className="assignment-layout">
        <aside className="assignment-palette">
          <h3>Question palette</h3>
          <div className="assignment-grid">
            {questions.map((question, index) => (
              <button
                key={question.id || question._id}
                type="button"
                className={`assignment-nav-item ${index === currentIndex ? 'active' : ''} ${answers[question.id] ? 'answered' : ''}`}
                onClick={() => changeQuestion(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </aside>

        <section className="assignment-main">
          <header className="assignment-header">
            <h2>Question {currentIndex + 1} / {questions.length}</h2>
            <div className="assignment-timer-container">
              <div className="assignment-timer-bar" style={{ width: `${(secondsRemaining / (current.durationSeconds || 300)) * 100}%` }} />
              <span className="assignment-timer-time">{Math.floor(secondsRemaining / 60)}:{String(secondsRemaining % 60).padStart(2, '0')}</span>
            </div>
          </header>

          <div className="assignment-content">
            {current.type === 'text' ? (
              <h3 className="assignment-prompt">{current.name}</h3>
            ) : (
              <>
                {current.name && <h3 className="assignment-prompt">{current.name}</h3>}
                {(current.imageData || current.imageUrl) && !failedImages.has(current.id) && (
                  <img
                    className="assignment-image"
                    src={current.imageData || current.imageUrl}
                    alt={`Question ${currentIndex + 1}`}
                    onError={() => setFailedImages((ids) => new Set(ids).add(current.id))}
                  />
                )}
                {failedImages.has(current.id) && (
                  <p className="assignment-image-error">Question image could not be loaded</p>
                )}
              </>
            )}

            <div className="assignment-options">
              {currentOptions.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`assignment-option ${currentAnswer === option.key ? 'selected' : ''}`}
                  onClick={() => selectAnswer(option.key)}
                >
                  <span className="assignment-option-key">{option.key}</span>
                  <span>{option.text || option.key}</span>
                </button>
              ))}
            </div>

            <div className="assignment-navigation">
              <button
                className="assignment-button secondary"
                type="button"
                disabled={currentIndex === 0}
                onClick={() => changeQuestion(currentIndex - 1)}
              >
                Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button className="assignment-button" type="button" onClick={() => changeQuestion(currentIndex + 1)}>
                  Next
                </button>
              ) : (
                <button className="assignment-button" type="button" onClick={submitAssignment}>
                  Submit assignment
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AssignmentPage;
