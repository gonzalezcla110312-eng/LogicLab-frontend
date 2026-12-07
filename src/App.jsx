import { useState, useEffect } from 'react'
import Login from './components/Login'
import VistaCliente from './components/VistaCliente'
import Panel_Mesero from './components/Panel_Mesero'
import Panel_Cocinero from './components/Panel_Cocinero'
import Panel_Administrador from './components/Admin/Panel_Administrador'
import Empleados from './components/Admin/Empleados'
import Platos from './components/Admin/Platos'
import Menus from './components/Admin/Menus'
import Pqrs from './components/Admin/Pqrs'
import RegistroPQRS from './components/RegistroPQRS'
import MenuDia from './components/MenuDia'
import MenuMesero from './components/MenuMesero'
import EditarPedido from './components/EditarPedido'
import Recuperacion from './components/Recuperacion'
import MensajeCliente from './components/MensajeCliente'
import MensajeCocina from './components/MensajeCocina'

const PAGINAS_PUBLICAS = ["login", "recuperacion", "registro-pqrs"]
const CLAVES_ESTADO_SESION = [
  "paginaActual",
  "usuario",
  "token",
  "mesa_activa",
  "mesaSeleccionada",
  "mesaSeleccionadaId",
  "pedidoIdEditar",
]

const limpiarEstadoDeSesion = () => {
  CLAVES_ESTADO_SESION.forEach((clave) => localStorage.removeItem(clave))
}

function App() {
  const accesoCliente = new URLSearchParams(window.location.search).get("cliente") === "1"
  const [pagina, setPagina] = useState(accesoCliente ? "menu" : "login")
  const [usuario, setUsuario] = useState(null)

  useEffect(() => {
    if (accesoCliente) return
    const usuarioGuardado = JSON.parse(localStorage.getItem("usuario"))
    if (!usuarioGuardado) return

    const paginaGuardada = localStorage.getItem("paginaActual")
    const redireccionPorRol = {
      Mesero: "mesero",
      Cocinero: "cocinero",
      Administrador: "admin",
    }

    setUsuario(usuarioGuardado)
    if (paginaGuardada && !PAGINAS_PUBLICAS.includes(paginaGuardada)) {
      setPagina(paginaGuardada)
    } else {
      setPagina(redireccionPorRol[usuarioGuardado.rol] ?? "login")
    }
  }, [])

  const cambiarPagina = (nuevaPagina) => {
    if (accesoCliente) {
      setPagina(nuevaPagina === "registro-pqrs" ? "registro-pqrs" : "menu")
      return
    }
    if (PAGINAS_PUBLICAS.includes(nuevaPagina)) {
      limpiarEstadoDeSesion()
    } else {
      localStorage.setItem("paginaActual", nuevaPagina)
    }
    setPagina(nuevaPagina)
  }

  if (accesoCliente) {
    return (
      <>
        <nav style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 99999,
          background: "#291916",
          padding: "12px",
          textAlign: "center",
          borderBottom: "2px solid #e88b50"
        }}>
          <h1 style={{ color: "#ffa36c", fontSize: "26px", fontWeight: "bold" }}>
            MANGATA
          </h1>
          <p style={{ color: "#ffffff" }}>Portal del cliente</p>

          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: "10px"
          }}>
            <button
              style={{
                background: "#e88b50",
                color: "#291916",
                padding: "10px 20px",
                borderRadius: "8px",
                fontWeight: "bold"
              }}
              onClick={() => cambiarPagina("menu")}
            >
              Ver menu
            </button>

            <button
              style={{
                background: "#e88b50",
                color: "#291916",
                padding: "10px 20px",
                borderRadius: "8px",
                fontWeight: "bold"
              }}
              onClick={() => cambiarPagina("registro-pqrs")}
            >
              Registrar PQRSF
            </button>
          </div>
        </nav>

        <div style={{ paddingTop: "140px" }}>
          {pagina === "registro-pqrs"
            ? <RegistroPQRS setPagina={cambiarPagina} />
            : <MenuDia setPagina={cambiarPagina} />}
        </div>
      </>
    )
  }

  const props = { usuario, setPagina: cambiarPagina }

  return (
    <>
      {pagina === "login" && <Login setPagina={cambiarPagina} setUsuario={setUsuario} />}
      {pagina === "vistacliente" && <VistaCliente {...props} />}
      {pagina === "mesero" && <Panel_Mesero {...props} />}
      {pagina === "cocinero" && <Panel_Cocinero {...props} />}
      {pagina === "admin" && <Panel_Administrador {...props} />}
      {pagina === "empleados" && <Empleados {...props} />}
      {pagina === "platos" && <Platos {...props} />}
      {pagina === "menus" && <Menus {...props} />}
      {pagina === "pqrs" && <Pqrs {...props} />}
      {pagina === "menu" && <MenuDia {...props} />}
      {pagina === "menuMesero" && <MenuMesero {...props} />}
      {pagina === "editarPedido" && <EditarPedido {...props} />}
      {pagina === "recuperacion" && <Recuperacion setPagina={cambiarPagina} />}
      {pagina === "registro-pqrs" && <RegistroPQRS setPagina={cambiarPagina} />}
      {pagina === "mensajecliente" && <MensajeCliente setPagina={cambiarPagina} />}
      {pagina === "mensajecocina" && <MensajeCocina setPagina={cambiarPagina} />}
    </>
  )
}

export default App

