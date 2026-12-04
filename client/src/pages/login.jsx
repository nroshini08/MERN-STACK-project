import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const [reg, setReg] = useState(false); const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const submit = async e => {
    e.preventDefault();
    try { const { data } = await api.post(reg ? '/auth/register' : '/auth/login', f); login(data); nav('/'); }
    catch (x) { setErr(x.response?.data?.message || 'Could not sign in'); }
  };
  const input = (k, ph, type = 'text') => <input required type={type} placeholder={ph} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} className="w-full rounded-xl border p-3" />;
  return (
    <main className="mx-auto max-w-sm px-5 py-16">
      <h1 className="mb-6 font-serif text-4xl">{reg ? 'Create account' : 'Welcome back'}</h1>
      <form onSubmit={submit} className="space-y-3">
        {reg && input('name', 'Full name')}{input('email', 'Email', 'email')}{input('password', 'Password', 'password')}
        {err && <p className="text-sm text-rose">{err}</p>}
        <button className="btn-primary w-full">{reg ? 'Sign up' : 'Log in'}</button>
      </form>
      <button onClick={() => setReg(!reg)} className="mt-4 text-sm text-muted">{reg ? 'Already have an account? Log in' : 'New here? Create an account'}</button>
    </main>
  );
}