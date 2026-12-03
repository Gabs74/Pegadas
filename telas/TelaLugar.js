import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GradeFotos from '../componentes/GradeFotos';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { formatarCoords, abrirNoGoogleMaps } from '../util/lugares';
import { cores } from '../tema';

// Todas as fotos de um mesmo lugar (uma bolinha do mapa)
export default function TelaLugar({ route, navigation }) {
  const { id } = route.params;
  const { lugares } = useFotos();
  const lugar = lugares.find((item) => item.id === id);

  if (!lugar) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.sub}>Não há mais fotos neste lugar.</Text>
        <Botao titulo="Voltar" aoTocar={() => navigation.goBack()} />
      </View>
    );
  }

  const quantidade = lugar.fotos.length;

  const topo = (
    <View style={estilos.cartao}>
      <Text style={estilos.titulo}>📍 {lugar.endereco || 'Lugar sem endereço'}</Text>
      <Text style={estilos.sub}>{formatarCoords(lugar.latitude, lugar.longitude)}</Text>
      <Text style={estilos.sub}>
        {quantidade} {quantidade === 1 ? 'foto tirada aqui' : 'fotos tiradas aqui'}
      </Text>
      <Botao
        titulo="🗺️  Ver no Google Maps"
        tipo="secundario"
        aoTocar={() => abrirNoGoogleMaps(lugar.latitude, lugar.longitude)}
      />
    </View>
  );

  return (
    <View style={estilos.tela}>
      <GradeFotos
        fotos={lugar.fotos}
        topo={topo}
        aoTocarFoto={(foto) => navigation.navigate('Detalhe', { id: foto.id })}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: cores.fundo },
  cartao: {
    backgroundColor: cores.cartao,
    margin: 6,
    marginBottom: 8,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  titulo: { fontSize: 17, fontWeight: 'bold', color: cores.texto },
  sub: { fontSize: 14, color: cores.textoSuave, marginTop: 4 },
});
