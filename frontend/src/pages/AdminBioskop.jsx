import { useState } from 'react'
import AdminShell from '../components/admin/AdminShell.jsx'
import { Card, Field, Flash, btn, dan, inp, sec, sml } from '../components/admin/ui.jsx'
import Notice from '../components/ui/Notice.jsx'
import useAction from '../hooks/useAction.js'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'
import { api } from '../services/api.js'

function CinemaForm({ init, done, cancel }) {
  const edit = Boolean(init.id)
  const [val, setVal] = useState({ name: init.name || '', city: init.city || '', address: init.address || '' })
  const { bus, err, run } = useAction()
  const set = (key) => (eve) => setVal({ ...val, [key]: eve.target.value })

  const sub = async (eve) => {
    eve.preventDefault()
    const out = await run(() =>
      api(edit ? `/admin/cinemas/${init.id}` : '/admin/cinemas', { method: edit ? 'PUT' : 'POST', body: val }),
    )
    if (out) done(edit ? 'Bioskop diperbarui.' : 'Bioskop ditambahkan.')
  }

  return (
    <Card title={edit ? `Ubah Bioskop: ${init.name}` : 'Tambah Bioskop'} cls="mb-6">
      <form onSubmit={sub} className="grid gap-4 md:grid-cols-2">
        <Field label="Nama bioskop">
          <input className={inp} value={val.name} onChange={set('name')} maxLength={100} required />
        </Field>
        <Field label="Kota">
          <input className={inp} value={val.city} onChange={set('city')} maxLength={60} required />
        </Field>
        <Field label="Alamat" cls="md:col-span-2">
          <input className={inp} value={val.address} onChange={set('address')} maxLength={200} required />
        </Field>
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" disabled={bus} className={btn}>
            {bus ? 'Menyimpan...' : 'Simpan'}
          </button>
          <button type="button" onClick={cancel} className={sec}>
            Batal
          </button>
        </div>
        <div className="md:col-span-2">
          <Flash err={err} />
        </div>
      </form>
    </Card>
  )
}

function StudioForm({ cinema, init, done, cancel }) {
  const edit = Boolean(init.id)
  const [val, setVal] = useState({
    name: init.name || '',
    rows: init.rows ?? 10,
    perRow: init.perRow ?? 16,
    aisleAfter: init.aisleAfter ?? 8,
  })
  const { bus, err, run } = useAction()
  const set = (key) => (eve) => setVal({ ...val, [key]: eve.target.value })

  const sub = async (eve) => {
    eve.preventDefault()
    const body = { name: val.name, rows: Number(val.rows), perRow: Number(val.perRow), aisleAfter: Number(val.aisleAfter) }
    const out = await run(() =>
      api(edit ? `/admin/studios/${init.id}` : `/admin/cinemas/${cinema.id}/studios`, { method: edit ? 'PUT' : 'POST', body }),
    )
    if (out) done(edit ? 'Studio diperbarui.' : 'Studio ditambahkan.')
  }

  return (
    <form onSubmit={sub} className="mt-3 grid gap-4 rounded-lg bg-white/10 p-4 md:grid-cols-4">
      <Field label="Nama studio" cls="md:col-span-4">
        <input className={inp} value={val.name} onChange={set('name')} maxLength={60} required />
      </Field>
      <Field label="Jumlah baris" hint="1 - 20 (huruf I dan O dilewati)">
        <input className={inp} type="number" min="1" max="20" value={val.rows} onChange={set('rows')} required />
      </Field>
      <Field label="Kursi per baris" hint="1 - 30">
        <input className={inp} type="number" min="1" max="30" value={val.perRow} onChange={set('perRow')} required />
      </Field>
      <Field label="Lorong setelah kursi ke" hint="0 = tanpa lorong">
        <input className={inp} type="number" min="0" max="30" value={val.aisleAfter} onChange={set('aisleAfter')} required />
      </Field>
      <div className="flex items-end gap-3">
        <button type="submit" disabled={bus} className={btn}>
          {bus ? 'Menyimpan...' : 'Simpan'}
        </button>
        <button type="button" onClick={cancel} className={sec}>
          Batal
        </button>
      </div>
      <div className="md:col-span-4">
        <Flash err={err} />
      </div>
    </form>
  )
}

// Denah kursi: klik kursi untuk menandainya rusak / tidak tersedia, lalu simpan.
function SeatEditor({ studioId, close, reload }) {
  const { dat, err, bus, retry } = useFetch(`/admin/studios/${studioId}`)
  const [off, setOff] = useState(null)
  const act = useAction()
  const stu = dat?.studio
  const cur = off ?? stu?.inactive ?? []

  const tog = (sid) => setOff(cur.includes(sid) ? cur.filter((term) => term !== sid) : [...cur, sid])

  const sav = async () => {
    const out = await act.run(() => api(`/admin/studios/${studioId}/seats`, { method: 'PUT', body: { inactive: cur } }), 'Denah kursi disimpan.')
    if (out) {
      setOff(null)
      retry()
      reload()
    }
  }

  const ais = stu && stu.aisleAfter > 0 && stu.aisleAfter < stu.perRow ? stu.aisleAfter : 0
  const cols = stu
    ? ais
      ? `repeat(${ais}, minmax(0, 1fr)) 20px repeat(${stu.perRow - ais}, minmax(0, 1fr))`
      : `repeat(${stu.perRow}, minmax(0, 1fr))`
    : ''

  return (
    <div className="mt-3 rounded-lg bg-white/10 p-4">
      <h3 className="font-josefin text-[22px] font-bold">
        Denah {stu ? `${stu.cinema} - ${stu.name}` : ''}
      </h3>
      <Notice bus={bus && !stu} err={err} retry={retry} cls="mt-2" />
      {stu && (
        <>
          <p className="mt-1 text-[16px] font-light text-white/70">
            Klik kursi untuk menandai rusak / tidak dijual. Kapasitas saat ini: {stu.rows.length * stu.perRow - cur.length} kursi.
          </p>
          <div className="mt-4 overflow-x-auto pb-2">
            <div className="mx-auto mb-3 h-[6px] w-[60%] rounded bg-yellow/70" aria-label="Layar" />
            <div className="flex flex-col gap-1" style={{ minWidth: `${stu.perRow * 34}px` }}>
              {stu.rows.map((rw) => (
                <div key={rw} className="grid gap-1" style={{ gridTemplateColumns: cols }}>
                  {Array.from({ length: stu.perRow }, (term, i) => {
                    const sid = `${rw}${i + 1}`
                    const dis = cur.includes(sid)
                    return (
                      <span key={sid} className="contents">
                        {ais > 0 && i === ais && <span aria-hidden="true" />}
                        <button
                          type="button"
                          aria-pressed={dis}
                          aria-label={`Kursi ${sid}${dis ? ', tidak tersedia' : ', aktif'}`}
                          onClick={() => tog(sid)}
                          className={`h-[30px] cursor-pointer rounded text-[11px] font-bold ${
                            dis ? 'border border-dashed border-white/40 bg-transparent text-white/40' : 'bg-yellow text-black'
                          }`}
                        >
                          {sid}
                        </button>
                      </span>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={sav} disabled={act.bus || off === null} className={btn}>
              {act.bus ? 'Menyimpan...' : 'Simpan Denah'}
            </button>
            <button type="button" onClick={() => setOff([])} className={sec}>
              Aktifkan Semua
            </button>
            <button type="button" onClick={close} className={sec}>
              Tutup
            </button>
          </div>
          <Flash err={act.err} ok={act.ok} />
        </>
      )}
    </div>
  )
}

export default function AdminBioskop() {
  useTitle('Kelola Bioskop, Studio, dan Kursi')
  const { dat, err, bus, retry } = useFetch('/admin/cinemas')
  const [cf, setCf] = useState(null)
  const [sf, setSf] = useState(null)
  const [map, setMap] = useState(null)
  const [msg, setMsg] = useState('')
  const act = useAction()

  const fin = (txt) => {
    setCf(null)
    setSf(null)
    setMsg(txt)
    retry()
  }

  const delCin = async (cin) => {
    if (!window.confirm(`Hapus bioskop "${cin.name}" beserta semua studionya?`)) return
    setMsg('')
    const out = await act.run(() => api(`/admin/cinemas/${cin.id}`, { method: 'DELETE' }))
    if (out) fin('Bioskop dihapus.')
  }

  const delStu = async (stu) => {
    if (!window.confirm(`Hapus studio "${stu.name}"?`)) return
    setMsg('')
    const out = await act.run(() => api(`/admin/studios/${stu.id}`, { method: 'DELETE' }))
    if (out) {
      if (map === stu.id) setMap(null)
      fin('Studio dihapus.')
    }
  }

  const cinemas = dat?.cinemas || []

  return (
    <AdminShell title="Kelola Bioskop, Studio, dan Kursi">
      <Notice bus={bus && !dat} err={err} retry={retry} cls="mb-6" />

      {cf ? (
        <CinemaForm key={cf.id || 'baru'} init={cf} done={fin} cancel={() => setCf(null)} />
      ) : (
        <div className="mb-6">
          <button
            type="button"
            onClick={() => {
              setMsg('')
              setCf({})
            }}
            className={btn}
          >
            Tambah Bioskop
          </button>
        </div>
      )}
      <Flash err={act.err} ok={msg} />

      <div className="mt-4 flex flex-col gap-6">
        {cinemas.map((cin) => (
          <Card key={cin.id}>
            <div className="flex flex-wrap items-start gap-3">
              <div className="mr-auto">
                <h2 className="font-josefin text-[28px] leading-tight font-bold text-yellow">{cin.name}</h2>
                <p className="text-[17px] font-light">
                  {cin.address}, {cin.city}
                </p>
              </div>
              <button type="button" onClick={() => setCf(cin)} className={`${sec} ${sml}`}>
                Ubah
              </button>
              <button type="button" onClick={() => delCin(cin)} disabled={act.bus} className={`${dan} ${sml}`}>
                Hapus
              </button>
            </div>

            <h3 className="mt-5 font-josefin text-[22px] font-bold">Studio</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {cin.studios.map((stu) => (
                <li key={stu.id} className="rounded-lg bg-black/20 p-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="mr-auto text-[18px] font-light">
                      <span className="font-bold">{stu.name}</span> &middot; {stu.rows} baris x {stu.perRow} kursi
                      {stu.aisleAfter > 0 ? `, lorong setelah kursi ke-${stu.aisleAfter}` : ''} &middot; kapasitas {stu.capacity} kursi
                    </div>
                    <button type="button" onClick={() => setMap(map === stu.id ? null : stu.id)} className={`${btn} ${sml}`}>
                      {map === stu.id ? 'Tutup Denah' : 'Denah Kursi'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMsg('')
                        setSf({ cinema: cin, studio: stu })
                      }}
                      className={`${sec} ${sml}`}
                    >
                      Ubah
                    </button>
                    <button type="button" onClick={() => delStu(stu)} disabled={act.bus} className={`${dan} ${sml}`}>
                      Hapus
                    </button>
                  </div>
                  {sf?.studio?.id === stu.id && (
                    <StudioForm key={`e${stu.id}`} cinema={cin} init={stu} done={fin} cancel={() => setSf(null)} />
                  )}
                  {map === stu.id && <SeatEditor key={`m${stu.id}`} studioId={stu.id} close={() => setMap(null)} reload={retry} />}
                </li>
              ))}
              {cin.studios.length === 0 && <li className="text-[17px] font-light text-white/70">Belum ada studio.</li>}
            </ul>

            {sf && sf.cinema.id === cin.id && !sf.studio ? (
              <StudioForm key={`n${cin.id}`} cinema={cin} init={{}} done={fin} cancel={() => setSf(null)} />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMsg('')
                  setSf({ cinema: cin })
                }}
                className={`${sec} mt-3`}
              >
                Tambah Studio
              </button>
            )}
          </Card>
        ))}
        {!bus && !err && cinemas.length === 0 && <p className="text-[18px] font-light text-white/70">Belum ada bioskop.</p>}
      </div>
    </AdminShell>
  )
}
