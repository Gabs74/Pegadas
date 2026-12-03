import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ProvedorFotos } from './contexto/FotosContexto';
import TelaInicio from './telas/TelaInicio';
import TelaCamera from './telas/TelaCamera';
import TelaMapa from './telas/TelaMapa';
import TelaLugar from './telas/TelaLugar';
import TelaGaleria from './telas/TelaGaleria';
import TelaDetalhe from './telas/TelaDetalhe';
import { cores } from './tema';

const telas = {
  Inicio: { componente: TelaInicio, titulo: 'Pegadas' },
  Camera: { componente: TelaCamera, titulo: 'Nova foto' },
  Mapa: { componente: TelaMapa, titulo: 'Mapa de pegadas' },
  Lugar: { componente: TelaLugar, titulo: 'Fotos deste lugar' },
  Galeria: { componente: TelaGaleria, titulo: 'Galeria' },
  Detalhe: { componente: TelaDetalhe, titulo: 'Detalhes da foto' },
};

export default function App() {
  // pilha de telas: a última da lista é a que aparece
  const [pilha, setPilha] = useState([{ nome: 'Inicio', params: {} }]);
  const atual = pilha[pilha.length - 1];

  const navegacao = {
    navigate: (nome, params = {}) => setPilha((antiga) => [...antiga, { nome, params }]),
    goBack: () => setPilha((antiga) => (antiga.length > 1 ? antiga.slice(0, -1) : antiga)),
  };

  // botão voltar do Android
  useEffect(() => {
    const assinatura = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.length > 1) {
        navegacao.goBack();
        return true;
      }
      return false;
    });
    return () => assinatura.remove();
  });

  const Tela = telas[atual.nome].componente;

  return (
    <SafeAreaProvider>
      <ProvedorFotos>
        <StatusBar style="light" />
        <SafeAreaView style={estilos.fundo} edges={['top']}>
          <View style={estilos.cabecalho}>
            {pilha.length > 1 && (
              <Pressable onPress={navegacao.goBack} style={estilos.voltar} hitSlop={12}>
                <Text style={estilos.voltarTexto}>‹</Text>
              </Pressable>
            )}
            <Text style={estilos.titulo}>{telas[atual.nome].titulo}</Text>
          </View>
        </SafeAreaView>

        <View style={{ flex: 1 }}>
          <Tela key={pilha.length} navigation={navegacao} route={{ params: atual.params }} />
        </View>
      </ProvedorFotos>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  fundo: { backgroundColor: cores.primaria },
  cabecalho: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  voltar: { marginRight: 12, paddingRight: 4 },
  voltarTexto: { color: '#fff', fontSize: 34, lineHeight: 36, fontWeight: 'bold' },
  titulo: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
});
