import './App.css';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useActionState, useState } from 'react';

// Vi skapar en separat komponent för knappen för att kunna använda "hooks"
function LoginButton({ onLoginSuccess }) {
  const login = useGoogleLogin({
    onSuccess: (codeResponse) => {
      const {code} = codeResponse;
      axios
        .post('http://localhost:4000/api/create-tokens', { code })
        .then(response => {
          console.log('Tokens received from backend:', response.data);
          onLoginSuccess(); // Anropa funktionen som ändrar state i App.js
          // Här kan du spara tokens i state eller localStorage för senare användning
        })
        .catch(error => {
          console.error('Error exchanging code for tokens:', error);
        });
      // Här skickar du codeResponse.code till din backend med Axios
    },
    flow: 'auth-code', // Detta är viktigt för att få en kod som fungerar med Calendar API
    scope: 'openid profile email https://www.googleapis.com/auth/calendar',
  });

  return (
    <button onClick={() => login()}>
      Sign in & authorize Calendar
    </button>
  );
}

function App() {

  const [summary, setSummary] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [startDateTime, setStartDateTime] = useState('')
  const [endDateTime, setEndDateTime] = useState('')
  const [signedIn, setSignedIn] = useState(false)

   const handleSubmit = (e) => {
    e.preventDefault()
    //console.log( summary, description, location, startDateTime, endDateTime )
    axios.post('http://localhost:4000/api/create-event', {
      summary,
      description,
      location,
      startDateTime,
      endDateTime
    })
    .then(response => 
      alert('Event skapat!'))
  
    .catch(error => 
      console.error('Fel:', error));
  }

  return (
    // Ersätt med ditt eget Client ID
    <GoogleOAuthProvider clientId="826145294431-vdu9orjur1fnevi8ouh5ocfl5v9f0v1r.apps.googleusercontent.com">
      <div className='App'>
        <h1>Google Calendar API</h1>
        
        {!signedIn ? 
        (<div style={{ marginTop: '20px' }}>
          {/* Vi skickar med funktionen här */}
          <LoginButton onLoginSuccess={() => setSignedIn(true)} />
        </div>
        ) : (
        <div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="summary">Event Summary:</label>
            <br/>
            <input 
            type="text" 
            id="summary" 
            value={summary} 
            onChange={e => setSummary(e.target.value)} />
            <br/>
            <label htmlFor="description">Description:</label>
            <br/>
            <input 
            type="text" 
            id="description" 
            value={description} 
            onChange={e => setDescription(e.target.value)} />
            <br/>
            <label htmlFor="location">Location:</label>
            <br/>
            <input 
            type="text" 
            id="location" 
            value={location} onChange={e => setLocation(e.target.value)} />
            <br/>
            <label htmlFor="startDateTime">Start Date & Time:</label>
            <br/>
            <input 
            type="datetime-local" 
            id="startDateTime" 
            value={startDateTime} 
            onChange={e => setStartDateTime(e.target.value)} />
            <br/>
            <label htmlFor="endDateTime">End Date & Time:</label>
            <br/>
            <input 
            type="datetime-local" 
            id="endDateTime" 
            value={endDateTime} 
            onChange={e => setEndDateTime(e.target.value)} />
            <br/>
            <button type="submit">Create Event</button>
          </form>
        </div>
        )}
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;