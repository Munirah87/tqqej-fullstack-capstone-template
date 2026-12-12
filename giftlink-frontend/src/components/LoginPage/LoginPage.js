import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { setIsLoggedIn, setUserName } = useAppContext();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'Authorization': 'Bearer' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('auth-token', data.token);
      sessionStorage.setItem('email', data.email);
      sessionStorage.setItem('name', data.name);
      setIsLoggedIn(true);
      setUserName(data.name);
      navigate('/');
    } catch (error) { setMessage(error.message); }
  };

  return <main className="container py-5"><h1>Log in</h1><form onSubmit={handleSubmit}>
    <input className="form-control my-2" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
    <input className="form-control my-2" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
    <button className="btn btn-primary" type="submit">Log in</button></form><p>{message}</p><Link to="/app/register">Create account</Link></main>;
}
