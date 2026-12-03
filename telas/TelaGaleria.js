import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GradeFotos from '../componentes/GradeFotos';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { cores } from '../tema';

export default function TelaGaleria({ navigation }) {
  const { fotos } = useFotos();

  const vazio = (
    <View style={estilos.vazio}>
      <Text style={estilos.vazioIcone}>🖼️</Text>
      <Text style={estilos.vazioTitulo}>Nenhuma foto ainda</Text>
      <Text style={estilos.vazioTexto}>Tire sua primeira foto para começar a deixar pegadas.</Text>
      <Botao titulo="📷  Tirar foto" aoTocar={() => navigation.navigate('Camera')} />
    </View>
  );

  return (
    <View style={estilos.tela}>
      <GradeFotos
        fotos={fotos}
        vazio={vazio}
        aoTocarFoto={(foto) => navigation.navigate('Detalhe', { id: foto.id })}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  vazio: { flex: 1, justifyContent: 'center', padding: 24 },
  vazioIcone: { fontSize: 56, textAlign: 'center' },
  vazioTitulo: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginTop: 8, color: cores.texto },
  vazioTexto: { fontSize: 15, color: cores.textoSuave, textAlign: 'center', marginVertical: 12 },
});
