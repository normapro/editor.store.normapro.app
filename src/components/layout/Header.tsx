import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, KeyRound, Users, Moon, Sun } from "lucide-react";
import { clearEditorToken, getEditorUsuario } from "../../auth/session";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const location = useLocation();
  const navigate = useNavigate();
  const usuario = getEditorUsuario();
  const nombre = usuario?.nombre || usuario?.email || "Sesión actual";
  // Iniciales del nombre (dos como mucho) para el círculo del menú.
  const iniciales = (usuario?.nombre || usuario?.email || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");

  // «dashboard» es la propia página de inicio: no se repite en las migas.
  const pathSegments = location.pathname.split("/").filter((segment) => segment && segment !== "dashboard");

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    clearEditorToken();
    navigate("/inicio-sesion");
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDarkMode ? "dark" : "light");
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  return (
    <header className="min-h-[76px] py-3 bg-surface border-b border-border flex items-center justify-between gap-4 px-4 md:px-8">


      <div className="flex flex-col gap-1  w-full ">

        {/* Titulo y subtitulo */}
        <div className="flex items-baseline gap-3">
          <h1 className="text-[24px] font-extrabold tracking-[-0.01em]">
            {title}
          </h1>

          {subtitle && (
            <p className="hidden sm:block text-[14px] text-text-muted">
              {subtitle}
            </p>
          )}
        </div>

        {/* Migas de pan (abajo) */}
        <nav className="flex items-center gap-1 text-[12px] text-text-muted">
          <Link to="/dashboard" className="hover:text-text-secondary transition-colors">
            Inicio
          </Link>

          {pathSegments.map((segment, index) => {
            const to = `/${pathSegments.slice(0, index + 1).join("/")}`;
            const isLast = index === pathSegments.length - 1;
            const label = decodeURIComponent(segment)
              .replace(/-/g, " ")
              .replace(/\b\w/g, (char) => char.toUpperCase());

            return (
              <div key={to} className="flex items-center gap-1">
                <span>/</span>
                {isLast ? (
                  <span className="text-text-secondary">{label}</span>
                ) : (
                  <Link to={to} className="hover:text-text-secondary transition-colors">
                    {label}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

      </div>


      <div className="flex shrink-0 items-center gap-3">
        {/* Modo oscuro */}
        <button
          type="button"
          onClick={() => setIsDarkMode((prev) => !prev)}
          className={`h-9 rounded-full border border-border px-2.5 flex items-center gap-2 text-[12px] font-medium transition-colors cursor-pointer ${
            isDarkMode ? "bg-[#111827] text-[#E5E7EB]" : "bg-surface text-text-secondary"
          }`}
          aria-pressed={isDarkMode}
          title="Cambiar modo oscuro"
        >
          {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
          <span>{isDarkMode ? "Oscuro" : "Claro"}</span>
        </button>

        {/* Avatar y menú */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-white text-[13px] font-extrabold cursor-pointer"
            title={nombre}
            aria-label={`Menú de ${nombre}`}
          >
            {iniciales}
          </button>

          {/* Desplegable de perfil*/}
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-[10px] border border-border bg-surface shadow-[0_8px_24px_rgba(1,13,61,0.12)] p-1.5 z-20">
              <div className="px-3 py-2 border-b border-border mb-1 flex flex-col">
                <span className="text-[13px] font-extrabold text-text-primary truncate">{nombre}</span>
                <span className="text-[12px] text-text-muted">{usuario?.rol === "admin" ? "Administrador" : "Edita contenido"}</span>
              </div>
              <Link
                to="/mi-contraseña"
                onClick={() => setIsUserMenuOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-text-secondary hover:bg-surface-hover transition-colors"
              >
                <KeyRound size={15} />
                Cambiar mi contraseña
              </Link>
              {usuario?.rol === "admin" && (
                <Link
                  to="/usuarios"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-text-secondary hover:bg-surface-hover transition-colors"
                >
                  <Users size={15} />
                  Usuarios y permisos
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-danger hover:bg-danger/10 transition-colors cursor-pointer"
              >
                <LogOut size={15} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
