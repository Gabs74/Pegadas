import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { formatarData, formatarCoords, abrirNoGoogleMaps } from '../util/lugares';
import { cores } from '../tema';

// No celular usa o Alert, no navegador usa o confirm (o Alert não funciona na web)
function confirmar(titulo, mensagem, aoConfirmar) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: aoConfirmar },
  ]);
}

export default function TelaDetalhe({ route, navigation }) {
  const { id } = route.params;
  const { fotos, removerFoto } = useFotos();
  const foto = fotos.find((item) => item.id === id);

  if (!foto) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.textoSuave}>Esta foto não existe mais.</Text>
        <Botao titulo="Voltar" aoTocar={() => navigation.goBack()} />
      </View>
    );
  }

  function excluir() {
    confirmar('Excluir foto', 'Tem certeza? Essa ação não pode ser desfeita.', () => {
      navigation.goBack();
      removerFoto(foto.id);
    });
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      <Image source={{ uri: foto.uri }} style={estilos.imagem} resizeMode="cover" />

      <View style={estilos.cartao}>
        <Text style={estilos.rotulo}>📅 Data</Text>
        <Text style={estilos.valor}>{formatarData(foto.data)}</Text>

        <Text style={estilos.rotulo}>📍 Local</Text>
        {foto.coords ? (
          <>
            {foto.endereco && <Text style={estilos.valor}>{foto.endereco}</Text>}
            <Text style={foto.endereco ? estilos.textoSuave : estilos.valor}>
              {formatarCoords(foto.coords.latitude, foto.coords.longitude)}
            </Text>
          </>
        ) : (
          <Text style={estilos.textoSuave}>Local não disponível para esta foto.</Text>
        )}
      </View>

      <View style={{ paddingHorizontal: 16 }}>
        {foto.coords && (
          <Botao
            titulo="🗺️  Ver no Google Maps"
            tipo="secundario"
            aoTocar={() => abrirNoGoogleMaps(foto.coords.latitude, foto.coords.longitude)}
          />
        )}
        <Botao titulo="🗑️  Excluir foto" tipo="perigo" aoTocar={excluir} />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: cores.fundo },
  imagem: { width: '100%', aspectRatio: 3 / 4, backgroundColor: '#ddd' },
  cartao: {
    backgroundColor: cores.cartao,
    margin: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  rotulo: { fontSize: 13, color: cores.textoSuave, marginTop: 8, fontWeight: '600' },
  valor: { fontSize: 16, color: cores.texto, marginTop: 2 },
  textoSuave: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
});
