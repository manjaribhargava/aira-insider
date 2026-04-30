import { useState } from 'react'
import Starfield from '../components/Starfield'
import { useApp } from '../context/AppContext'

export default function CompleteProfile() {
  const { sessionEmail, completeProfile, signOut } = useApp()
  const [form, setForm] = useState({ firstName: '', lastName: '', jobTitle: '', why: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.firstName.trim()) errs.firstName = 'Required'
    if (!form.lastName.trim()) errs.lastName = 'Required'
    if (!form.jobTitle.trim()) errs.jobTitle = 'Required'
    if (form.why.trim().length < 30) errs.why = 'Please write at least 30 characters'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    setLoading(true)
    try {
      await completeProfile(form)
      // Context will re-fetch /me and the router will redirect automatically
    } catch {
      // error toast already surfaced by context
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(p => ({ ...p, [field]: e.target.value }))
    if (errors[field]) setErrors(p => ({ ...p, [field]: '' }))
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    color: 'var(--text-primary)',
    fontFamily: 'Inter, sans-serif', fontSize: 14,
    outline: 'none', transition: 'border-color 0.15s',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600,
    color: 'var(--text-secondary)', marginBottom: 6, letterSpacing: '0.02em',
  }

  const errorStyle: React.CSSProperties = {
    fontSize: 12, color: 'var(--ruby)', marginTop: 4,
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', background: '#000', padding: 24,
    }}>
      <Starfield />
      <form
        onSubmit={handleSubmit}
        style={{
          position: 'relative', zIndex: 1,
          width: '100%', maxWidth: 500, padding: '40px 36px',
          background: 'rgba(8,4,20,0.8)', backdropFilter: 'blur(20px)',
          borderRadius: 20, border: '1px solid rgba(168,136,224,0.3)',
          boxShadow: '0 0 60px rgba(168,136,224,0.15)',
        }}
      >
        <h1 style={{
          fontFamily: 'Orbitron, monospace', fontSize: 24, fontWeight: 800,
          color: 'var(--text-primary)', margin: '0 0 6px',
        }}>
          Complete Your Profile
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: '0 0 24px' }}>
          Signed in as <span style={{ color: 'var(--amethyst)', fontFamily: 'Orbitron, monospace' }}>{sessionEmail}</span>{' '}
          <button type="button" onClick={signOut} style={{
            background: 'none', border: 'none', color: 'var(--text-muted)',
            fontSize: 12, cursor: 'pointer', textDecoration: 'underline', padding: 0,
          }}>
            (wrong account? sign out)
          </button>
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>First Name</label>
            <input type="text" value={form.firstName} onChange={updateField('firstName')} style={inputStyle} />
            {errors.firstName && <div style={errorStyle}>{errors.firstName}</div>}
          </div>
          <div>
            <label style={labelStyle}>Last Name</label>
            <input type="text" value={form.lastName} onChange={updateField('lastName')} style={inputStyle} />
            {errors.lastName && <div style={errorStyle}>{errors.lastName}</div>}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Role / Job Title</label>
          <input type="text" value={form.jobTitle} onChange={updateField('jobTitle')} placeholder="e.g. Product Manager" style={inputStyle} />
          {errors.jobTitle && <div style={errorStyle}>{errors.jobTitle}</div>}
        </div>

        <div style={{ marginBottom: 22 }}>
          <label style={labelStyle}>Why do you want to join aiRA Insider?</label>
          <textarea
            value={form.why}
            onChange={updateField('why')}
            rows={4}
            placeholder="Tell us what you hope to get out of the program..."
            style={{ ...inputStyle, resize: 'vertical', minHeight: 90, fontFamily: 'Inter, sans-serif' }}
          />
          {errors.why && <div style={errorStyle}>{errors.why}</div>}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '14px',
            background: 'linear-gradient(135deg, var(--amethyst), rgba(168,136,224,0.7))',
            color: '#000', border: 'none', borderRadius: 10,
            fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 800, letterSpacing: '0.06em',
            cursor: loading ? 'wait' : 'pointer',
            opacity: loading ? 0.7 : 1, transition: 'all 0.2s',
            boxShadow: '0 0 20px rgba(168,136,224,0.35)',
          }}
        >
          {loading ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
        </button>
      </form>
    </div>
  )
}
