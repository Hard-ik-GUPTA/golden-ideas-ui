import React from 'react';

const OptionsTemplate = ({ data, questionState, setQuestionState }) => {

    const correctOptionStyle = {
        backgroundColor: "initial",
        backgroundImage: "linear-gradient(-180deg, #00D775, #00BD68)",

    }
    const wrongOptionStyle = {
        background: "rgb(255,0,0)",
        backgroundImage: "rgb(255,0,0)"

    }
    const optionsArrayState = ['A', 'B', 'C', 'D'];

    const currentQuestion = data.find((question) => question.id === questionState.id);

    if (!currentQuestion) return null;

    return (
        <>
            <div className='optionContainerGrid'>
                {optionsArrayState.map((value) => {
                    if (value === currentQuestion.selected.value)
                        return <button key={value} style={correctOptionStyle} >{value}</button>

                    else if (value === currentQuestion.selected?.value)
                        return (<button key={value} style={wrongOptionStyle}  >{value}</button>)

                    else
                        return (<button key={value}   >{value}</button>)



                })}


            </div>
        </>
    );
};

export default OptionsTemplate;
