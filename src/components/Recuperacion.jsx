import { useState } from "react"
import api from "../services/api"
import '../App.css';

function Recuperacion({ setPagina }) {

  const [user, setUser] = useState("")
  const [codigo, setCodigo] = useState("")
  const [password, setPassword] = useState("")
  const [confirmarPassword, setConfirmarPassword] = useState("")
  const [paso, setPaso] = useState("correo")
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMensaje("")

    try {
      if (paso === "correo") {
        const res = await api.post("/usuarios/recuperacion/codigo", { email: user.trim() })
        setMensaje(res.data?.mensaje || "Código enviado")
        setPaso("codigo")
      } else {
        if (password !== confirmarPassword) {
          setMensaje("Las contraseñas no coinciden")
          return
        }
        const res = await api.post("/usuarios/recuperacion/restablecer", {
          email: user.trim(),
          codigo: codigo.trim(),
          password,
        })
        setMensaje(res.data?.mensaje || "Contraseña restablecida")
        setTimeout(() => setPagina("login"), 1500)
      }
    } catch (error) {
      setMensaje(error.response?.data?.error || "No se pudo completar la recuperación")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen w-full bg-[url(/Fondo.jpg)] bg-cover bg-center flex items-center justify-center p-4'>
      
      <form 
        className='bg-[#b59981] p-10 md:p-14 rounded-[40px] shadow-2xl w-full max-w-md flex flex-col gap-4'
        onSubmit={handleSubmit}
      >

        <h2 className='text-white text-3xl font-serif text-center mb-6'>
          Recuperar Contraseña
        </h2>

        {paso === "correo" ? (
          <input
            type="email"
            placeholder="Correo Gmail del administrador"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="bg-transparent border-b-2 border-black/80 py-2 px-1 text-black placeholder-black/40 outline-none focus:border-white transition-colors"
            required
          />
        ) : (
          <>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Código de 6 dígitos"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
              className="bg-transparent border-b-2 border-black/80 py-2 px-1 text-black placeholder-black/40 outline-none focus:border-white transition-colors"
              required
            />
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-b-2 border-black/80 py-2 px-1 text-black placeholder-black/40 outline-none focus:border-white transition-colors"
              required
            />
            <input
              type="password"
              placeholder="Confirmar nueva contraseña"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              className="bg-transparent border-b-2 border-black/80 py-2 px-1 text-black placeholder-black/40 outline-none focus:border-white transition-colors"
              required
            />
          </>
        )}

        <button type="submit" disabled={loading} className="bg-[#e6d2c1] text-black font-bold py-3 px-6 rounded-full shadow-lg hover:bg-[#d9c5b4] active:scale-95 transition-all mt-4 disabled:opacity-60">
          {loading ? "Procesando..." : paso === "correo" ? "Enviar código" : "Restablecer contraseña"}
        </button>

        {mensaje && (
          <p className="text-center text-black font-medium mt-3">
            {mensaje}
          </p>
        )}

        <p className="text-center mt-6 text-black text-sm font-medium cursor-pointer hover:text-white transition-colors" onClick={() => setPagina("login")}>Volver al login</p>

      </form>
    </div>
  )
}

export default Recuperacion