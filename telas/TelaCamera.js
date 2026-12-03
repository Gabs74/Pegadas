import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ActivityIndicator, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import Botao from '../componentes/Botao';
import { useFotos } from '../contexto/FotosContexto';
import { montarEndereco } from '../util/lugares';
import { cores } from '../tema';

// Se a promessa demorar mais que o limite, desiste (pra não travar esperando o GPS)
function comLimite(promessa, milissegundos) {
  return Promise.race([
    promessa,
    new Promise((resolver, rejeitar) => setTimeout(() => rejeitar(new Error('demorou')), milissegundos)),
  ]);
}

export default function TelaCamera({ navigation }) {
  const camera = useRef(null);
  const [permissao, pedirPermissao] = useCameraPermissions();
  const [localLiberado, setLocalLiberado] = useState(null);
  const [lado, setLado] = useState('back');
  const [pronta, setPronta] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [ultimaFoto, setUltimaFoto] = useState(null);
  const [aviso, setAviso] = useState('');
  const { adicionarFoto } = useFotos();

  // pede a localização assim que abre a tela
  useEffect(() => {
    async function pedirLocal() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocalLiberado(status === 'granted');
      } catch (erro) {
        setLocalLiberado(false);
      }
    }
    pedirLocal();
  }, []);

  async function buscarLocal() {
    if (!localLiberado) return { coords: null, endereco: null };

    let coords = null;
    try {
      const posicao = await comLimite(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        10000
      );
      coords = { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
    } catch (erro) {
      // se o GPS demorar, usa a última posição conhecida
      try {
        const ultima = await Location.getLastKnownPositionAsync();
        if (ultima) {
          coords = { latitude: ultima.coords.latitude, longitude: ultima.coords.longitude };
        }
      } catch (erro2) {
        coords = null;
      }
    }

    let endereco = null;
    if (coords) {
      try {
        const resultado = await comLimite(Location.reverseGeocodeAsync(coords), 8000);
        endereco = montarEndereco(resultado && resultado[0]);
      } catch (erro) {
        // no navegador o endereço pode não vir, aí fica só com as coordenadas
        endereco = null;
      }
    }

    return { coords, endereco };
  }

  async function tirarFoto() {
    if (!camera.current || !pronta || salvando) return;
    setSalvando(true);
    setAviso('');
    try {
      // tira a foto e busca o local ao mesmo tempo
      const [captura, local] = await Promise.all([
        camera.current.takePictureAsync({ quality: 0.5 }),
        buscarLocal(),
      ]);

      const novaFoto = {
        id: String(Date.now()),
        uri: captura.uri,
        data: new Date().toISOString(),
        coords: local.coords,
        endereco: local.endereco,
      };
      adicionarFoto(novaFoto);
      setUltimaFoto(novaFoto);
      setAviso(local.coords ? 'Pegada salva! 👣' : 'Foto salva sem localização.');
    } catch (erro) {
      setAviso('Não foi possível tirar a foto. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  // ainda carregando a permissão
  if (!permissao) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  // permissão da câmera negada
  if (!permissao.granted) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.iconeGrande}>📷</Text>
        <Text style={estilos.tituloPermissao}>Precisamos da sua câmera</Text>
        <Text style={estilos.textoPermissao}>
          O Pegadas usa a câmera para registrar as fotos dos lugares por onde você passa.
        </Text>
        {permissao.canAskAgain ? (
          <Botao titulo="Permitir câmera" aoTocar={pedirPermissao} />
        ) : (
          <>
            <Text style={estilos.textoPermissao}>
              A permissão foi bloqueada. Libere a câmera nas configurações do celular.
            </Text>
            <Botao titulo="Abrir configurações" aoTocar={() => Linking.openSettings().catch(() => {})} />
          </>
        )}
        <Botao titulo="Voltar" tipo="secundario" aoTocar={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={estilos.tela}>
      <CameraView
        ref={camera}
        style={estilos.camera}
        facing={lado}
        onCameraReady={() => setPronta(true)}
      />

      {/* os botões ficam por cima da câmera */}
      {localLiberado === false && (
        <View style={estilos.faixa}>
          <Text style={estilos.faixaTexto}>
            📍 Localização desativada: as fotos serão salvas sem o local.
          </Text>
        </View>
      )}

      {aviso !== '' && (
        <View style={estilos.balao}>
          <Text style={estilos.balaoTexto}>{aviso}</Text>
        </View>
      )}

      <View style={estilos.barra}>
        <Pressable
          style={estilos.miniatura}
          disabled={!ultimaFoto}
          onPress={() => navigation.navigate('Detalhe', { id: ultimaFoto.id })}>
          {ultimaFoto ? (
            <Image source={{ uri: ultimaFoto.uri }} style={estilos.miniaturaImagem} />
          ) : (
            <Text style={{ fontSize: 22 }}>🖼️</Text>
          )}
        </Pressable>

        <Pressable
          onPress={tirarFoto}
          disabled={!pronta || salvando}
          style={({ pressed: apertado }) => [estilos.disparador, (apertado || salvando) && { opacity: 0.6 }]}>
          {salvando ? <ActivityIndicator color="#fff" /> : <View style={estilos.disparadorMiolo} />}
        </Pressable>

        <Pressable
          style={estilos.botaoVirar}
          onPress={() => setLado((atual) => (atual === 'back' ? 'front' : 'back'))}>
          <Text style={{ fontSize: 24 }}>🔄</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  centro: { flex: 1, backgroundColor: cores.fundo, justifyContent: 'center', padding: 24 },
  iconeGrande: { fontSize: 56, textAlign: 'center' },
  tituloPermissao: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 8, color: cores.texto },
  textoPermissao: { fontSize: 15, color: cores.textoSuave, textAlign: 'center', marginBottom: 12 },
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
  balao: {
    position: 'absolute',
    bottom: 130,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  balaoTexto: { color: '#fff', fontSize: 14 },
  barra: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  disparador: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 5,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disparadorMiolo: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
  miniatura: {
    width: 56,
    height: 56,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniaturaImagem: { width: '100%', height: '100%' },
  botaoVirar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
