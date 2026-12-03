import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, PanResponder, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { cores } from '../tema';

// O mapa é montado com "pedaços" de imagem (tiles) do OpenStreetMap,
// um do lado do outro, e as bolinhas ficam por cima na posição certa.
const tamanhoTile = 256;
const zoomMinimo = 3;
const zoomMaximo = 18;

// converte latitude/longitude em pixel no mapa inteiro (projeção do Google/OSM)
function paraPixel(latitude, longitude, zoom) {
  const escala = tamanhoTile * Math.pow(2, zoom);
  const lat = Math.max(Math.min(latitude, 85), -85);
  const rad = (lat * Math.PI) / 180;
  const x = ((longitude + 180) / 360) * escala;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * escala;
  return { x, y };
}

// o caminho contrário: pixel para latitude/longitude
function paraCoords(x, y, zoom) {
  const escala = tamanhoTile * Math.pow(2, zoom);
  const longitude = (x / escala) * 360 - 180;
  const latitude = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / escala))) * 180) / Math.PI;
  return { latitude, longitude };
}

// escolhe o centro e o zoom para todas as bolinhas caberem na tela
function enquadrar(lugares, largura, altura) {
  const latitudes = lugares.map((lugar) => lugar.latitude);
  const longitudes = lugares.map((lugar) => lugar.longitude);
  const centro = {
    latitude: (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
    longitude: (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
  };

  for (let zoom = 16; zoom > zoomMinimo; zoom--) {
    const pontos = lugares.map((lugar) => paraPixel(lugar.latitude, lugar.longitude, zoom));
    const xs = pontos.map((ponto) => ponto.x);
    const ys = pontos.map((ponto) => ponto.y);
    const cabeNaLargura = Math.max(...xs) - Math.min(...xs) < largura - 80;
    const cabeNaAltura = Math.max(...ys) - Math.min(...ys) < altura - 160;
    if (cabeNaLargura && cabeNaAltura) return { centro, zoom };
  }
  return { centro, zoom: zoomMinimo };
}

export default function TelaMapa({ navigation }) {
  const { lugares, fotos } = useFotos();
  const [tamanho, setTamanho] = useState(null);
  const [centro, setCentro] = useState(null);
  const [zoom, setZoom] = useState(15);
  const [arrasto, setArrasto] = useState({ x: 0, y: 0 });
  const [minhaPosicao, setMinhaPosicao] = useState(null);
  const [localLiberado, setLocalLiberado] = useState(null);
  const [terminouBusca, setTerminouBusca] = useState(false);

  // pede a localização para mostrar o pontinho azul de onde você está
  useEffect(() => {
    async function buscarPosicao() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocalLiberado(status === 'granted');
        if (status === 'granted') {
          const posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          setMinhaPosicao({ latitude: posicao.coords.latitude, longitude: posicao.coords.longitude });
        }
      } catch (erro) {
        setMinhaPosicao(null);
      } finally {
        setTerminouBusca(true);
      }
    }
    buscarPosicao();
  }, []);

  // define onde o mapa começa, assim que sabemos o tamanho da tela
  useEffect(() => {
    if (!tamanho || centro) return;

    if (lugares.length > 0) {
      const enquadramento = enquadrar(lugares, tamanho.largura, tamanho.altura);
      setCentro(enquadramento.centro);
      setZoom(enquadramento.zoom);
    } else if (minhaPosicao) {
      setCentro(minhaPosicao);
      setZoom(15);
    } else if (terminouBusca) {
      // sem fotos e sem localização: mostra o Brasil
      setCentro({ latitude: -14.2, longitude: -51.9 });
      setZoom(4);
    }
  }, [tamanho, centro, lugares, minhaPosicao, terminouBusca]);

  // arrastar o mapa com o dedo (ou o mouse)
  const controleArrasto = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (evento, gesto) => Math.abs(gesto.dx) + Math.abs(gesto.dy) > 6,
        onPanResponderMove: (evento, gesto) => setArrasto({ x: gesto.dx, y: gesto.dy }),
        onPanResponderRelease: (evento, gesto) => {
          if (!centro) return;
          const pixelCentro = paraPixel(centro.latitude, centro.longitude, zoom);
          setCentro(paraCoords(pixelCentro.x - gesto.dx, pixelCentro.y - gesto.dy, zoom));
          setArrasto({ x: 0, y: 0 });
        },
        onPanResponderTerminate: () => setArrasto({ x: 0, y: 0 }),
      }),
    [centro, zoom]
  );

  function aoMedir(evento) {
    const { width, height } = evento.nativeEvent.layout;
    setTamanho({ largura: width, altura: height });
  }

  const semLocal = fotos.filter((foto) => !foto.coords).length;

  // enquanto não sabe o tamanho da tela ou onde centralizar
  if (!tamanho || !centro) {
    return (
      <View style={estilos.centro} onLayout={aoMedir}>
        <ActivityIndicator size="large" color={cores.primaria} />
        <Text style={estilos.carregando}>Carregando mapa...</Text>
      </View>
    );
  }

  // canto superior esquerdo da tela, em pixels do mapa
  const pixelCentro = paraPixel(centro.latitude, centro.longitude, zoom);
  const origemX = pixelCentro.x - tamanho.largura / 2 - arrasto.x;
  const origemY = pixelCentro.y - tamanho.altura / 2 - arrasto.y;

  // quais tiles aparecem na tela
  const totalTiles = Math.pow(2, zoom);
  const tiles = [];
  for (let tx = Math.floor(origemX / tamanhoTile); tx <= Math.floor((origemX + tamanho.largura) / tamanhoTile); tx++) {
    for (let ty = Math.floor(origemY / tamanhoTile); ty <= Math.floor((origemY + tamanho.altura) / tamanhoTile); ty++) {
      if (ty < 0 || ty >= totalTiles) continue;
      const x = ((tx % totalTiles) + totalTiles) % totalTiles;
      tiles.push({
        chave: `${zoom}-${tx}-${ty}`,
        uri: `https://a.basemaps.cartocdn.com/rastertiles/voyager/${zoom}/${x}/${ty}.png`,
        esquerda: tx * tamanhoTile - origemX,
        topo: ty * tamanhoTile - origemY,
      });
    }
  }

  function posicaoNaTela(latitude, longitude) {
    const pixel = paraPixel(latitude, longitude, zoom);
    return { esquerda: pixel.x - origemX, topo: pixel.y - origemY };
  }

  return (
    <View style={estilos.tela} onLayout={aoMedir} {...controleArrasto.panHandlers}>
      {tiles.map((tile) => (
        <Image
          key={tile.chave}
          source={{ uri: tile.uri }}
          style={[estilos.tile, { left: tile.esquerda, top: tile.topo }]}
        />
      ))}

      {minhaPosicao && (
        <View
          style={[
            estilos.voceEstaAqui,
            {
              left: posicaoNaTela(minhaPosicao.latitude, minhaPosicao.longitude).esquerda - 9,
              top: posicaoNaTela(minhaPosicao.latitude, minhaPosicao.longitude).topo - 9,
            },
          ]}
        />
      )}

      {lugares.map((lugar) => {
        const posicao = posicaoNaTela(lugar.latitude, lugar.longitude);
        return (
          <Pressable
            key={lugar.id}
            onPress={() => navigation.navigate('Lugar', { id: lugar.id })}
            style={[estilos.bolinha, { left: posicao.esquerda - 20, top: posicao.topo - 20 }]}>
            <Text style={estilos.bolinhaTexto}>{lugar.fotos.length}</Text>
          </Pressable>
        );
      })}

      <View style={estilos.zoom}>
        <Pressable style={estilos.botaoZoom} onPress={() => setZoom((atual) => Math.min(atual + 1, zoomMaximo))}>
          <Text style={estilos.botaoZoomTexto}>+</Text>
        </Pressable>
        <Pressable style={estilos.botaoZoom} onPress={() => setZoom((atual) => Math.max(atual - 1, zoomMinimo))}>
          <Text style={estilos.botaoZoomTexto}>−</Text>
        </Pressable>
      </View>

      <Text style={estilos.creditos}>© OpenStreetMap © CARTO</Text>

      {localLiberado === false && (
        <View style={estilos.faixa}>
          <Text style={estilos.faixaTexto}>
            📍 Localização desativada: não dá para mostrar onde você está agora.
          </Text>
        </View>
      )}

      {lugares.length === 0 && (
        <View style={estilos.cartaoVazio}>
          <Text style={estilos.vazioTitulo}>Nenhuma pegada no mapa ainda</Text>
          <Text style={estilos.vazioTexto}>
            {semLocal > 0
              ? 'Suas fotos foram salvas sem localização. Ative a localização e tire uma nova foto.'
              : 'Tire uma foto com a localização ativada e ela aparece aqui.'}
          </Text>
          <Botao titulo="📷  Tirar foto" aoTocar={() => navigation.navigate('Camera')} />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, overflow: 'hidden', backgroundColor: '#E8E4DA' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: cores.fundo },
  carregando: { marginTop: 12, color: cores.textoSuave },
  tile: { position: 'absolute', width: tamanhoTile, height: tamanhoTile },
  voceEstaAqui: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1A73E8',
    borderWidth: 3,
    borderColor: '#fff',
  },
  bolinha: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.primaria,
    borderWidth: 3,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bolinhaTexto: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  zoom: { position: 'absolute', right: 12, top: 70 },
  botaoZoom: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: cores.cartao,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  botaoZoomTexto: { fontSize: 24, fontWeight: 'bold', color: cores.texto },
  creditos: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    fontSize: 10,
    color: '#555',
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 4,
  },
  faixa: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 10,
    padding: 10,
  },
  faixaTexto: { color: '#fff', fontSize: 13, textAlign: 'center' },
  cartaoVazio: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: cores.cartao,
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  vazioTitulo: { fontSize: 17, fontWeight: 'bold', color: cores.texto, textAlign: 'center' },
  vazioTexto: { fontSize: 14, color: cores.textoSuave, textAlign: 'center', marginVertical: 8 },
});
