import React, { useState } from 'react';
import Form from './FormComponent/Form';
import { useAuth } from './context/AuthContext';

const Home = () => {
  const { user } = useAuth();
  
  const [userDetails, setUserDetails] = useState({
    name: "",
    phoneNo: "",
    marks: ""
  });

  return (
    <>
      <Form 
        userDetails={userDetails} 
        setUserDetails={setUserDetails}
        user={user}
      />
    </>
  );
};

export default Home;