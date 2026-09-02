import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import '@fontsource/figtree/400.css'
import '@fontsource/figtree/400-italic.css'
import '@fontsource/figtree/700.css'
import './index.css'
import Home from './pages/Home.tsx'
import DomeInside from './pages/DomeInside.tsx'
import Cv from './pages/Cv.tsx'
import InfoPlaceholder from './pages/InfoPlaceholder.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dome" element={<DomeInside />} />
        <Route path="/cv" element={<Cv />} />
        <Route path="/we-built-one" element={<InfoPlaceholder title="we built one!" />} />
        <Route path="/my-theses" element={<InfoPlaceholder title="my theses" />} />
        <Route path="/geodesic-domes" element={<InfoPlaceholder title="more on...geodesic domes" />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
