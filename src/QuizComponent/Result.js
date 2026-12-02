import React, { useState } from 'react';
import Reviewquiz from '../ReviewQuiz/Reviewquiz';

const Result = ({ userDetails, data }) => {
  const [reviewState, setReviewState] = useState(false);

  return (
    <>
      <div className='result-container'>
        <h3>You Scored : <span className='marksText'>{userDetails?.marks || 0} / {data.length * 4} </span>Marks</h3>
        <button onClick={() => setReviewState(true)} className='reviewTestBtn'>Review Test</button>
      </div>
      {reviewState ? <Reviewquiz data={data} /> : null}
    </>
  );
};

export default Result;