import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import profile from '../assets/profile.png'
import GeodesicDome from '../components/GeodesicDome'
import CurvedText from '../components/CurvedText'
import './Home.css'

// The dome's on-screen size scales with its canvas, so the curved text has to scale
// with it too or the ring detaches. Ratios preserve the values tuned at a 650px dome.
const TEXT_RADIUS_RATIO = 330 / 650
const TEXT_FONT_RATIO = 20 / 650
const MIN_TEXT_FONT_SIZE = 11

export default function Home() {
  const domeRef = useRef<HTMLDivElement>(null)
  const [domeSize, setDomeSize] = useState(0)

  useEffect(() => {
    const el = domeRef.current
    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      setDomeSize(entry.contentRect.width)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="page">
      <div className="hero">
        <div className="intro">
          <h1 className="title">Hi, I'm Chuer</h1>
          <div className="photoFrame">
            <img src={profile} alt="Chuer Yang standing in front of an ocean view" />
          </div>
        </div>

        <div className="domeWrap" ref={domeRef}>
          <div className="domeCanvasBox">
            <GeodesicDome />
          </div>
          {domeSize > 0 && (
            <div className="curvedTextBox">
              <CurvedText
                text="more about what i think and do, and why"
                radius={domeSize * TEXT_RADIUS_RATIO}
                startAngle={190}
                endAngle={-20}
                spacing={0.7}
                color="#c7cbff"
                fontSize={Math.max(MIN_TEXT_FONT_SIZE, domeSize * TEXT_FONT_RATIO)}
              />
            </div>
          )}
        </div>
      </div>

      <div className="bio">
        <p>I'm studying Symbolic Systems with a concentration in Physics at Stanford.</p>
        <p>
          Some of my interests include: nuclear fusion for energy abundance, the influence of
          counterculture/cyberculture on Silicon Valley, aesthetic philosophy and what beauty means
          to humanity.
        </p>
      </div>

      <footer className="footer">
        <Link className="cv" to="/cv">
          cv
        </Link>
        <nav className="links">
          <a href="https://www.linkedin.com/in/chuer-yang-1b8026242/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href="https://github.com/chuery" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://stanforddaily.com/author/chueryang/" target="_blank" rel="noreferrer">
            Stanford Daily column
          </a>
          <a className="email">chuer [at] stanford [dot] edu</a>
        </nav>
      </footer>
    </div>
  )
}
