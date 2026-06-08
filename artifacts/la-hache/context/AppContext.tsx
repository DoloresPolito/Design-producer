import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ActividadTipo = "laboreo" | "uso" | "clima";

export type Actividad = {
  id: string;
  canchaId: string;
  tipo: ActividadTipo;
  subtipo: string;
  fecha: string;
  nota?: string;
  valor?: string;
  desgaste?: string;
  encargado?: string;
};

export type EspacioTipo = "Cancha" | "Pista de Vareo" | "Otro";

export type Espacio = {
  id: string;
  nombre: string;
  tipo: EspacioTipo;
  medidas: string;
  suelo: string;
  orientacion: string;
};

export type StockItem = {
  id: string;
  nombre: string;
  cantidad: number;
  unidad: "kg" | "L";
  alerta: number;
  maximo: number;
  categoria: "fertilizante" | "fitosanitario";
};

export type Movimiento = {
  id: string;
  descripcion: string;
  detalle?: string;
  fecha: string;
  usuario: string;
};

export type Rol = "Lector" | "Editor" | "Administrador" | "Supervisor";

export type Miembro = {
  id: string;
  nombre: string;
  rol: Rol;
  esTu: boolean;
};

export type Pendiente = {
  id: string;
  nombre: string;
  fecha: string;
};

export type ClubInfo = {
  nombre: string;
  deporte: string;
  ubicacion: string;
  correo: string;
  inicio: string;
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

type AppState = {
  clubInfo: ClubInfo;
  espacios: Espacio[];
  miembros: Miembro[];
  pendientes: Pendiente[];
  actividades: Actividad[];
  stock: StockItem[];
  movimientos: Movimiento[];
  canchaSeleccionadaId: string;
  primaryColor: string;
  activeOrgId: string;
};

type AppContextType = AppState & {
  canchas: Espacio[];
  setCanchaSeleccionada: (id: string) => void;
  addActividad: (actividad: Omit<Actividad, "id">) => void;
  updateStock: (id: string, cantidad: number, alerta?: number, maximo?: number) => void;
  addStockItem: (item: Omit<StockItem, "id">) => void;
  addEspacio: (espacio: Omit<Espacio, "id">) => void;
  updateEspacio: (id: string, data: Partial<Omit<Espacio, "id">>) => void;
  updateMiembroRol: (id: string, rol: Rol) => void;
  aprobarPendiente: (id: string, rol: Rol) => void;
  rechazarPendiente: (id: string) => void;
  updateClubInfo: (info: Partial<ClubInfo>) => void;
  updatePrimaryColor: (color: string) => void;
  setActiveOrg: (id: string) => void;
  getActividadesByCancha: (canchaId: string, fecha?: string) => Actividad[];
};

const STORAGE_KEY = "la_hache_data_v4";

const defaultEspacios: Espacio[] = [
  { id: "1", nombre: "Cancha 1", tipo: "Cancha", medidas: "274m x 146m", suelo: "Bermuda híbrida Tiffway 419", orientacion: "Norte-Sur" },
  { id: "2", nombre: "Cancha 2", tipo: "Cancha", medidas: "226m x 125m", suelo: "Rye grass", orientacion: "Este-Oeste" },
  { id: "3", nombre: "Taqueo", tipo: "Cancha", medidas: "180m x 110m", suelo: "Kikuyo", orientacion: "Norte-Sur" },
  { id: "4", nombre: "Pista 1", tipo: "Pista de Vareo", medidas: "2250m", suelo: "Arena", orientacion: "Norte-Sur" },
  { id: "5", nombre: "Pista 2", tipo: "Pista de Vareo", medidas: "2250m", suelo: "Arena", orientacion: "Norte-Sur" },
];

const defaultStock: StockItem[] = [
  { id: "f1", nombre: "Fosfato Diamónico", cantidad: 10, unidad: "kg", alerta: 5, maximo: 50, categoria: "fertilizante" },
  { id: "f2", nombre: "Floranid Permanent", cantidad: 14, unidad: "kg", alerta: 5, maximo: 50, categoria: "fertilizante" },
  { id: "f3", nombre: "Urea", cantidad: 7, unidad: "kg", alerta: 5, maximo: 50, categoria: "fertilizante" },
  { id: "f4", nombre: "Nitrocomplex", cantidad: 45, unidad: "kg", alerta: 10, maximo: 50, categoria: "fertilizante" },
  { id: "f5", nombre: "Sulfato de Hierro", cantidad: 0, unidad: "kg", alerta: 5, maximo: 50, categoria: "fertilizante" },
  { id: "p1", nombre: "Dicamba", cantidad: 10, unidad: "L", alerta: 5, maximo: 60, categoria: "fitosanitario" },
  { id: "p2", nombre: "Abacmetrina", cantidad: 25, unidad: "L", alerta: 5, maximo: 60, categoria: "fitosanitario" },
  { id: "p3", nombre: "Clorpirifós", cantidad: 1, unidad: "L", alerta: 5, maximo: 60, categoria: "fitosanitario" },
  { id: "p4", nombre: "Glifosato", cantidad: 54, unidad: "L", alerta: 10, maximo: 60, categoria: "fitosanitario" },
  { id: "p5", nombre: "Tebuconazole", cantidad: 14, unidad: "L", alerta: 5, maximo: 60, categoria: "fitosanitario" },
];

const defaultMiembros: Miembro[] = [
  { id: "m1", nombre: "Francisco Monzon", rol: "Administrador", esTu: true },
  { id: "m2", nombre: "Marcelo Montes", rol: "Administrador", esTu: false },
  { id: "m3", nombre: "Nicolas Apego", rol: "Editor", esTu: false },
  { id: "m4", nombre: "Tomas Albornoz", rol: "Editor", esTu: false },
  { id: "m5", nombre: "Agustin Vainilla", rol: "Lector", esTu: false },
  { id: "m6", nombre: "Roman Riquelme", rol: "Administrador", esTu: false },
  { id: "m7", nombre: "Jose Balparda", rol: "Supervisor", esTu: false },
];

const defaultPendientes: Pendiente[] = [
  { id: "p1", nombre: "Juan Garbarini Islas", fecha: new Date().toISOString() },
  { id: "p2", nombre: "Hilario Ulloa", fecha: new Date(Date.now() - 86400000).toISOString() },
];

const defaultMovimientos: Movimiento[] = [
  { id: "mv1", descripcion: "Francisco actualizó el stock del fertilizante.", fecha: new Date(Date.now() - 22 * 3600000).toISOString(), usuario: "Francisco" },
  { id: "mv2", descripcion: "Juan utilizó 10 kg de Urea.", detalle: "Fertilizada · Cancha 3 · 29/03", fecha: new Date(Date.now() - 2 * 86400000).toISOString(), usuario: "Juan" },
  { id: "mv3", descripcion: "Francisco utilizó 5 kg de Urea.", detalle: "Fertilizada · Cancha 2 · 28/03", fecha: new Date(Date.now() - 3 * 86400000).toISOString(), usuario: "Francisco" },
  { id: "mv4", descripcion: "Tomas actualizó el stock del fertilizante.", fecha: new Date(Date.now() - 3 * 86400000).toISOString(), usuario: "Tomas" },
  { id: "mv5", descripcion: "Francisco utilizó 10 litros de Glifosato.", detalle: "Fitosanitario · Cancha 1 · 21/03", fecha: new Date(Date.now() - 7 * 86400000).toISOString(), usuario: "Francisco" },
];

const defaultClubInfo: ClubInfo = {
  nombre: "La Hache Polo Club",
  deporte: "Polo",
  ubicacion: "Gonzalo Tanoira 5433, General Rodriguez, Buenos Aires.",
  correo: "lahachepolo@gmail.com",
  inicio: "3 de noviembre del 2019",
};

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    clubInfo: defaultClubInfo,
    espacios: defaultEspacios,
    miembros: defaultMiembros,
    pendientes: defaultPendientes,
    actividades: [],
    stock: defaultStock,
    movimientos: defaultMovimientos,
    canchaSeleccionadaId: "1",
    primaryColor: "#1B4D2E",
    activeOrgId: "1",
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          setState((prev) => ({ ...prev, ...saved }));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((next: AppState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const setCanchaSeleccionada = useCallback((id: string) => {
    setState((prev) => { const next = { ...prev, canchaSeleccionadaId: id }; persist(next); return next; });
  }, [persist]);

  const addActividad = useCallback((actividad: Omit<Actividad, "id">) => {
    setState((prev) => {
      const newAct: Actividad = { ...actividad, id: Date.now().toString() + Math.random().toString(36).substr(2, 6) };
      const espacio = prev.espacios.find((e) => e.id === actividad.canchaId);
      const yo = prev.miembros.find((m) => m.esTu);
      const newMov: Movimiento = {
        id: "mv" + Date.now().toString(),
        descripcion: `${actividad.encargado ?? yo?.nombre ?? "Usuario"} registró ${actividad.subtipo}.`,
        detalle: actividad.valor ? `${actividad.valor} · ${espacio?.nombre ?? "Cancha"} · ${actividad.fecha.slice(8, 10)}/${actividad.fecha.slice(5, 7)}` : undefined,
        fecha: new Date().toISOString(),
        usuario: actividad.encargado ?? yo?.nombre ?? "Usuario",
      };
      const next = { ...prev, actividades: [...prev.actividades, newAct], movimientos: [newMov, ...prev.movimientos] };
      persist(next);
      return next;
    });
  }, [persist]);

  const updateStock = useCallback((id: string, cantidad: number, alerta?: number, maximo?: number) => {
    setState((prev) => {
      const item = prev.stock.find((s) => s.id === id);
      const yo = prev.miembros.find((m) => m.esTu);
      const newMov: Movimiento = { id: "mv" + Date.now().toString(), descripcion: `${yo?.nombre ?? "Usuario"} actualizó el stock de ${item?.nombre ?? "insumo"}.`, fecha: new Date().toISOString(), usuario: yo?.nombre ?? "Usuario" };
      const next = { ...prev, stock: prev.stock.map((s) => s.id === id ? { ...s, cantidad, ...(alerta !== undefined ? { alerta } : {}), ...(maximo !== undefined ? { maximo } : {}) } : s), movimientos: [newMov, ...prev.movimientos] };
      persist(next);
      return next;
    });
  }, [persist]);

  const addStockItem = useCallback((item: Omit<StockItem, "id">) => {
    setState((prev) => {
      const yo = prev.miembros.find((m) => m.esTu);
      const newItem: StockItem = { ...item, id: "s" + Date.now().toString() };
      const newMov: Movimiento = { id: "mv" + Date.now().toString(), descripcion: `${yo?.nombre ?? "Usuario"} agregó ${item.nombre} al stock.`, fecha: new Date().toISOString(), usuario: yo?.nombre ?? "Usuario" };
      const next = { ...prev, stock: [...prev.stock, newItem], movimientos: [newMov, ...prev.movimientos] };
      persist(next);
      return next;
    });
  }, [persist]);

  const addEspacio = useCallback((espacio: Omit<Espacio, "id">) => {
    setState((prev) => {
      const next = { ...prev, espacios: [...prev.espacios, { ...espacio, id: Date.now().toString() }] };
      persist(next);
      return next;
    });
  }, [persist]);

  const updateEspacio = useCallback((id: string, data: Partial<Omit<Espacio, "id">>) => {
    setState((prev) => {
      const next = { ...prev, espacios: prev.espacios.map((e) => e.id === id ? { ...e, ...data } : e) };
      persist(next);
      return next;
    });
  }, [persist]);

  const updateMiembroRol = useCallback((id: string, rol: Rol) => {
    setState((prev) => {
      const next = { ...prev, miembros: prev.miembros.map((m) => m.id === id ? { ...m, rol } : m) };
      persist(next);
      return next;
    });
  }, [persist]);

  const aprobarPendiente = useCallback((id: string, rol: Rol) => {
    setState((prev) => {
      const pendiente = prev.pendientes.find((p) => p.id === id);
      if (!pendiente) return prev;
      const newMiembro: Miembro = { id: "m" + Date.now().toString(), nombre: pendiente.nombre, rol, esTu: false };
      const next = { ...prev, pendientes: prev.pendientes.filter((p) => p.id !== id), miembros: [...prev.miembros, newMiembro] };
      persist(next);
      return next;
    });
  }, [persist]);

  const rechazarPendiente = useCallback((id: string) => {
    setState((prev) => {
      const next = { ...prev, pendientes: prev.pendientes.filter((p) => p.id !== id) };
      persist(next);
      return next;
    });
  }, [persist]);

  const updateClubInfo = useCallback((info: Partial<ClubInfo>) => {
    setState((prev) => {
      const next = { ...prev, clubInfo: { ...prev.clubInfo, ...info } };
      persist(next);
      return next;
    });
  }, [persist]);

  const updatePrimaryColor = useCallback((color: string) => {
    setState((prev) => {
      const next = { ...prev, primaryColor: color };
      persist(next);
      return next;
    });
  }, [persist]);

  const setActiveOrg = useCallback((id: string) => {
    setState((prev) => {
      const next = { ...prev, activeOrgId: id };
      persist(next);
      return next;
    });
  }, [persist]);

  const getActividadesByCancha = useCallback(
    (canchaId: string, fecha?: string) => state.actividades.filter((a) => a.canchaId === canchaId && (!fecha || a.fecha.startsWith(fecha))),
    [state.actividades]
  );

  return (
    <AppContext.Provider value={{
      ...state,
      canchas: state.espacios,
      setCanchaSeleccionada,
      addActividad,
      updateStock,
      addStockItem,
      addEspacio,
      updateEspacio,
      updateMiembroRol,
      aprobarPendiente,
      rechazarPendiente,
      updateClubInfo,
      updatePrimaryColor,
      setActiveOrg,
      getActividadesByCancha,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
