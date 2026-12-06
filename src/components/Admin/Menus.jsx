
import { useEffect, useState } from "react"
import api, { construirUrlImagen } from "../../services/api"
import { CATEGORIAS } from "../../services/pedidos"
import { fechaHoyISO, guardarMenuDia, obtenerMenuDia } from "../../services/menuDia"
import "../../styles/Administrador.css"
import "../../App.css"

const IMG_CATEGORIA = {
    "1": "/CartaCorriente.png",
    "2": "/CartaComidaRapida.png",
    "3": "/CartaEspecial.png",
    "4": "/CartaBebidas.png",
}

// Obtiene el identificador de cada plato.
const obtenerIdPlato = (plato) =>
    String(plato.id ?? plato.platillo_id ?? plato.PlatilloId ?? "")

// Elimina platos repetidos sin alterar los originales.
const quitarDuplicados = (items) => {
    const ids = new Set()

    return items.filter((item) => {
        const id = obtenerIdPlato(item)

        if (!id || ids.has(id)) return false

        ids.add(id)
        return true
    })
}

function Menus() {
    const [platos, setPlatos] = useState([])
    const [categorias, setCategorias] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)
    const [menuDelDia, setMenuDelDia] = useState([])
    const [filtro, setFiltro] = useState("todas")
    const [modalConfirmar, setModalConfirmar] = useState(false)
    const [menuSubido, setMenuSubido] = useState(false)

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const [resPlatos, menuActual] = await Promise.all([
                    api.get("/platillos"),
                    obtenerMenuDia("hoy").catch(() => []),
                ])

                const platillos = (resPlatos.data?.datos || []).map((p) => ({
                    id: p.id,
                    NombrePlato: p.nombre,
                    Descripcion: p.descripcion,
                    Precio: Number(p.precio || 0),
                    CategoriaId: String(p.categoria_id),
                    imagen_url: p.imagen_url || "",
                }))

                setPlatos(platillos)

                setCategorias(
                    CATEGORIAS.map((c) => ({
                        id: String(c.id),
                        NombreCategoria: c.nombre,
                    }))
                )

                if (menuActual.length > 0) {
                    const itemsUnicos = quitarDuplicados(menuActual)

                    setMenuDelDia(
                        itemsUnicos.map((item, index) => ({
                            ...item,
                            _uid: `cargado-${index}-${Date.now()}`,
                        }))
                    )

                    setMenuSubido(true)
                }
            } catch (err) {
                console.error("Error al cargar los platos:", err)
                setError("No se pudo conectar con el servidor")
            } finally {
                setCargando(false)
            }
        }

        cargarDatos()
    }, [])

    // CORRECCIÓN PRINCIPAL:
    // No permite agregar dos veces el mismo plato.
    const agregarAlMenu = (plato) => {
        const idPlato = obtenerIdPlato(plato)

        if (!idPlato) {
            alert("No se pudo identificar este plato.")
            return
        }

        const yaExiste = menuDelDia.some(
            (item) => obtenerIdPlato(item) === idPlato
        )

        if (yaExiste) {
            alert(
                `El plato "${plato.NombrePlato}" ya está agregado al menú del día.`
            )
            return
        }

        setMenuDelDia((prev) => {
            if (
                prev.some(
                    (item) => obtenerIdPlato(item) === idPlato
                )
            ) {
                return prev
            }

            return [
                ...prev,
                {
                    ...plato,
                    _uid: `${Date.now()}-${Math.random()}`,
                },
            ]
        })

        setMenuSubido(false)
    }

    const quitarDelMenu = (uid) => {
        setMenuDelDia((prev) =>
            prev.filter((p) => p._uid !== uid)
        )

        setMenuSubido(false)
    }

    const limpiarMenu = async () => {
        try {
            await api.delete("/menu-dia/limpiar")

            setMenuDelDia([])
            setMenuSubido(false)
        } catch (err) {
            alert(
                err?.response?.data?.error ||
                "No se pudo limpiar el menú del servidor"
            )
        }
    }

    const confirmarSubida = async () => {
        try {
            const itemsUnicos = quitarDuplicados(menuDelDia)

            if (itemsUnicos.length === 0) {
                alert("Debes agregar al menos un plato.")
                return
            }

            const resultado = await guardarMenuDia({
                fecha: fechaHoyISO(),
                items: itemsUnicos,
                publicado: true,
            })

            const itemsGuardados = quitarDuplicados(
                resultado.items || itemsUnicos
            )

            setMenuDelDia(
                itemsGuardados.map((item, index) => ({
                    ...item,
                    _uid: `guardado-${index}-${Date.now()}`,
                }))
            )

            setModalConfirmar(false)
            setMenuSubido(true)

            alert("Menú del día publicado correctamente")
        } catch (error) {
            console.error(
                "Error subiendo menú del día:",
                error
            )

            alert(
                error.response?.data?.error ||
                "No se pudo publicar el menú"
            )
        }
    }

    const formatPrecio = (precio) =>
        `$${Number(precio || 0).toLocaleString("es-CO")}`

    const platosFiltrados = platos.filter(
        (p) =>
            filtro === "todas" ||
            p.CategoriaId === filtro
    )

    const menuPlatos = menuDelDia.filter(
        (p) => String(p.CategoriaId) !== "4"
    )

    const menuBebidas = menuDelDia.filter(
        (p) => String(p.CategoriaId) === "4"
    )

    if (cargando) {
        return (
            <p className="emp-estado-msg">
                Cargando platos...
            </p>
        )
    }

    if (error) {
        return (
            <p className="emp-estado-msg emp-error">
                {error}
            </p>
        )
    }

    return (
        <div className="emp-contenedor">
            <div className="emp-header">
                <h1 className="emp-titulo-pagina">
                    MENU HOY
                </h1>

                <p className="emp-subtitulo">
                    ¡Arma el menú de hoy jefecillo!
                </p>
            </div>

            <div className="menus-layout">
                {/* Columna izquierda */}
                <div className="menus-col-platos">
                    <h3 className="menus-col-titulo">
                        Platos
                    </h3>

                    <div className="menus-filtros">
                        <button
                            className={`platos-filtro-btn ${
                                filtro === "todas" ? "activo" : ""
                            }`}
                            onClick={() => setFiltro("todas")}
                        >
                            Todos
                        </button>

                        {categorias.map((cat) => (
                            <button
                                key={cat.id}
                                className={`platos-filtro-btn ${
                                    filtro === cat.id ? "activo" : ""
                                }`}
                                onClick={() => setFiltro(cat.id)}
                            >
                                {cat.NombreCategoria}
                            </button>
                        ))}
                    </div>

                    <div className="menus-platos-lista">
                        {platosFiltrados.map((plato) => {
                            const agregado = menuDelDia.some(
                                (item) =>
                                    obtenerIdPlato(item) ===
                                    obtenerIdPlato(plato)
                            )

                            return (
                                <div
                                    key={plato.id}
                                    className="menus-plato-item"
                                    onClick={() => agregarAlMenu(plato)}
                                    title={
                                        agregado
                                            ? "Este plato ya está agregado"
                                            : "Click para agregar al menú"
                                    }
                                >
                                    <img
                                        src={
                                            construirUrlImagen(
                                                plato.imagen_url
                                            ) ||
                                            (IMG_CATEGORIA[
                                                plato.CategoriaId
                                            ] ??
                                                "/CartaCorriente.png")
                                        }
                                        alt={plato.NombrePlato}
                                        className="menus-plato-img"
                                    />

                                    <div className="menus-plato-info">
                                        <p className="menus-plato-nombre">
                                            {plato.NombrePlato}
                                        </p>

                                        <p className="menus-plato-desc">
                                            {plato.Descripcion}
                                        </p>

                                        <p className="menus-plato-precio">
                                            {formatPrecio(plato.Precio)}
                                        </p>
                                    </div>

                                    <span className="menus-plato-add">
                                        {agregado ? "✓" : "＋"}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Columna derecha */}
                <div className="menus-col-menu">
                    <div className="menus-menu-header">
                        <h3 className="menus-col-titulo">
                            Menú del Día
                        </h3>

                        {menuDelDia.length > 0 && (
                            <button
                                className="menus-btn-limpiar"
                                onClick={limpiarMenu}
                            >
                                Limpiar todo
                            </button>
                        )}
                    </div>

                    {menuSubido && (
                        <div className="menus-badge-subido">
                            Menú activo — visible para clientes y meseros
                        </div>
                    )}

                    {menuDelDia.length === 0 ? (
                        <div className="menus-menu-vacio">
                            <p>Aún no hay platos</p>
                            <span>
                                Click en un plato para agregarlo
                            </span>
                        </div>
                    ) : (
                        <>
                            {menuPlatos.length > 0 && (
                                <div className="menus-menu-grupo">
                                    <p className="menus-menu-grupo-label">
                                        Platos
                                    </p>

                                    {menuPlatos.map((plato, i) => (
                                        <div
                                            key={plato._uid}
                                            className="menus-menu-item"
                                        >
                                            <span className="menus-menu-num">
                                                {i + 1}
                                            </span>

                                            <span className="menus-menu-nombre">
                                                {plato.NombrePlato}
                                            </span>

                                            <span className="menus-menu-precio">
                                                {formatPrecio(
                                                    plato.Precio
                                                )}
                                            </span>

                                            <button
                                                className="menus-btn-quitar"
                                                onClick={() =>
                                                    quitarDelMenu(
                                                        plato._uid
                                                    )
                                                }
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {menuBebidas.length > 0 && (
                                <div className="menus-menu-grupo">
                                    <p className="menus-menu-grupo-label">
                                        Bebidas
                                    </p>

                                    {menuBebidas.map((plato, i) => (
                                        <div
                                            key={plato._uid}
                                            className="menus-menu-item"
                                        >
                                            <span className="menus-menu-num">
                                                {i + 1}
                                            </span>

                                            <span className="menus-menu-nombre">
                                                {plato.NombrePlato}
                                            </span>

                                            <span className="menus-menu-precio">
                                                {formatPrecio(
                                                    plato.Precio
                                                )}
                                            </span>

                                            <button
                                                className="menus-btn-quitar"
                                                onClick={() =>
                                                    quitarDelMenu(
                                                        plato._uid
                                                    )
                                                }
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="menus-menu-total">
                                <span>Total platos en menú:</span>

                                <span className="menus-total-num">
                                    {menuDelDia.length}
                                </span>
                            </div>

                            <button
                                className="menus-btn-subir"
                                onClick={() =>
                                    setModalConfirmar(true)
                                }
                            >
                                ↑ Subir Menú del Día
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Confirmación de publicación */}
            {modalConfirmar && (
                <div
                    className="emp-modal-overlay"
                    onClick={() =>
                        setModalConfirmar(false)
                    }
                >
                    <div
                        className="emp-modal menus-modal-confirmar"
                        onClick={(e) =>
                            e.stopPropagation()
                        }
                    >
                        <div className="emp-modal-header">
                            <h2 className="emp-modal-titulo">
                                MENÚ DE HOY
                            </h2>
                        </div>

                        <div className="emp-modal-body">
                            <p className="menus-confirmar-texto">
                                Este será el menú de hoy.
                                <br />
                                ¿Está todo correcto?
                            </p>

                            <div className="menus-confirmar-resumen">
                                <span>
                                    {menuPlatos.length} platos
                                </span>

                                <span>
                                    {menuBebidas.length} bebidas
                                </span>
                            </div>
                        </div>

                        <div className="emp-modal-footer">
                            <button
                                className="emp-btn-cancelar"
                                onClick={() =>
                                    setModalConfirmar(false)
                                }
                            >
                                No
                            </button>

                            <button
                                className="emp-btn-guardar"
                                onClick={confirmarSubida}
                            >
                                ¡Sí, subir!
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Menus
