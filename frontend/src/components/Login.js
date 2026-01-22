import React, {useState} from 'react'
import api from '../api'
import {useNavigate} from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      const res = await api.post('/api/auth/login', {email, password})
      localStorage.setItem('token', res.data.token)
      alert('Logged in')
      nav('/')
    }catch(err){
      alert(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div>
          <label>Email</label><br/>
          <input value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label>Password</label><br/>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <div style={{marginTop:8}}>
          <button type="submit">Login</button>
        </div>
      </form>
    </div>
  )
}
