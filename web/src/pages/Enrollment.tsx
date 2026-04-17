import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Starfield from '../components/Starfield'
import { ArrowLeft, Send, CheckCircle } from 'lucide-react'

const ROLES = [
  'Product Manager', 'Engineering Manager', 'Software Engineer',
  'Data Scientist / Analyst', 'CTO / VP Engineering', 'Sales / BD',
  'Marketing', 'Operations', 'Finance', 'Other',
]

export default function Enrollment() {
  const { submitEnrollment } = useApp()
  const [form, setForm] = useState({ name: '', email: '', org: '', role: '', why: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'
    if (!form.org.trim()) e.org = 'Organization is required'
    if (!form.role) e.role = 'Please select a role'
    if (!form.why.trim()) e.why = 'Please tell us why you want to join'
    else if (form.why.trim().length < 30) e.why = 'Please provide at least 30 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setLoading(true)
    try {
      await submitEnrollment(form)
      setSubmitted(true)
    } catch {
      // error toast already surfaced by AppContext
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }))
    if (errors[field]) setErrors(p => ({ ...p, [field]: undefined }))
  }

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#000' }}>
        <Starfield />
        <div
          style={{
            position: 'relative', zIndex: 1,
            textAlign: 'center', maxWidth: 480, padding: '48px 40px',
            background: 'rgba(8,4,20,0.8)', backdropFilter: 'blur(20px)',
            borderRadius: 20, border: '1px solid rgba(45,144,96,0.3)',
            boxShadow: '0 0 60px rgba(45,144,96,0.15)',
          }}
        >
          <div
            style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'rgba(45,144,96,0.15)',
              border: '1px solid rgba(45,144,96,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 0 30px rgba(45,144,96,0.4)',
            }}
          >
            <CheckCircle size={34} color="var(--emerald)" />
          </div>
          <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: 22, fontWeight: 800, color: 'var(--emerald)', marginBottom: 12 }}>
            Application Submitted!
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 15, marginBottom: 28 }}>
            Welcome to the queue, <strong style={{ color: 'var(--text-primary)' }}>{form.name.split(' ')[0]}</strong>.
            Our admin team will review your application and get back to you shortly.
          </p>
          <div
            style={{
              padding: '14px 18px', borderRadius: 10,
              background: 'rgba(168,136,224,0.08)',
              border: '1px solid rgba(168,136,224,0.2)',
              marginBottom: 28, fontSize: 13, color: 'var(--text-muted)',
            }}
          >
            📧 Confirmation sent to <strong style={{ color: 'var(--amethyst)' }}>{form.email}</strong>
          </div>
          <Link
            to="/dashboard"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 24px', borderRadius: 10,
              background: 'var(--amethyst)', color: '#000',
              fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: 15,
              letterSpacing: '0.05em', textDecoration: 'none',
            }}
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#000', padding: '40px 20px' }}>
      <Starfield />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 560 }}>
        {/* Back link */}
        <Link
          to="/dashboard"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            color: 'var(--text-muted)', fontSize: 13, marginBottom: 24,
            fontFamily: 'Rajdhani, sans-serif', fontWeight: 600,
          }}
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        {/* Card */}
        <div
          style={{
            background: 'rgba(8,4,20,0.85)',
            backdropFilter: 'blur(20px)',
            borderRadius: 20,
            border: '1px solid rgba(168,136,224,0.2)',
            padding: '40px',
            boxShadow: '0 0 60px rgba(168,136,224,0.08)',
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: 32, textAlign: 'center' }}>
            <div
              style={{
                width: 52, height: 52, borderRadius: 14,
                background: 'linear-gradient(135deg, var(--amethyst), var(--sapphire))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
                fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 20, color: '#000',
                boxShadow: '0 0 24px rgba(168,136,224,0.4)',
              }}
            >
              ai
            </div>
            <h1 style={{ fontFamily: 'Orbitron, monospace', fontSize: 20, fontWeight: 800, marginBottom: 8 }}>
              Join aiRA Insider
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6 }}>
              Apply for exclusive access to the aiRA Insider Program and start earning XP.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Field label="Full Name" error={errors.name}>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  style={inputStyle(!!errors.name)}
                />
              </Field>
              <Field label="Work Email" error={errors.email}>
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                  style={inputStyle(!!errors.email)}
                />
              </Field>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Field label="Organization" error={errors.org}>
                <input
                  type="text"
                  placeholder="Your company name"
                  value={form.org}
                  onChange={e => handleChange('org', e.target.value)}
                  style={inputStyle(!!errors.org)}
                />
              </Field>
              <Field label="Role" error={errors.role}>
                <select
                  value={form.role}
                  onChange={e => handleChange('role', e.target.value)}
                  style={{ ...inputStyle(!!errors.role), appearance: 'none' }}
                >
                  <option value="">Select your role</option>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Why do you want to join?" error={errors.why} style={{ marginBottom: 28 }}>
              <textarea
                placeholder="Tell us about your goals with the aiRA Insider Program (min. 30 characters)..."
                value={form.why}
                onChange={e => handleChange('why', e.target.value)}
                rows={4}
                style={{ ...inputStyle(!!errors.why), resize: 'vertical', minHeight: 96 }}
              />
              <div style={{ textAlign: 'right', fontSize: 11, color: form.why.length >= 30 ? 'var(--emerald)' : 'var(--text-muted)', marginTop: 4 }}>
                {form.why.length} chars {form.why.length < 30 ? `(${30 - form.why.length} more)` : '✓'}
              </div>
            </Field>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                padding: '14px',
                borderRadius: 10,
                background: loading ? 'rgba(168,136,224,0.4)' : 'var(--amethyst)',
                border: 'none',
                color: '#000',
                fontFamily: 'Orbitron, monospace',
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: '0.06em',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                boxShadow: loading ? 'none' : '0 0 20px rgba(168,136,224,0.4)',
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: 16, height: 16, border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Submit Application
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder, textarea::placeholder { color: rgba(240,236,255,0.2); }
        select option { background: #0d0818; color: #f0ecff; }
      `}</style>
    </div>
  )
}

function Field({ label, error, children, style }) {
  return (
    <div style={style}>
      <label
        style={{
          display: 'block',
          fontFamily: 'Orbitron, monospace',
          fontSize: 10,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: error ? 'var(--ruby)' : 'var(--text-secondary)',
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      {children}
      {error && (
        <div style={{ fontSize: 11, color: 'var(--ruby)', marginTop: 4 }}>{error}</div>
      )}
    </div>
  )
}

function inputStyle(hasError) {
  return {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 9,
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${hasError ? 'rgba(196,80,112,0.6)' : 'rgba(168,136,224,0.2)'}`,
    color: 'var(--text-primary)',
    fontFamily: 'Rajdhani, sans-serif',
    fontSize: 14,
    fontWeight: 500,
    outline: 'none',
    transition: 'border-color 0.2s',
  }
}
