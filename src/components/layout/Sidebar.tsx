import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, ChevronDown, House } from "lucide-react";
import { menu } from "../../config/menu";

interface SidebarProps {
  abierto: boolean;
  onCerrar: () => void;
}

export default function Sidebar({ abierto, onCerrar }: SidebarProps) {
  // Los grupos salen abiertos: se guarda solo cuáles ha cerrado el usuario.
  const [closedCategories, setClosedCategories] = useState<Record<string, boolean>>({});
  const [consulta, setConsulta] = useState("");
  const { pathname } = useLocation();
  // Nombre de la pantalla actual para el enlace «¿Para qué sirve…?» del manual.
  const pantalla = pathname === "/dashboard"
    ? "Inicio"
    : menu.flatMap((group) => group.items).find((item) => decodeURI(pathname).startsWith(item.to))?.label;

  const abrirManual = (destino: string) => window.open(destino, "_blank", "noopener");

  const toggleCategory = (category: string) => {
    setClosedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `flex shrink-0 items-center gap-3 h-10 px-3 rounded-[10px] text-[14px] transition-colors ${
      isActive ? "bg-[#eaeaf2] font-bold text-text-primary" : "font-medium text-text-primary hover:bg-surface-hover"
    }`;

  return (
    <>
    {abierto && <div aria-hidden="true" onClick={onCerrar} className="lg:hidden fixed inset-0 z-30 bg-[rgba(1,13,61,0.35)]" />}
    <aside className={`fixed inset-y-0 left-0 z-40 lg:sticky lg:top-0 lg:z-auto h-screen w-[260px] shrink-0 bg-surface flex flex-col border-r border-border text-text-primary transition-transform duration-150 ${abierto ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
      <div className="flex items-center px-5 h-[76px] border-b border-border">
        <Link to="/dashboard" onClick={onCerrar} aria-label="Inicio del editor">
          <img src="/logo.png" alt="NormaPro" className="h-8 w-auto" />
        </Link>
      </div>

      <nav aria-label="Menú del editor" className="flex-1 py-4 px-3 overflow-y-auto flex flex-col gap-1">
        <NavLink to="/dashboard" onClick={onCerrar} className={itemClass}>
          <House size={18} />
          <span>Inicio</span>
        </NavLink>

        {menu.map((group) => {
          const isOpen = !closedCategories[group.category];
          return (
            <div key={group.category} className="flex flex-col mt-3">
              <button
                type="button"
                onClick={() => toggleCategory(group.category)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between px-3 h-8 rounded-[7px] text-[12px] font-extrabold text-text-muted hover:text-text-primary transition-colors cursor-pointer"
              >
                <span>{group.category}</span>
                <ChevronDown size={14} className={`transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <NavLink key={item.to} to={item.to} onClick={onCerrar} className={itemClass}>
                      <item.icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-border p-3 flex flex-col gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (consulta.trim()) abrirManual(`/manual/index.html?q=${encodeURIComponent(consulta.trim())}`);
          }}
        >
          <label htmlFor="consulta-manual" className="sr-only">Buscar en el manual</label>
          <div className="flex items-center gap-2 h-10 px-3 rounded-[10px] border border-border bg-surface-alt focus-within:border-[#A6CBF3]">
            <BookOpen size={16} className="text-text-muted shrink-0" />
            <input
              id="consulta-manual"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="¿Qué quieres consultar?"
              className="w-full bg-transparent text-[13px] text-text-primary placeholder:text-text-muted outline-none"
            />
          </div>
        </form>
        <a
          href={`/manual/index.html?ruta=${encodeURIComponent(decodeURI(pathname))}`}
          target="_blank"
          rel="noopener"
          className="px-1 text-[13px] font-bold text-[#0B7FA6] hover:underline"
        >
          {pantalla ? `¿Para qué sirve «${pantalla}»?` : "Abrir el manual"}
        </a>
      </div>
    </aside>
    </>
  );
}
