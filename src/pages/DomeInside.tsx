import { Link, useNavigate } from 'react-router-dom'
import GeodesicDomeInterior from '../components/GeodesicDomeInterior'
import './DomeInside.css'

export default function DomeInside() {
  const navigate = useNavigate()

  return (
    <div className="domePage">
      <div className="canvasBox">
        <GeodesicDomeInterior onNavigate={navigate} />
      </div>
      <Link to="/" className="backLink">
        back outside
      </Link>
    </div>
  )
}
