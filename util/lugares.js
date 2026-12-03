import { Linking } from 'react-native';

// Arredondando para 3 casas decimais, fotos a menos de ~100 metros
// ficam no mesmo grupo (uma bolinha só no mapa)
function chaveDoLugar(coords) {
  return `${coords.latitude.toFixed(3)},${coords.longitude.toFixed(3)}`;
}

export function agruparPorLugar(fotos) {
  const grupos = {};

  fotos.forEach((foto) => {
    if (!foto.coords) return; // foto sem local não vai pro mapa

    const chave = chaveDoLugar(foto.coords);
    if (!grupos[chave]) {
      grupos[chave] = { id: chave, fotos: [], endereco: null };
    }
    grupos[chave].fotos.push(foto);
    if (!grupos[chave].endereco && foto.endereco) {
      grupos[chave].endereco = foto.endereco;
    }
  });

  // a bolinha fica na média das posições das fotos
  return Object.values(grupos).map((lugar) => {
    const total = lugar.fotos.length;
    let somaLat = 0;
    let somaLng = 0;
    lugar.fotos.forEach((foto) => {
      somaLat += foto.coords.latitude;
      somaLng += foto.coords.longitude;
    });
    return { ...lugar, latitude: somaLat / total, longitude: somaLng / total };
  });
}

export function formatarCoords(latitude, longitude) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

function doisDigitos(numero) {
  return String(numero).padStart(2, '0');
}

export function formatarData(texto) {
  const data = new Date(texto);
  const dia = doisDigitos(data.getDate());
  const mes = doisDigitos(data.getMonth() + 1);
  const hora = doisDigitos(data.getHours());
  const minuto = doisDigitos(data.getMinutes());
  return `${dia}/${mes}/${data.getFullYear()} às ${hora}:${minuto}`;
}

export function abrirNoGoogleMaps(latitude, longitude) {
  const link = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  Linking.openURL(link).catch(() => {});
}

// Monta o texto do endereço com o que vier do reverseGeocodeAsync
export function montarEndereco(local) {
  if (!local) return null;
  const rua = [local.street, local.streetNumber].filter(Boolean).join(', ');
  const partes = [rua, local.district, local.city || local.subregion].filter(Boolean);
  return partes.length > 0 ? partes.join(' - ') : null;
}
