import React, { useState, useEffect, useCallback } from 'react';
import { questionAPI, settingsAPI, submissionAPI } from '../services/api';

import NavGrid from './NavGrid';
import Main from './Main';
import ConfirmModal from './ConfirmModal';
import Result from './Result';
import TimeEndModal from './TimeEndModal';

const Quiz = () => {
  const savedUserDetails = JSON.parse(sessionStorage.getItem('quizUserDetails') || '{}');
  const [savedSelections] = useState(() => JSON.parse(sessionStorage.getItem('quizSelections') || '{}'));
  const [savedTimer] = useState(() => parseInt(sessionStorage.getItem('quizTimer') || '0', 10));
  const [savedQuestionIndex] = useState(() => parseInt(sessionStorage.getItem('quizQuestionIndex') || '0', 10));

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [questionState, setQuestionState] = useState(null);
  const [submitState, setSubmitState] = useState(false);
  const [submitConfirmState, setSubmitConfirmState] = useState(true);
  const [timer, setTimer] = useState(savedTimer > 0 ? savedTimer : 5400);
  const [totalDuration, setTotalDuration] = useState(5400);
  const [timeEndState, setTimeEndState] = useState(false);
  const [userDetails, setUserDetails] = useState({
    name: savedUserDetails.name || '',
    phoneNo: savedUserDetails.phoneNo || '',
    marks: 0
  });

  useEffect(() => {
    let active = true;

    const loadQuiz = async () => {
      try {
        const response = await questionAPI.getQuiz();
        const questions = (response.data.data || []).map((question) => ({
          ...question,
          img: question.imageData || question.imageUrl || '',
          selected: savedSelections[question.id] ? { value: savedSelections[question.id] } : 'x',
        }));

        if (active) {
          setData(questions);
          // Restore question index from sessionStorage if valid
          const restoredIndex = Math.min(savedQuestionIndex, questions.length - 1);
          setQuestionState(questions[restoredIndex] || null);
        }
      } catch (error) {
        console.error('Could not load quiz questions:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadQuiz();
    return () => { active = false; };
  }, [savedQuestionIndex, savedSelections]);

  useEffect(() => {
    settingsAPI.getQuiz().then((response) => {
      const duration = response.data.data.durationSeconds || 5400;
      setTotalDuration(duration);
      // Only set timer from API if no saved timer exists
      const savedTimer = parseInt(sessionStorage.getItem('quizTimer') || '0', 10);
      if (savedTimer <= 0) {
        setTimer(duration);
      }
    }).catch(() => {});
  }, []);

  const calculateMarks = useCallback(() => {
    const answered = data.filter((question) => question.selected !== 'x');
    setUserDetails((current) => ({ ...current, marks: answered.length }));
  }, [data]);

  useEffect(() => {
    calculateMarks();
  }, [calculateMarks, timer]);

  useEffect(() => {
    if (loading || timeEndState || data.length === 0) return undefined;

    const timerId = window.setInterval(() => {
      setTimer((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timerId);
          setTimeEndState(true);
          sessionStorage.removeItem('quizTimer');
          return 0;
        }
        // Save timer to sessionStorage every second
        sessionStorage.setItem('quizTimer', String(seconds - 1));
        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [loading, timeEndState, data.length]);

  const showResult = () => {
    sessionStorage.removeItem('quizSelections');
    sessionStorage.removeItem('quizUserDetails');
    sessionStorage.removeItem('quizTimer');
    sessionStorage.removeItem('quizQuestionIndex');
    setSubmitState(false);
    setSubmitConfirmState(false);
  };

  const submitForm = async () => {
    try {
      const savedDetails = JSON.parse(sessionStorage.getItem('quizUserDetails') || '{}');
      const studentName = savedDetails.name || userDetails.name;
      const phoneNumber = savedDetails.phoneNo || userDetails.phoneNo;

      const answers = data.map((question) => ({
        questionId: question.id,
        selectedAnswer: question.selected?.value || null,
      }));

      await submissionAPI.create({
        studentName,
        phoneNumber,
        testType: 'quiz',
        score: userDetails.marks,
        maximumScore: data.length * 4,
        totalQuestions: data.length,
        answers,
        timeRemainingSeconds: timer,
      });

      showResult();
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const saveSelection = (questionId, value) => {
    const currentSelections = JSON.parse(sessionStorage.getItem('quizSelections') || '{}');

    if (value === 'x') delete currentSelections[questionId];
    else currentSelections[questionId] = value;

    sessionStorage.setItem('quizSelections', JSON.stringify(currentSelections));
  };

  // Save current question index to sessionStorage
  useEffect(() => {
    if (questionState && data.length > 0) {
      const currentIndex = data.findIndex(q => q.id === questionState.id);
      if (currentIndex !== -1) {
        sessionStorage.setItem('quizQuestionIndex', String(currentIndex));
      }
    }
  }, [questionState, data]);

  if (loading) return <div className="loading-container"><p>Loading quiz...</p></div>;
  if (data.length === 0) return <div className="loading-container"><p>No active quiz questions</p></div>;

  return (
    <>
      {
        submitConfirmState ?
          <>
            <div className="quiz-container container">
              <section className='navGridSection'>
                <p className='text-heading navGridHeader full-text'>Question Pallete</p>
                <p className='text-heading navGridHeader short-text'>Ques. Nav</p>
                <NavGrid data={data} questionState={questionState} setQuestionState={setQuestionState} />
              </section>
              <section className='questionContainer'>
                <Main data={data} questionState={questionState} setQuestionState={setQuestionState} onSelectionChange={saveSelection} timerRemainingSeconds={timer} timerTotalSeconds={totalDuration} />
              </section>
            </div>
            <div className='submitTest'>
              <button className="submitTestBtn" onClick={() => setSubmitState(true)}>Submit Test</button>
            </div>
          </> :
          <Result userDetails={userDetails} data={data} />
      }

      {submitState ? <ConfirmModal 
        setSubmitState={setSubmitState} 
        setSubmitConfirmState={setSubmitConfirmState}
        userDetails={userDetails}
        data={data}
        timeRemainingSeconds={timer}
      /> : null}

      {submitConfirmState && timeEndState ? <TimeEndModal submitForm={submitForm} setTimeEndState={setTimeEndState} /> : null}
    </>
  );
};

export default Quiz;