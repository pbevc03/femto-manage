import { useState } from 'react'
import { assignMentor, findAdminAccount, type AdminAccount } from '../../api/admin'
import { JournalError } from '../../api/activities'
import styles from './MentorAssignmentScreen.module.css'

export default function MentorAssignmentScreen() {
  const [email, setEmail] = useState('')
  const [account, setAccount] = useState<AdminAccount | null>(null)
  const [searched, setSearched] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function search(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setSearched(false)
    setAccount(null)
    setConfirming(false)
    setMessage('')
    setError('')
    try {
      const result = await findAdminAccount(email)
      setAccount(result.account)
      setSearched(true)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Računa ni bilo mogoče poiskati.')
    } finally { setBusy(false) }
  }

  async function confirmAssignment() {
    if (!account || busy) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await assignMentor(account.email)
      setAccount(result.account)
      setConfirming(false)
      setMessage(result.changed
        ? 'Vloga mentorja je dodeljena. Uporabniku bo mentorski pregled na voljo ob naslednji prijavi.'
        : 'Račun že ima vlogo mentorja.')
    } catch (failure) {
      const detail = failure instanceof JournalError ? failure.message : failure instanceof Error ? failure.message : ''
      setError(detail || 'Vloge mentorja ni bilo mogoče dodeliti.')
    } finally { setBusy(false) }
  }

  return <section>
    <div className="head"><div><label className="eyebrow">SKRBNIŠKA ORODJA</label><h1>Dodelitev mentorja<span>.</span></h1>
      <p>Najdi obstoječi račun po celotnem e-poštnem naslovu. Dnevnik in osebni podatki niso prikazani.</p></div></div>
    <form className={`panel form ${styles.search}`} onSubmit={event => void search(event)}>
      <label className="field"><span>E-poštni naslov računa</span><input type="email" autoComplete="off" required maxLength={254}
        value={email} onChange={event => setEmail(event.target.value)} disabled={busy} /></label>
      <button className="primary" disabled={busy}>{busy ? 'Iščem …' : 'Poišči račun'}</button>
    </form>
    {searched && !account && <p className="panel" role="status">Za ta e-poštni naslov ni zadetkov.</p>}
    {account && <section className={`panel form ${styles.result}`} aria-label="Najdeni račun">
      <h2>Najdeni račun</h2>
      <dl><div><dt>E-pošta</dt><dd>{account.email}</dd></div><div><dt>Trenutna vloga</dt><dd>{account.role}</dd></div></dl>
      {account.role === 'USER' && !confirming && <button className="outline" onClick={() => setConfirming(true)} disabled={busy}>Dodeli vlogo mentorja</button>}
      {confirming && <div className={styles.confirm} role="group" aria-label="Potrditev dodelitve mentorja">
        <p>Računu <strong>{account.email}</strong> bo dodeljena vloga mentorja. Nadaljuj?</p>
        <div className="row"><button className="outline" onClick={() => setConfirming(false)} disabled={busy}>Prekliči</button>
          <button className="primary" onClick={() => void confirmAssignment()} disabled={busy}>{busy ? 'Dodeljujem …' : 'Potrdi dodelitev'}</button></div>
      </div>}
      {account.role === 'MENTOR' && <p>Ta račun že ima vlogo mentorja.</p>}
      {account.role === 'ADMIN' && <p>Skrbniškega računa ni mogoče spremeniti v mentorja.</p>}
    </section>}
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
  </section>
}
