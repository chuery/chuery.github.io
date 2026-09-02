import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import dymaxionMap from '../assets/dymaxiondefault.png'
import './Cv.css'

type EntryProps = {
  role: string
  org?: string
  date?: string
}

function Entry({ role, org, date }: EntryProps) {
  return (
    <div>
      <p className="line">
        {role}
        {org && <span className="org"> | {org}</span>}
      </p>
      {date && <p className="date">{date}</p>}
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2 className="sectionTitle">{title}</h2>
      {children}
    </section>
  )
}

export default function Cv() {
  return (
    <div className="cvPage">
      <img className="map" src={dymaxionMap} alt="" />

      <div className="content">
        <Link to="/" className="backLink">
          back home
        </Link>

        <Section title="experience">
          <Entry role="Product Analyst (enterprise software)" org="Paramount" date="summer 2026" />
          <Entry role="Product Management" org="Aisera (acq. Automation Anywhere)" date="summer 2025" />
          <Entry role="Data Science/ML" org="Weee!" date="summer 2024" />
        </Section>

        <Section title="research">
          <Entry role="Research Assistant" org="Hollberg Lab, Stanford Hansen Experimental Physics" />
          <p className="line">Software/hardware co-design, technoeconomic modeling</p>
          <Entry role="Fellow" org="Cortico, MIT Media Lab" />
          <Entry role="UI/UX Designer, Research Assistant" org="Lemons Lab, Stanford Graduate School of Education" />
        </Section>

        <Section title="activities at Stanford">
          <Entry role="Representative" org="Stanford University Nuclear Project" />
          <Entry role="VP of Challenge" org="Business Association of Stanford Entrepreneurial Students" />
          <Entry role="Principal" org="Stanford Sustainable Investment Group" />
          <Entry role="Organizer" org="Stanford Climate Week" />
          <Entry role="Columnist, Desk Editor" org="Stanford Daily" />
          <ul className="subList">
            <li>
              read{' '}
              <a href="https://stanforddaily.com/author/chueryang/">Traveler, Your (digital) Footprints</a>
            </li>
          </ul>
        </Section>

        <Section title="projects">
          <p className="line">Havenlink, Stanford Google Developer Group</p>
          <p className="line">Carbon Neutrality Assessment of Microsoft's Texas Data Center Strategy</p>
          <p className="line">OPower Energy Efficiency</p>
        </Section>
      </div>
    </div>
  )
}
