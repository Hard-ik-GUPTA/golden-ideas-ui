import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import mainlogo from '../QuizComponent/planB-logo.png';



const Form = ({ userDetails, setUserDetails }) => {

    const navigate = useNavigate();


    const saveUserData = (e) => {
        e.preventDefault();

        const valid = userDetails.name !== '' &&
            userDetails.phoneNo !== '' &&
            userDetails.phoneNo.length === 10;

        if (valid) {
            sessionStorage.setItem('quizUserDetails', JSON.stringify(userDetails));
            navigate('/quiz', { replace: false });
        }
    }

    let name, value;
    const getUserData = (e) => {
        name = e.target.name;
        value = e.target.value;

        setUserDetails({ ...userDetails, [name]: value })

    }
    return (
        <>
            <div className='detailsInputForm '>
                <div className='inputFormHeader'>
                    <h2>Ellipse  and Hyperbola </h2>
                    <img className="logo-image" src={mainlogo} alt="Plan B" />
                </div>

                <div className="inputContainer">
                    <div className='instructions'>
                        <h2>Test Instructions</h2>
                        <ul>
                            <li>This test is of 1Hr 30Mins, it will be submitted automatically after time expires. </li>
                            <li>This test loads quiz questions from the application. Maximum marks depend on the number of active quiz questions.</li>
                            <li>-1 for <span style={{textDecoration:"underline"}}>incorrect answer.</span></li>
                            <li>You can navigate through the questions using arrows or the navigation list.</li>
                            <li style={{color:"red"}}>Do not refresh the page during test.</li>
                        </ul>
                    </div>

                    <form className="inputFormContainer" onSubmit={saveUserData}>
                        <div className="formGridContainer">
                            <h4 className='formGridItem'> Name </h4>
                            <h3>
                                <input type="text" name="name" value={userDetails.name} onChange={getUserData} placeholder="Name"></input>
                                {
                                    (userDetails.name === "") &&
                                    <span className='cumpulsaryField'>*</span>


                                }
                            </h3>
                            <h4 className='formGridItem'>  Phone No. </h4>
                            <h3>
                                <input type="text" name="phoneNo" value={userDetails.phoneNo} onChange={getUserData} placeholder="Phone Number"></input>
                                {
                                    (userDetails.phoneNo === "" || userDetails.phoneNo.length !== 10) &&
                                    < span className='cumpulsaryField'>*</span>

                                }
                            </h3>
                            {
                                ((userDetails.name === "") || (userDetails.phoneNo === "" || userDetails.phoneNo.length !== 10)) ?

                                    <h5 className='cumpulsaryField gridItemAlert'>*Cumpulsary Fields</h5> : null

                            }
                        </div>

                        <div className="test-action-buttons">
                            <button className="startTestBtn" type='submit'>Start Test</button>
                            <Link className="assignment-entry-btn" to="/assignment">Open Assignment</Link>
                        </div>
                    </form>
                </div>
            </div >
        </>
    )
}

export default Form