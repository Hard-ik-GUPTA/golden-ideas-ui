import React, { useEffect, useState } from 'react';
import AdminQuestionManager from './AdminQuestionManager';
import { settingsAPI } from '../services/api';

const QuizAdminPage = () => {
  const [durationMinutes, setDurationMinutes] = useState(90);

  useEffect(() => {
    settingsAPI.getQuiz().then((response) => {
      setDurationMinutes(Math.max(1, Math.round((response.data.data.durationSeconds || 5400) / 60)));
    }).catch(() => {});
  }, []);

  const saveDuration = async () => {
    await settingsAPI.updateQuiz(durationMinutes * 60);
  };

  return (
    <>
      <div style={{ maxWidth: '1200px', margin: '16px auto 0', padding: '0 24px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          Test duration (minutes)
          <input type="number" min="1" max="1440" value={durationMinutes} onChange={(event) => setDurationMinutes(Number(event.target.value))} />
          <button type="button" className="admin-button" onClick={saveDuration}>Save duration</button>
        </label>
      </div>
      <AdminQuestionManager kind="quiz" />
    </>
  );
};

export default QuizAdminPage;
