import { 
  Inbox, Users, BookOpen, MessageSquareQuote, Newspaper, Calendar, 
  FileText, AppWindow, Briefcase, Lightbulb, Package, 
  Layers, LayoutGrid, ShieldCheck, AlertCircle, Zap, 
  ListChecks, HelpCircle, Megaphone, Images, LayoutDashboard, Tags, Cookie, GraduationCap
} from "lucide-react";

export const menu = [
  {
    category: "Publicar",
    items: [
      { label: "Actualidad", icon: Newspaper, to: "/actualidad", color: "bg-[#ccf0f9]" },
      { label: "Eventos", icon: Calendar, to: "/eventos", color: "bg-[#e0f7f5]" },
      { label: "Informes", icon: FileText, to: "/informes", color: "bg-[#f5ecf8]" },
      { label: "Prensa", icon: Megaphone, to: "/prensa", color: "bg-[#fce8ef]" },
      { label: "Imágenes y PDF", icon: Images, to: "/imágenes", color: "bg-[#ccf0f9]" },
      { label: "Portada y destacados", icon: LayoutDashboard, to: "/portada", color: "bg-[#e0f7f5]" },
    ]
  },
  {
    category: "Productos",
    items: [
      { label: "Aplicaciones", icon: AppWindow, to: "/aplicaciones", color: "bg-[#ccf0f9]" },
      { label: "Consultorías", icon: Briefcase, to: "/consultorias", color: "bg-[#f5ecf8]" },
      { label: "Cursos", icon: GraduationCap, to: "/cursos", color: "bg-[#e0f7f5]" },
    ]
  },
  {
    category: "Soluciones",
    items: [
      { label: "Soluciones", icon: Lightbulb, to: "/soluciones", color: "bg-[#ccf0f9]" },
      { label: "Packs", icon: Package, to: "/packs", color: "bg-[#e0f7f5]" },
      { label: "Ámbitos", icon: Layers, to: "/ambitos", color: "bg-[#f5ecf8]" },
      { label: "Sectores", icon: LayoutGrid, to: "/sectores", color: "bg-[#fce8ef]" },
      { label: "Soluciones-Ámbitos", icon: ListChecks, to: "/soluciones-ambitos", color: "bg-[#ccf0f9]" },
      { label: "Soluciones-Ámbitos-Sectores", icon: Layers, to: "/soluciones-ambitos-sectores", color: "bg-[#e0f7f5]" },
    ],
  },
  {
    category: "Contenido de las soluciones",
    items: [
      { label: "Beneficios", icon: ShieldCheck, to: "/beneficios", color: "bg-[#e0f7f5]" },
      { label: "Problemas", icon: AlertCircle, to: "/problemas", color: "bg-[#fce8ef]" },
      { label: "Casos de uso", icon: Zap, to: "/casos-de-uso", color: "bg-[#ccf0f9]" },
      { label: "Características", icon: ListChecks, to: "/caracteristicas", color: "bg-[#f5ecf8]" },
      { label: "FAQ", icon: HelpCircle, to: "/faq", color: "bg-[#e0f7f5]" },
    ],
  },
  {
    category: "Clientes",
    items: [
      { label: "Clientes", icon: Users, to: "/clientes", color: "bg-[#f5ecf8]" },
      { label: "Historias", icon: BookOpen, to: "/historias", color: "bg-[#e0f7f5]" },
      { label: "Testimonios", icon: MessageSquareQuote, to: "/testimonios", color: "bg-[#fce8ef]" },
    ],
  },
  {
    category: "Listas y legal",
    items: [
      { label: "Categorías", icon: Tags, to: "/categorías", color: "bg-[#f5ecf8]" },
      { label: "Cookies", icon: Cookie, to: "/cookies", color: "bg-[#fce8ef]" },
    ],
  },
  {
    category: "Contactos",
    items: [
      { label: "Contactos web", icon: Inbox, to: "/contactos-web", color: "bg-[#fce8ef]" },
    ],
  },
];
