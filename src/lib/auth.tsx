import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, type User, type DriverProfile } from './api';

type AuthCtx = {
  user: User | null;
  driver: DriverProfile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};
const Ctx = createContext<AuthCtx>({ user:null, driver:null, loading:true, refresh: async()=>{}, logout: async()=>{} });

export function AuthProvider({children}:{children:React.ReactNode}) {
  const [user, setUser] = useState<User|null>(null);
  const [driver, setDriver] = useState<DriverProfile|null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try { const r = await api.me(); setUser(r.user); setDriver(r.driver ?? null); }
    catch { setUser(null); setDriver(null); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  const logout = async () => { await api.logout(); setUser(null); setDriver(null); };
  return <Ctx.Provider value={{user, driver, loading, refresh, logout}}>{children}</Ctx.Provider>;
}
export function useAuth(){ return useContext(Ctx); }
