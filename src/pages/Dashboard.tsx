import { Link } from "react-router-dom";
import Header from "../components/layout/Header";
import { menu } from "../config/menu";

export default function Dashboard() {
  return (
    <>
      <Header title="Inicio" subtitle="Panel principal de administración de NormaPro Store" />
      <div className="p-4 md:p-10">
        <div className="relative overflow-hidden bg-surface rounded-[10px] p-8 mb-10 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
          <h2 className="text-[28px] font-black tracking-[-0.02em] mb-2">Bienvenido al editor de NormaPro</h2>
          <p className="text-text-muted text-[15px]">Desde aquí se cambia lo que sale en la web: noticias, productos, soluciones y clientes.</p>
          <span aria-hidden="true" className="absolute left-8 bottom-0 h-1 w-24 rounded-t bg-gradient-to-r from-[#64d8cc] via-[#00b2e3] to-[#ef8aab]" />
        </div>

        {menu.map((group) => (
          <div key={group.category} className="mb-10">
            <h3 className="text-[20px] font-extrabold text-text-primary mb-4">
              {group.category}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {group.items.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="bg-surface rounded-[10px] border border-transparent p-5 shadow-[0_4px_16px_rgba(1,13,61,0.06)] hover:border-accent transition-colors group"
                >
                  <div className={`w-10 h-10 rounded-[10px] ${item.color} flex items-center justify-center text-text-primary mb-3`}>
                    <item.icon size={20} />
                  </div>
                  <h4 className="text-[15px] font-bold text-text-primary">{item.label}</h4>
                  <p className="text-[13px] text-text-muted mt-1">Gestionar registros</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}