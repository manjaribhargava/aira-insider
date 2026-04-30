import { useEffect, useState } from 'react'
import Starfield from '../components/Starfield'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Supabase appends ?error=... to the redirect when OAuth fails
    const params = new URLSearchParams(window.location.search)
    const err = params.get('error_description') || params.get('error')
    if (err) setError(err.replace(/_/g, ' '))
  }, [])

  const handleGoogleSignIn = async () => {
    setError(null)
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    }
    // on success, browser is redirected to Google, then back — no further action here
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', background: '#000', padding: 24,
    }}>
      <Starfield />
      <div style={{
        position: 'relative', zIndex: 1, textAlign: 'center',
        maxWidth: 440, padding: '48px 40px',
        background: 'rgba(8,4,20,0.8)', backdropFilter: 'blur(20px)',
        borderRadius: 20, border: '1px solid rgba(168,136,224,0.3)',
        boxShadow: '0 0 60px rgba(168,136,224,0.15)',
      }}>
        {/* Logo */}
        <div style={{
          width: 64, height: 64, borderRadius: 16, margin: '0 auto 20px',
          background: 'linear-gradient(135deg, var(--amethyst), rgba(168,136,224,0.5))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Orbitron, monospace', fontSize: 24, fontWeight: 900, color: '#000',
          boxShadow: '0 0 30px rgba(168,136,224,0.5)',
        }}>
          ai
        </div>

        <h1 style={{
          fontFamily: 'Orbitron, monospace', fontSize: 28, fontWeight: 800,
          color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '0.02em',
        }}>
          aiRA Insider
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 36, lineHeight: 1.5 }}>
          Sign in to access the program
        </p>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          style={{
            width: '100%', padding: '14px 20px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            background: '#fff', color: '#1f1f1f',
            border: 'none', borderRadius: 10,
            fontFamily: 'Inter, sans-serif', fontSize: 15, fontWeight: 600,
            cursor: loading ? 'wait' : 'pointer',
            opacity: loading ? 0.7 : 1,
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => !loading && (e.currentTarget.style.transform = 'translateY(-1px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
        >
          {/* Google "G" logo */}
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
            <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
            <path fill="#FBBC05" d="M11.69 28.18c-.44-1.32-.69-2.73-.69-4.18s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"/>
            <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.42 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/>
          </svg>
          {loading ? 'Redirecting…' : 'Continue with Google'}
        </button>

        <p style={{
          marginTop: 24, fontSize: 12, color: 'var(--text-muted)',
          letterSpacing: '0.04em', lineHeight: 1.6,
        }}>
          Only <span style={{ color: 'var(--amethyst)', fontFamily: 'Orbitron, monospace' }}>@capillarytech.com</span> emails are allowed.
        </p>

        {error && (
          <div style={{
            marginTop: 20, padding: '12px 14px', borderRadius: 8,
            background: 'rgba(196,80,112,0.12)', border: '1px solid rgba(196,80,112,0.3)',
            color: 'var(--ruby)', fontSize: 13, textAlign: 'left',
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )
}
