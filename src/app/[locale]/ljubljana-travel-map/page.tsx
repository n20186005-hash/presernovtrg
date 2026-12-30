import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { localeAlternates, localeUrl, routing, OG_LOCALES, type Locale } from '@/i18n/routing';
import copy from './guide.json';
import styles from './map.module.css';

const path = '/ljubljana-travel-map';
type Props = { params: Promise<{locale: string}> };
async function resolveLocale({params}: Props) {
  const {locale} = await params;
  if (!routing.locales.includes(locale as Locale)) notFound();
  return locale as Locale;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props);
  const {title, description, heading} = copy[locale];
  const alternates = localeAlternates(locale, path);
  return {
    title, description, alternates,
    openGraph: {title: heading, description, url: alternates.canonical, locale: OG_LOCALES[locale], type: 'article'},
    twitter: {card: 'summary', title: heading, description},
  };
}

const routes = [
  {color:'#aa3b28', duration:'60–90 min', points:[[146,84],[150,122],[174,182]]},
  {color:'#206344', duration:'105–135 min', points:[[80,65],[28,42],[36,115]]},
  {color:'#105f99', duration:'60–90 min', points:[[115,225],[120,122],[203,96]]},
  {color:'#81348a', duration:'150–210 min', points:[[271,79],[233,132],[235,210]]},
  {color:'#875009', duration:'5–6 h', points:[[95,302],[176,287],[262,301]]},
];

const stops = [
  ['Prešernov spomenik','preseren-monument','0','10–15'],
  ['Tromostovje','triple-bridge','1–3','10–15'],
  ['Robbov vodnjak · Mestni trg','robba-fountain','4–7','15–20'],
  ['Jakopičevo sprehajališče · Tivoli','tivoli-park','15–25','15–20'],
  ['Tivolski grad','tivoli-mansion','5–10','10–15'],
  ['Rozarij Tivoli','https://www.visitljubljana.com/en/poi/tivoli-park-glasshouse','8–15','15–20'],
  ['Čevljarski most','cobblers-bridge','6–10','10–15'],
  ['Tromostovje','triple-bridge','6–10','10–15'],
  ['Mesarski most','butchers-bridge','3–6','10–15'],
  ['Zmajski most','dragon-bridge','6–10','10–15'],
  ['Osrednja tržnica','central-market','3–6','15–25'],
  ['Ljubljanski grad','ljubljana-castle','10–20','60–75'],
  ['Hiša Morostig','https://morostig.si/en/information/prices/','5–10','35–45'],
  ['Pot Morostig','https://morostig.si/en/path/','10–15','10–15'],
  ['Kolišče','https://morostig.si/en/pile-dwelling/','15–25','30–45'],
];

function MapDrawing({label}: {label:string}) {
  return <svg viewBox="0 0 300 336" role="img" aria-label={label}>
    <rect width="300" height="336" rx="12" fill="#faf4e5"/>
    <path d="M0 8Q80 0 96 65T0 161" fill="#dae8c8"/>
    <path d="M178 238Q210 152 294 184L300 240Z" fill="#e6e8c9"/>
    <path d="M115 252Q102 148 132 126T300 74" stroke="#99d5db" strokeWidth="16" fill="none"/>
    <path d="M118 114L152 106M120 123L152 117M120 132L152 128" stroke="#fff" strokeWidth="4"/>
    <rect x="8" y="260" width="284" height="68" rx="9" fill="#efe1bf"/>
    <path d="M23 81v16m-9-16 9-20 9 20zm41 14v11m-7-11 7-17 7 17z" fill="#74936b" stroke="#74936b"/>
    <path d="M218 183v-21h6v6h8v-6h7v6h8v-6h6v21z" fill="#ab957e"/>
    <g fill="#413730" fontSize="15" fontWeight="700">
      <text x="50" y="27">Tivoli</text><text x="139" y="55">Prešernov trg</text>
      <text x="17" y="297">Ig</text><text x="17" y="316">19I</text>
      <text x="266" y="26">↑ N</text>
    </g>
    {routes.map(({points,color},i)=><g key={color}>
      <polyline points={points.map(p=>p.join(',')).join(' ')} stroke={color} strokeWidth="4" strokeDasharray="6 4" fill="none"/>
      {points.map(([x,y],j)=><g key={j}>
        <circle cx={x} cy={y} r="14" fill={color}/>
        <text x={x} y={y+6} fill="white" fontSize="17" fontWeight="700" textAnchor="middle">{3*i+j+1}</text>
      </g>)}
    </g>)}
  </svg>;
}

const sources = [
  ['Mestni trg','https://www.visitljubljana.com/en/visitors/tours-and-trips/historical-city-centre-and-ljubljana-castle'],
  ['Tivoli','https://www.visitljubljana.com/en/poi/jakopic-promenade'],
  ['Ljubljanica','https://www.visitljubljana.com/en/poi/butchers-bridge'],
  ['Tržnica','https://www.visitljubljana.com/en/poi/central-market'],
  ['Ljubljanski grad','https://www.visitljubljana.com/en/poi/funicular-railway-to-ljubljana-castle'],
  ['LPP 19I','https://www.lpp.si/'],
  ['Ig','https://morostig.si/en/information/how-to-find-us/'],
  ['Morostig','https://morostig.si/en/information/opening-hours/'],
  ['SOS 112 · Policija 113','https://www.gov.si/en/topics/emergency-call/'],
];

export default async function Guide(props: Props) {
  const locale = await resolveLocale(props);
  setRequestLocale(locale);
  const d = copy[locale];
  return <main className={styles.page}>
    <nav>
      <a href={localeUrl(locale)}>Prešernov trg</a>
      <a href={localeUrl(locale,'nearby')}>{d.labels[3]}</a>
      {routing.locales.map(l=><a key={l} hrefLang={l} aria-current={locale===l?'page':undefined} href={localeUrl(l,path)}>{l.toUpperCase()}</a>)}
    </nav>
    <h1>{d.heading}</h1>
    <p>{d.intro}</p>
    <div className={styles.grid}>
      <figure><MapDrawing label={d.labels[0]}/><figcaption>{d.labels[0]} · 2 = 8</figcaption></figure>
      <div>{d.routes.map((route,i)=><a className={styles.index} href={'#r'+i} key={i} style={{borderColor:routes[i].color}}>
        <strong>{route.name}</strong> · {routes[i].duration}<br/>
        {route.steps.map((_,j)=>3*i+j+1+' '+stops[3*i+j][0]).join(' → ')}
      </a>)}</div>
    </div>
    {d.routes.map((route,i)=><section id={'r'+i} key={i} style={{borderColor:routes[i].color}}>
      <h2>{route.name}</h2>
      <strong>{routes[i].duration}</strong>
      <p>{route.tip}</p>
      <ol start={3*i+1}>{route.steps.map((step,j)=>{
        const [name,url,travel,stay] = stops[3*i+j];
        const lang = locale==='sl' && url!=='triple-bridge' && !url.startsWith('https:') ? 'sl' : 'en';
        return <li key={j}>
          <a href={url.startsWith('https:') ? url : localeUrl(lang,url)} hrefLang={lang}>{name}{lang!==locale?' (EN)':''}</a>
          <div>{d.time} · {travel} / {stay} min</div>
          {step}
        </li>;
      })}</ol>
      {i===0 && <aside>
        <p>{d.offer[0]}</p>
        <a className={styles.offer} rel="sponsored nofollow noreferrer" referrerPolicy="no-referrer"
          href={'https://www.viator.com/en-GB/tours/Ljubljana/Guided-Walk-and-Funicular-Ride-to-Ljubljana-Castle/d5257-40095P19?pid=P00339361&mcid=42383&medium=link&campaign=presernovtrg-com'}>
          {d.offer[1]}
        </a>
        <p>{d.offer[2]} <a href={localeUrl(locale,'privacy-policy')}>{d.offer[3]}</a></p>
      </aside>}
    </section>)}
    <section><h2>{d.tips}</h2><p>{d.practical}</p>
    <h2>{d.labels[1]}</h2>
    {d.faq.map(({q,a})=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    <h2>{d.labels[2]}</h2>
    <nav>{sources.map(([name,url])=><a key={url} href={url}>{name}</a>)}</nav></section>
  </main>;
}
