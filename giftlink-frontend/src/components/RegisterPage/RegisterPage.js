import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');
      setMessage('Registration successful. Please log in.');
      navigate('/app/login');
    } catch (error) { setMessage(error.message); }
  };

  return <main className="container py-5"><h1>Create account</h1><form onSubmit={handleSubmit}>
    <input className="form-control my-2" name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
    <input className="form-control my-2" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
    <input className="form-control my-2" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
    <button className="btn btn-primary" type="submit">Register</button></form><p>{message}</p><Link to="/app/login">Log in</Link></main>;
}
