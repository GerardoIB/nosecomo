import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:3001/api/telefono';

const TEXTOS = {
  titulo: "Mi Número",
  subtitulo: "Porque quiero que puedas contactarme cuando quieras",
  placeholderNombre: "Tu nombre",
  placeholderTelefono: "Tu número de teléfono",
  boton: "Guardar",
  mensajeExito: "¡Listo! Ya pueden contactarte",
  editable: "Editar",
  copiar: "Copiar",
  cargando: "Cargando...",
  error: "Error de conexión"
}

function App() {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [datosGuardados, setDatosGuardados] = useState(null) // { nombre, telefono }
  const [modoEdicion, setModoEdicion] = useState(true)
  const [copiado, setCopiado] = useState(false)
  const [cargando, setCargando] = useState(true)

  useEffect(() => { fetchDatos() }, [])

  const fetchDatos = async () => {
    try {
      setCargando(true)
      const response = await fetch(API_URL)
      const data = await response.json()
      if (data.telefono) {
        setDatosGuardados({ nombre: data.nombre, telefono: data.telefono })
        setModoEdicion(false)
      }
    } catch (error) {
      console.error('Error al cargar:', error)
    } finally {
      setCargando(false)
    }
  }

  const payload = () => ({ nombre: nombre.trim(), telefono: telefono.trim() })
  const camposValidos = () => nombre.trim() && telefono.trim()

  const guardarDatos = async () => {
    if (!camposValidos()) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload())
      })
      const data = await res.json()
      if (data.success) {
        setDatosGuardados({ nombre: data.nombre, telefono: data.telefono })
        setNombre(''); setTelefono(''); setModoEdicion(false)
      }
    } catch { alert(TEXTOS.error) }
  }

  const actualizarDatos = async () => {
    if (!camposValidos()) return
    try {
      const res = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload())
      })
      const data = await res.json()
      if (data.success) {
        setDatosGuardados({ nombre: data.nombre, telefono: data.telefono })
        setNombre(''); setTelefono(''); setModoEdicion(false)
      }
    } catch { alert(TEXTOS.error) }
  }

  const copiarAlPortapapeles = () => {
    if (datosGuardados?.telefono) {
      navigator.clipboard.writeText(datosGuardados.telefono)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  const handleSubmit = () => datosGuardados ? actualizarDatos() : guardarDatos()

  if (cargando) {
    return (
      <div className="app-container">
        <div className="background-effects">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        <div className="card">
          <div className="card-glow"></div>
          <div className="cargando">
            <div className="spinner"></div>
            <p>{TEXTOS.cargando}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="background-effects">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="card">
        <div className="card-glow"></div>

        <div className="icono-telefono">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.151l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.151-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
          </svg>
        </div>

        <h1 className="titulo">{TEXTOS.titulo}</h1>
        <p className="subtitulo">{TEXTOS.subtitulo}</p>

        {modoEdicion ? (
          <div className="formulario">
            <div className="input-container">
              <input
                type="text"
                className="input-numero"
                placeholder={TEXTOS.placeholderNombre}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              />
              <div className="input-line"></div>
            </div>

            <div className="input-container">
              <input
                type="tel"
                className="input-numero"
                placeholder={TEXTOS.placeholderTelefono}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              />
              <div className="input-line"></div>
            </div>

            <button className="boton-guardar" onClick={handleSubmit}>
              <span>{datosGuardados ? 'Actualizar' : TEXTOS.boton}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="resultado">
            {datosGuardados?.nombre && (
              <p className="nombre-mostrado">{datosGuardados.nombre}</p>
            )}

            <div className="numero-mostrado" onClick={copiarAlPortapapeles}>
              <span className="numero-texto">{datosGuardados?.telefono}</span>
              <div className="copiar-icono">
                {copiado ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
                  </svg>
                )}
              </div>
            </div>

            <p className="mensaje-exito">
              {copiado ? '¡Copiado!' : TEXTOS.mensajeExito}
            </p>

            <button className="boton-editar" onClick={() => setModoEdicion(true)}>
              {TEXTOS.editable}
            </button>
          </div>
        )}
      </div>

    
    </div>
  )
}

export default App