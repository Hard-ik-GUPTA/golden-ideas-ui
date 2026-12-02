import React from 'react';
import { submissionAPI } from '../services/api';

const ConfirmModal = ({ setSubmitState, setSubmitConfirmState, userDetails, data = [], timeRemainingSeconds = 0 }) => {

  const submitForm = async (e) => {
    e.preventDefault();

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
        timeRemainingSeconds,
      });
      sessionStorage.removeItem('quizSelections');
      sessionStorage.removeItem('quizUserDetails');
      setSubmitState(false);
      setSubmitConfirmState(false);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <>
      <div className='modal-overlay'>
        <div className='confirmModal'>
          <h3>Are you sure you want to submit the test ?</h3>
          <p>
            <button onClick={submitForm} className='confirmModalBtn'>Yes</button>
            <button onClick={() => setSubmitState(false)} className='confirmModalBtn'>No</button>
          </p>
        </div>
      </div>
    </>
  );
};

export default ConfirmModal;