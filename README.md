# 👣 Pegadas

Aplicativo em React Native (Expo Snack) que tira fotos com a câmera e registra **onde** e **quando** cada uma foi tirada. As fotos aparecem num **mapa com bolinhas**, agrupadas por lugar: ao tocar numa bolinha, você vê todas as fotos daquele lugar.

**Snack:** https://snack.expo.dev/@gabs744/pegadas

## Tecnologias

- **Câmera** — `expo-camera` (`CameraView`, `useCameraPermissions`)
- **Geolocalização** — `expo-location` (posição atual e endereço aproximado)
- **Mapa** — imagens do OpenStreetMap (CARTO) montadas na tela, com arrastar e zoom
- **Estado** — React Context (compartilha as fotos entre as telas)

## Telas

| Tela | O que faz |
|---|---|
| Início | Contador de fotos e lugares, atalhos para Câmera, Mapa e Galeria |
| Câmera | Tira a foto, troca câmera frontal/traseira e salva junto a localização |
| Mapa | Uma bolinha por lugar com o número de fotos; arrastar e botões de zoom |
| Lugar | Endereço do ponto e todas as fotos tiradas nele |
| Galeria | Todas as fotos, da mais nova para a mais antiga |
| Detalhe | Foto grande, data, endereço, coordenadas, abrir no Google Maps e excluir |

A navegação entre as telas é feita por uma pilha (`useState`) no `App.js`, com botão de voltar no cabeçalho e no botão físico do Android. Foi feita assim porque o pacote `react-native-screens` (usado pelo `@react-navigation/native-stack`) não compila no Snack com o SDK 56.

## Permissões

- **Câmera negada:** o app mostra uma mensagem explicando o motivo e um botão para permitir (ou abrir as configurações, se a permissão foi bloqueada).
- **Localização negada:** a foto é salva mesmo assim, marcada como "Local não disponível", e um aviso aparece na câmera e no mapa.

## Como testar

1. Abra o link do Snack.
2. Leia o QR Code com o app **Expo Go** no celular, ou use a prévia Web/Android do próprio Snack.
3. Tire fotos em lugares diferentes para ver várias bolinhas no mapa.

> As fotos ficam guardadas enquanto o app está aberto.

## Estrutura

```
App.js                      navegação entre as telas e cabeçalho
contexto/FotosContexto.js   lista de fotos e lugares
util/lugares.js             agrupar fotos por lugar e formatar data/coordenadas
componentes/                Botao, GradeFotos
telas/                      Inicio, Camera, Mapa, Lugar, Galeria, Detalhe
tema.js                     cores
```
