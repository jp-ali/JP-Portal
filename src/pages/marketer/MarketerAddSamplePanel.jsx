import React, { useEffect, useMemo, useState } from 'react';
import { usePortalContext } from '../../context/PortalContext.jsx';
import { request } from '../../services/authApi.js';
import { getCompany } from '../../services/companyBranding.js';
import { SAMPLE_CLASSES, SAMPLE_SUBJECTS } from '../../domain/sampleOptions.js';

export default function MarketerAddSamplePanel() {
  const c = usePortalContext();
  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [schoolKey, setSchoolKey] = useState('');
  const [series, setSeries] = useState('');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setLoadingSchools(true); setError(''); setSchools([]); setSchoolKey('');
    request('/visits/sample-schools').then(result => { if (active) setSchools(result.schools || []); })
      .catch(cause => { if (active) setError(cause.message); })
      .finally(() => { if (active) setLoadingSchools(false); });
    return () => { active = false; };
  }, [c.user?.email, reload]);
  const selected = schools.find(school => school.key === schoolKey);
  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    return schools.filter(school => [school.schoolName, school.cityName, school.areaName].join(' ').toLocaleLowerCase().includes(needle));
  }, [schools, search]);
  const books = getCompany().books || [];
  const chooseSchool = key => {
    const school = schools.find(item => item.key === key);
    setSchoolKey(key); c.setSampleSchoolName(school?.schoolName || '');
    c.setSamplePrincipalName(school?.principalName || ''); c.setSamplePhone(school?.phone || '');
    c.setSampleSuccessMsg('');
  };
  const submit = async event => {
    const saved = await c.handleSubmitSample(event, { school: selected, series, className, subject });
    if (saved) { setSchoolKey(''); setSearch(''); setSeries(''); setClassName(''); setSubject(''); }
  };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--company-color-5c484e,#5c484e)', marginBottom: 6 };
  const field = (label, control) => <div><label style={labelStyle}>{label}{control}</label></div>;
  const selectStyle = { ...c.inputStyle, marginTop: 6, width: '100%', minWidth: 0 };
  return <div>
    <button onClick={() => c.setMarketerview('home')} className="white-range-btn" style={{ marginBottom: 14, padding: '8px 14px', borderRadius: 10, cursor: 'pointer' }}>← Back to Menu</button>
    <div style={c.cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: 'var(--company-color-77102a,#77102a)' }}>Add Sample</h3>
        <button type="button" className="white-range-btn" disabled={loadingSchools} onClick={() => setReload(value => value + 1)} style={{ padding: '7px 12px', borderRadius: 8 }}>Refresh schools</button>
      </div>
      {c.sampleSuccessMsg && <p role="status" style={{ fontWeight: 700, color: '#166534' }}>{c.sampleSuccessMsg}</p>}
      {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {field('Search school', <input type="search" aria-label="Search visited schools" placeholder="Search school, city or area" value={search} onChange={event => setSearch(event.target.value)} style={{ ...c.inputStyle, marginTop: 6 }} />)}
        {field('School', <select aria-label="Select visited school" required value={schoolKey} onChange={event => chooseSchool(event.target.value)} disabled={loadingSchools || !schools.length} style={selectStyle}>
          <option value="">{loadingSchools ? 'Loading your visited schools…' : 'Select a school from your visits'}</option>
          {selected && !filtered.includes(selected) && <option value={selected.key}>{selected.schoolName} — {[selected.cityName, selected.areaName].filter(Boolean).join(' / ')}</option>}
          {filtered.map(school => <option key={school.key} value={school.key}>{school.schoolName}{school.cityName || school.areaName ? ` — ${[school.cityName, school.areaName].filter(Boolean).join(' / ')}` : ''}</option>)}
        </select>)}
        {!loadingSchools && !error && !schools.length && <p role="status" style={{ margin: 0, color: '#75656c', fontSize: 13 }}>No visited schools yet. Add a visit first; schools from all your previous visits will appear here.</p>}
        {!!schools.length && !filtered.length && <p role="status" style={{ margin: 0, fontSize: 13 }}>No schools match your search.</p>}
        {selected && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(125px,1fr))', gap: 12, padding: 12, borderRadius: 10, background: 'var(--company-color-fbf5f7,#fbf5f7)', fontSize: 13 }}>
          {[['City', selected.cityName], ['Area', selected.areaName], ['Session', selected.session], ['Branches', selected.branches], ['Strength', selected.strength]].map(([label, value]) => <div key={label}><span style={{ display: 'block', fontSize: 11, color: '#75656c', marginBottom: 4 }}>{label}</span><strong>{value || '—'}</strong></div>)}
        </div>}
        {field('Principal Name', <input type="text" placeholder="Principal name" value={c.samplePrincipalName} onChange={event => c.setSamplePrincipalName(event.target.value)} required style={{ ...c.inputStyle, marginTop: 6 }} />)}
        {field('Phone Number', <input type="tel" placeholder="Contact number" value={c.samplePhone} onChange={event => c.setSamplePhone(event.target.value)} required style={{ ...c.inputStyle, marginTop: 6 }} />)}
        {field('Series', <select required value={series} onChange={event => setSeries(event.target.value)} style={selectStyle}><option value="">Select series</option>{books.map(book => <option key={book} value={book}>{book}</option>)}</select>)}
        {!books.length && <p style={{ margin: 0, fontSize: 13 }}>Ask your admin to add company books/series in company settings.</p>}
        {field('Class', <select required value={className} onChange={event => setClassName(event.target.value)} style={selectStyle}><option value="">Select class</option>{SAMPLE_CLASSES.map(item => <option key={item} value={item}>{/^[0-9]+$/.test(item) ? `Class ${item}` : item}</option>)}</select>)}
        {field('Subject', <select required value={subject} onChange={event => setSubject(event.target.value)} style={selectStyle}><option value="">Select subject</option>{SAMPLE_SUBJECTS.map(item => <option key={item} value={item}>{item}</option>)}</select>)}
        <button type="submit" disabled={c.sampleLoading || loadingSchools || !selected || !books.length} style={{ ...c.btnPrimary, marginTop: 4 }}>{c.sampleLoading ? 'Submitting Sample…' : 'Submit Sample'}</button>
      </form>
    </div>
  </div>;
}
