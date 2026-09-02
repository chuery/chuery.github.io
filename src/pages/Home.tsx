import profile from '../assets/profile.png'
import GeodesicDome from '../components/GeodesicDome'
import CurvedText from '../components/CurvedText'
import './Home.css'

export default function Home() {
  return (
    <div className="page">
      <div className="hero">
        <div className="intro">
          <h1 className="title">Hi, I'm Chuer</h1>
          <div className="photoFrame">
            <img src={profile} alt="Chuer Yang standing in front of an ocean view" />
          </div>
        </div>

        <div className="domeWrap">
          <div className="domeCanvasBox">
            <GeodesicDome />
          </div>
          <div className="curvedTextBox">
            <CurvedText
              text="more about what i think and do, and why"
              radius={330}
              startAngle={190}
              endAngle={-20}
              spacing={0.7}
              color="#c7cbff"
              fontSize={20}
            />
          </div>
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
        <a className="cv" href="/cv">
          cv
        </a>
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
