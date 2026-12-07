import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";

export default function Layout() {
  // En pantallas pequeñas el menú lateral se abre por encima y se cierra al elegir una página.
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="min-h-screen bg-surface-alt flex">
      <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />
      <div className="flex-1 min-w-0 min-h-screen">
        <div className="lg:hidden flex items-center gap-3 h-14 px-4 bg-surface border-b border-border">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir el menú"
            className="w-10 h-10 grid place-items-center rounded-[10px] hover:bg-surface-hover cursor-pointer"
          >
            <Menu size={22} />
          </button>
          <img src="/logo.png" alt="NormaPro" className="h-7 w-auto" />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
