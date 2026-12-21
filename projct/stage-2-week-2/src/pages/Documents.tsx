import { useState } from 'react'
import Chips from '../components/Chips'
import { logRun } from '../lib/audit'
import type { Session } from '../lib/auth'
import { detect } from '../lib/detector'
import { validateFile } from '../lib/ingest'
import { mask, tokenize, type Vault } from '../lib/masker'
import { riskOf } from '../lib/pipeline'
import { actionMap, activeRules, canView, loadPolicy } from '../lib/policy'

interface Doc {
  name: string
  error?: string
  masked: string
  vault: Vault
  found: number
  leaked: number
  risk: string
}

const SAMPLE = `CUSTOMER SUPPORT RECORD
Ticket: 48213

Customer name: Ravi Kumar
Email: ravi.kumar@acme.in
Phone: +91 98765 43210
Alternate contact: Anita Sharma, +91 91234 56789

Aadhaar: 2345 6789 0123
PAN: ABCDE1234F
Refund to card 4111 1111 1111 1111.
Billing service key: sk-test9f8a7b6c5d4e3f2a1b

The customer was charged twice for the same order and asks for a refund.`

export default function Documents({ session }: { session: Session }) {
  const [docs, setDocs] = useState<Doc[]>([])
  const [current, setCurrent] = useState<Doc | null>(null)
  const [over, setOver] = useState(false)

  function scan(name: string, text: string) {
    const policy = loadPolicy()
    const entities = detect(text, activeRules(policy))
    const vault: Vault = {}
    const masked = mask(text, entities, actionMap(policy), {}, vault)
    const leaked = entities.filter((e) => masked.includes(e.value)).length
    const doc: Doc = { name, masked, vault, found: entities.length, leaked, risk: riskOf(entities) }
    logRun('File: ' + name, session.u, session.r, entities, leaked, doc.risk)
    setDocs((d) => [doc, ...d])
    setCurrent(doc)
  }

  async function addFiles(list: FileList | null) {
    for (const file of Array.from(list ?? [])) {
      const error = validateFile(file.name, file.size)
      if (error) setDocs((d) => [{ name: file.name, error, masked: '', vault: {}, found: 0, leaked: 0, risk: '-' }, ...d])
      else scan(file.name, (await file.text()).slice(0, 50_000))
    }
  }

  function download(doc: Doc) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([doc.masked], { type: 'text/plain' }))
    a.download = 'masked-' + doc.name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const policy = loadPolicy()
  return (
    <>
      <div className="card">
        <h4>Upload documents</h4>
        <input id="file" className="file-input" type="file" multiple onChange={(e) => { void addFiles(e.target.files); e.target.value = '' }} />
        <label
          htmlFor="file"
          className={'drop' + (over ? ' over' : '')}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void addFiles(e.dataTransfer.files) }}
        >
          <b>Drop files here or click to choose</b>
          <small>.txt .md .csv .json .log · max 1 MB each</small>
        </label>
        <div className="row"><button className="g sm" onClick={() => scan('sample_support_record.txt', SAMPLE)}>Use sample document</button></div>
      </div>
      <div className="card">
        <h4>Files</h4>
        <table>
          <thead><tr><th>File</th><th>Status</th><th>Found</th><th>Leaked</th><th>Risk</th><th></th></tr></thead>
          <tbody>
            {docs.map((d, i) => (
              <tr key={i}>
                <td>{d.name}</td>
                <td className={d.error ? 'hi' : 'ok'}>{d.error ? '✗ Rejected: ' + d.error : '✓ Accepted'}</td>
                <td>{d.found}</td>
                <td className={d.leaked ? 'hi' : 'ok'}>{d.leaked}</td>
                <td className={d.risk === 'High' ? 'hi' : 'md'}>{d.risk}</td>
                <td>{!d.error && <button className="g sm" onClick={() => setCurrent(d)}>View</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {docs.length === 0 && <div className="empty">No files yet.</div>}
      </div>
      {current && (
        <div className="card">
          <h4>Masked view: {current.name}</h4>
          <div className="out">
            <Chips tokens={tokenize(current.masked, current.vault, session.r, (r, t) => canView(r, t, policy), false, false)} />
          </div>
          <button className="g sm" onClick={() => download(current)}>Download masked file</button>
        </div>
      )}
    </>
  )
}
