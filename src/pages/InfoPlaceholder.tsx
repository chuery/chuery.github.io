import { Link } from 'react-router-dom'
import dymaxionMap from '../assets/dymaxiondefault.png'
import './InfoPlaceholder.css'

type InfoPlaceholderProps = {
  title: string
  backTo?: string
}

export default function InfoPlaceholder({ title, backTo = '/dome' }: InfoPlaceholderProps) {
  return (
    <div className="infoPage">
      <img className="infoMap" src={dymaxionMap} alt="" />

      <div className="infoContent">
        <Link to={backTo} className="backLink">
          back
        </Link>
        <h1 className="infoTitle">{title}</h1>
        <p className="infoStatus">in progress</p>
      </div>
    </div>
  )
}
