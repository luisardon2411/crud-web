import React, { createContext, useContext, useMemo, useState } from 'react';
import { getToken, getUser, setSession as save, clearSession } from '../api';

const Ctx = createContext(null);

export function AuthProvider({ children }){
  const [token, setToken] = useState(() => getToken());
  const [user, setUser]   = useState(() => getUser());

  const value = useMemo(() => ({
    token, user,
    setSession: ({ token, user }) => { save({ token, user }); setToken(token); setUser(user); },
    logout: () => { clearSession(); setToken(''); setUser(null); }
  }), [token, user]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAuth(){ return useContext(Ctx); }
