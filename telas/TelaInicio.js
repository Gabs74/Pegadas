import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { cores } from '../tema';

export default function TelaInicio({ navigation }) {
  const { fotos, lugares } = useFotos();

  return (
    <View style={estilos.tela}>
      <View style={estilos.topo}>
        <Text style={estilos.icone}>👣</Text>
        <Text style={estilos.titulo}>Pegadas</Text>
        <Text style={estilos.subtitulo}>
          Tire fotos e veja no mapa cada lugar por onde você passou.
        </Text>
      </View>

      <View style={estilos.contadores}>
        <View style={estilos.contador}>
          <Text style={estilos.numero}>{fotos.length}</Text>
          <Text style={estilos.rotulo}>{fotos.length === 1 ? 'foto' : 'fotos'}</Text>
        </View>
        <View style={estilos.contador}>
          <Text style={estilos.numero}>{lugares.length}</Text>
          <Text style={estilos.rotulo}>{lugares.length === 1 ? 'lugar' : 'lugares'}</Text>
        </View>
      </View>

      <View>
        <Botao titulo="📷  Tirar foto" aoTocar={() => navigation.navigate('Camera')} />
        <Botao titulo="🗺️  Mapa de pegadas" tipo="secundario" aoTocar={() => navigation.navigate('Mapa')} />
        <Botao titulo="🖼️  Galeria" tipo="secundario" aoTocar={() => navigation.navigate('Galeria')} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo, padding: 24, justifyContent: 'space-between' },
  topo: { alignItems: 'center', marginTop: 32 },
  icone: { fontSize: 64 },
  titulo: { fontSize: 36, fontWeight: 'bold', color: cores.primariaEscura, marginTop: 8 },
  subtitulo: { fontSize: 16, color: cores.textoSuave, textAlign: 'center', marginTop: 8 },
  contadores: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  contador: {
    backgroundColor: cores.cartao,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  numero: { fontSize: 28, fontWeight: 'bold', color: cores.primaria },
  rotulo: { fontSize: 14, color: cores.textoSuave },
});
