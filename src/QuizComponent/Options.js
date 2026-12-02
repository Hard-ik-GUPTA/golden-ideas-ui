import React from 'react';

const Options = ({ data, questionState, setQuestionState, onSelectionChange }) => {
    const selectedButtonStyle = {
        backgroundColor: 'initial',
        backgroundImage: 'linear-gradient(-180deg, #00D775, #00BD68)',
    };

    const options = Array.isArray(questionState.options) && questionState.options.length === 4
        ? questionState.options
        : ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key }));

    const saveOption = (key) => {
        const questionIndex = data.findIndex((question) => question.id === questionState.id);
        if (questionIndex === -1) return;

        data[questionIndex].selected =
            data[questionIndex].selected?.value === key ? 'x' : { value: key };

        onSelectionChange?.(
            questionState.id,
            data[questionIndex].selected === 'x' ? 'x' : key
        );
    };

    return (
        <div className='optionContainerGrid'>
            {options.map((option) => {
                const key = typeof option === 'string' ? option : option.key;
                const selected = data.find((question) => question.id === questionState.id)?.selected;

                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => saveOption(key)}
                        style={selected?.value === key ? selectedButtonStyle : undefined}
                    >
                        <span className="quiz-option-key">{key}</span>
                        <span>{typeof option === 'string' ? option : (option.text || option.key)}</span>
                    </button>
                );
            })}
        </div>
    );
};

export default Options;
