import React, { createContext, useContext, useMemo, useState } from 'react';
import { agruparPorLugar } from '../util/lugares';

// Guarda a lista de fotos para todas as telas usarem a mesma.
// Cada foto: { id, uri, data, coords: { latitude, longitude } ou null, endereco }
const FotosContexto = createContext(null);

export function ProvedorFotos({ children }) {
  const [fotos, setFotos] = useState([]);

  function adicionarFoto(foto) {
    // a mais nova fica no começo
    setFotos((atuais) => [foto, ...atuais]);
  }

  function removerFoto(id) {
    setFotos((atuais) => atuais.filter((foto) => foto.id !== id));
  }

  // lugares = bolinhas do mapa, recalculadas quando as fotos mudam
  const lugares = useMemo(() => agruparPorLugar(fotos), [fotos]);

  return (
    <FotosContexto.Provider value={{ fotos, lugares, adicionarFoto, removerFoto }}>
      {children}
    </FotosContexto.Provider>
  );
}

export function useFotos() {
  return useContext(FotosContexto);
}
