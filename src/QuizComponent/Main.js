import React from 'react';
import { BsFillArrowLeftCircleFill, BsFillArrowRightCircleFill } from 'react-icons/bs';

import Options from './Options';
import mainlogo from './planB-logo.png';
import TimerComponent from './TimerComponent';


const Main = ({ data, questionState, setQuestionState, onSelectionChange, timerRemainingSeconds, timerTotalSeconds }) => {

    const imgArray = data
        .filter((question) => question.type !== 'text' && (question.imageData || question.imageUrl || question.img))
        .map((question) => question.imageData || question.imageUrl || question.img);

    const changeQuestionState = (offset) => {
        const currentIndex = data.findIndex((question) => question.id === questionState.id);
        const nextIndex = (currentIndex + offset + data.length) % data.length;
        setQuestionState(data[nextIndex]);
    };
    return (
        <>
            <div className='questionHeader'>
                <p className='text-heading'>
                    Question : {`${data.findIndex((question) => question.id === questionState.id) + 1} / ${data.length}`}
                </p>
                <img className="logo-image" src={mainlogo} alt="Plan B" />
            </div>
            <div className="quiz-progress-toolbar">
                <TimerComponent remainingSeconds={timerRemainingSeconds} totalSeconds={timerTotalSeconds} />
            </div>
            <section className='questionNavContainer'>


                <div className="questionImgContainer">
                {questionState.type === 'text' ? (
                    <div className="quiz-text-question">
                        <h2>{questionState.name}</h2>
                    </div>
                ) : questionState.imageData || questionState.imageUrl || questionState.img ? (
                    <img
                        className="questionImg"
                        src={questionState.imageData || questionState.imageUrl || questionState.img}
                        alt={`Question ${questionState.id}`}
                    />
                ) : (
                    <div className="quiz-text-question">
                        <h2>{questionState.name || 'Question image unavailable'}</h2>
                    </div>
                )}
                </div>

            </section>
            <div className='questionBottomStack'>
            <div className='navArrowContainer'>
                <BsFillArrowLeftCircleFill className='arrows' onClick={() => changeQuestionState(-1)} />
                <BsFillArrowRightCircleFill className='arrows' onClick={() => changeQuestionState(1)} />
            </div>
            <div className="answerContainer">
                <Options data={data} questionState={questionState} setQuestionState={setQuestionState} onSelectionChange={onSelectionChange} />
            </div>
            </div>

            <div className='hidden'>
                {imgArray.map((value,index) => {
                    return <img key={index} src={value} alt="" />
                })}
            </div>

        </>
    );
};

export default Main;
