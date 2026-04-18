import {React,useState} from 'react'
import Signup from './Signup'

const Login = () => {
    const [showSignup, setShowSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

  if (showSignup) 
  {
    return <Signup />
  }

  const handleLogin = () => 
  {
    const data = 
    {
      email,
      password
    };
    localStorage.setItem('token', JSON.stringify(data)); 

    setEmail('')
        setPassword('')

  };

  return (
    <>
        <input type="text" value={email}  onChange={(e) => setEmail(e.target.value)} placeholder='Enter email'></input>
        <input type="text" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)}></input>
        <button onClick={handleLogin}>Login</button>
        <button onClick={() => setShowSignup(true)}>Signup</button>
    </>
  )
}

export default Login