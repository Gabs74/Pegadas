import React from 'react';
import { FlatList, Pressable, Image, useWindowDimensions } from 'react-native';

const colunas = 3;
const espaco = 4;

// Grade de miniaturas usada na Galeria e na tela do Lugar
export default function GradeFotos({ fotos, aoTocarFoto, topo, vazio }) {
  const { width: largura } = useWindowDimensions();
  const tamanho = (largura - espaco * (colunas + 1)) / colunas;

  return (
    <FlatList
      data={fotos}
      keyExtractor={(foto) => foto.id}
      numColumns={colunas}
      contentContainerStyle={{ padding: espaco / 2, flexGrow: 1 }}
      ListHeaderComponent={topo}
      ListEmptyComponent={vazio}
      renderItem={({ item: foto }) => (
        <Pressable onPress={() => aoTocarFoto(foto)} style={{ margin: espaco / 2 }}>
          <Image
            source={{ uri: foto.uri }}
            style={{ width: tamanho, height: tamanho, borderRadius: 6, backgroundColor: '#ddd' }}
          />
        </Pressable>
      )}
    />
  );
}
