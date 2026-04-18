import {useState,React} from 'react'

const Signup = () => {

        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');
        const [username, setusername] = useState('');
    
      const handleLogin = () => 
      {
        const data = 
        {
            username,
          email,
          password
        };
        localStorage.setItem('token', JSON.stringify(data)); 
        setEmail('')
        setusername('')
        setPassword('')
      };
  return (
    <>
      <input type="text" placeholder='username' value={username} onChange={(e) => setusername(e.target.value)}></input>
        <input type="text" value={email}  onChange={(e) => setEmail(e.target.value)} placeholder='Enter email'></input>
        <input type="text" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)}></input>
        <button onClick={handleLogin} >Signup</button>
    </>
  )
}

export default Signup