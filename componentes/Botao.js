import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { cores } from '../tema';

// tipo: 'primario', 'secundario' ou 'perigo'
export default function Botao({ titulo, aoTocar, tipo = 'primario', desativado = false }) {
  let fundo = estilos.primario;
  if (tipo === 'secundario') fundo = estilos.secundario;
  if (tipo === 'perigo') fundo = estilos.perigo;

  const corTexto = tipo === 'secundario' ? estilos.textoSecundario : estilos.texto;

  return (
    <Pressable
      onPress={aoTocar}
      disabled={desativado}
      style={({ pressed: apertado }) => [
        estilos.base,
        fundo,
        (apertado || desativado) && { opacity: 0.6 },
      ]}>
      <Text style={corTexto}>{titulo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 6,
  },
  primario: { backgroundColor: cores.primaria },
  secundario: { backgroundColor: cores.cartao, borderWidth: 1.5, borderColor: cores.primaria },
  perigo: { backgroundColor: cores.perigo },
  texto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  textoSecundario: { color: cores.primaria, fontSize: 16, fontWeight: '600' },
});
