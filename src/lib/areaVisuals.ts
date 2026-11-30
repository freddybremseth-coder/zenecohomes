import { normalizeSearchText } from "@/lib/realtyflow";

/**
 * Editorial area photography for guide pages.
 *
 * These images are intentionally about the PLACE, not a random property:
 * beach + skyline for Benidorm, old town for Altea, Peñón de Ifach for Calpe,
 * Puig Campana for Finestrat, etc.
 *
 * Wikimedia sources have different copyright licenses (CC0, CC BY, CC BY-SA
 * and public domain). See the per-file credits and link to the Commons file.
 */
/* Commons redirect pages are not valid Next.js optimized image hosts.
 * These paths point directly at Wikimedia's static upload origin, which is
 * allowed by next.config.ts; files checked against their Commons file pages.
 * Do not generate these paths from unverified file names. */
const VERIFIED_COMMONS: Record<string, string> = {
  "Playa del Racó del Albir.JPG": "9/97/Playa_del_Rac%C3%B3_del_Albir.JPG",
  "Amanecer en el Mar Menor .jpg": "6/6b/Amanecer_en_el_Mar_Menor_.jpg",
  "Vista de Altea, Alicante, España, 2023-01-21, DD 43.jpg": "0/09/Vista_de_Altea,_Alicante,_Espa%C3%B1a,_2023-01-21,_DD_43.jpg",
  "Benidorm - Playa de Poniente 26.jpg": "4/45/Benidorm_-_Playa_de_Poniente_26.jpg",
  "Punta Prado in Benissa.jpg": "8/8c/Punta_Prado_in_Benissa.jpg",
  "Vista sobre Calpe y el Peñón de Ifach.jpg": "5/53/Vista_sobre_Calpe_y_el_Pe%C3%B1%C3%B3n_de_Ifach.jpg",
  "Dénia castillo 1.jpg": "6/6f/D%C3%A9nia_castillo_1.jpg",
  "Puig Campana Puig Campana.JPG": "7/71/Puig_Campana_Puig_Campana.JPG",
  "Polop i el Panoig.jpg": "a/a9/Polop_i_el_Panoig.jpg",
  "CastMoraira01.jpg": "7/71/CastMoraira01.jpg",
  "Jávea desde el Montgó.jpg": "9/9b/J%C3%A1vea_desde_el_Montg%C3%B3.jpg",
  "El Campello - Playa 2.jpg": "8/85/El_Campello_-_Playa_2.jpg",
  "Xaló, Marina Alta, País Valencià.JPG": "2/28/Xal%C3%B3%2C_Marina_Alta%2C_Pa%C3%ADs_Valenci%C3%A0.JPG",
  "Playa Centro, Villajoyosa, España, 2014-07-03, DD 28.JPG": "9/9b/Playa_Centro%2C_Villajoyosa%2C_Espa%C3%B1a%2C_2014-07-03%2C_DD_28.JPG",
  "Pueblo y castillo de Biar, Alicante.jpg": "c/cd/Pueblo_y_castillo_de_Biar%2C_Alicante.jpg",
  "Església de sant Joan Baptista de Sant Joan d'Alacant.jpg": "0/0d/Esgl%C3%A9sia_de_sant_Joan_Baptista_de_Sant_Joan_d%27Alacant.jpg",
  "Iglesia parroquial de Muchamiel.jpg": "5/58/Iglesia_parroquial_de_Muchamiel.jpg",
  "Vista Alicante-Desde Castillo Santa Bárbara.JPG": "b/b0/Vista_Alicante-Desde_Castillo_Santa_B%C3%A1rbara.JPG",
  "L'Alfàs del Pi.jpg": "f/fd/L%27Alf%C3%A0s_del_Pi.jpg",
  "Vista de la Nucia des del castell de Polop.JPG": "e/e4/Vista_de_la_Nucia_des_del_castell_de_Polop.JPG",
  "Teulada.jpg": "f/fb/Teulada.jpg",
  "San Miguel de Salinas.jpg": "6/6e/San_Miguel_de_Salinas.jpg",
  "Yecla. Vista desde el Santuario del Castillo 8.JPG": "6/61/Yecla._Vista_desde_el_Santuario_del_Castillo_8.JPG",
  "Playa de La Glea, en Dehesa de Campoamor.jpg": "9/9a/Playa_de_La_Glea,_en_Dehesa_de_Campoamor.jpg",
  "Gran Alacant 03.JPG": "6/6d/Gran_Alacant_03.JPG",
  "La Zenia Boulevard (49287363646).jpg": "c/c4/La_Zenia_Boulevard_(49287363646).jpg",
  "Plaza del ayuntamiento de Calasparra.jpg": "b/b7/Plaza_del_ayuntamiento_de_Calasparra.jpg",
  "Playa de la Mata in La Mata, Torrevieja, Alicante, Spain, 2022 January.jpg": "e/e3/Playa_de_la_Mata_in_La_Mata,_Torrevieja,_Alicante,_Spain,_2022_January.jpg",
  "Calle de San Fulgencio.jpg": "3/37/Calle_de_San_Fulgencio.jpg",
  "Cathedral, Murcia.jpg": "2/27/Cathedral,_Murcia.jpg",
  "Windmühle bei Torre Pacheco - 52476806321.jpg": "5/5e/Windm%C3%BChle_bei_Torre_Pacheco_-_52476806321.jpg",
  "Santiago de la Ribera.jpg": "3/3b/Santiago_de_la_Ribera.jpg",
  "La Manga - Playa de la naturaleza - panoramio.jpg": "9/92/La_Manga_-_Playa_de_la_naturaleza_-_panoramio.jpg",
  "Torrevieja - Playas 12.jpg": "4/45/Torrevieja_-_Playas_12.jpg",
  "Guardamar del Segura - Playa Babilonia 4.jpg": "3/34/Guardamar_del_Segura_-_Playa_Babilonia_4.jpg",
  "Ciudad Quesada 02.jpg": "4/41/Ciudad_Quesada_02.jpg",
  "Beach in Cala Capitán in Cabo Roig in Orihuela Costa, Orihuela, Alicante, Spain, 2022 January - 2.jpg": "9/92/Beach_in_Cala_Capit%C3%A1n_in_Cabo_Roig_in_Orihuela_Costa,_Orihuela,_Alicante,_Spain,_2022_January_-_2.jpg",
  "Santa Pola - panoramio (4).jpg": "c/cb/Santa_Pola_-_panoramio_(4).jpg",
  "Mar Menor desde Villananitos.jpg": "a/a2/Mar_Menor_desde_Villananitos.jpg",
  "Iglesia San Francisco Javier.jpg": "4/42/Iglesia_San_Francisco_Javier.jpg",
  "Los Alcazares del mar menor.JPG": "c/c0/Los_Alcazares_del_mar_menor.JPG",
  "Playa natural - La Manga - panorama - panoramio.jpg": "d/d2/Playa_natural_-_La_Manga_-_panorama_-_panoramio.jpg",
};
function commons(fileName: string) {
  const path = VERIFIED_COMMONS[fileName];
  if (!path) throw new Error(`Unverified Wikimedia file: ${fileName}`);
  return `https://upload.wikimedia.org/wikipedia/commons/${path}`;
}

const AREA_VISUALS: Record<string, string> = {
  // Costa Blanca Nord — approved local editorial images
  albir: "/area-images/desktop/albir.webp",
  "l albir": "/area-images/desktop/albir.webp",
  altea: "/area-images/desktop/altea.webp",
  benidorm: "/area-images/desktop/benidorm.webp",
  calpe: "/area-images/desktop/calpe.webp",
  calp: "/area-images/desktop/calpe.webp",
  denia: "/area-images/desktop/denia.webp",
  "dénia": "/area-images/desktop/denia.webp",
  "el campello": "/area-images/desktop/el-campello.webp",
  campello: "/area-images/desktop/el-campello.webp",
  moraira: "/area-images/desktop/moraira.webp",
  polop: "/area-images/desktop/polop.webp",
  villajoyosa: "/area-images/desktop/villajoyosa.webp",
  "la vila joiosa": "/area-images/desktop/villajoyosa.webp",
  "alfas del pi": "/area-images/desktop/lalfàs-del-pi.webp",
  "alfaz del pi": "/area-images/desktop/lalfàs-del-pi.webp",

  "l alfas del pi": "/area-images/desktop/lalfàs-del-pi.webp",
  "l’alfas del pi": "/area-images/desktop/lalfàs-del-pi.webp",
  "l\u0027alfas del pi": commons("L\u0027Alfàs del Pi.jpg"),

  // Playa Centro: colorful waterfront houses, promenade and sandy beach.

  benissa: commons("Punta Prado in Benissa.jpg"),

  finestrat: commons("Puig Campana Puig Campana.JPG"),

  teulada: commons("Teulada.jpg"),

  javea: commons("Jávea desde el Montgó.jpg"),
  xabia: commons("Jávea desde el Montgó.jpg"),
  "javea/xabia": commons("Jávea desde el Montgó.jpg"),
  "javea / xabia": commons("Jávea desde el Montgó.jpg"),
  "javea xabia": commons("Jávea desde el Montgó.jpg"),


  // Verified local historic center, municipal church and Alicante cityscape.
  "sant joan d'alacant": commons("Església de sant Joan Baptista de Sant Joan d'Alacant.jpg"),
  "sant joan dalacant": commons("Església de sant Joan Baptista de Sant Joan d'Alacant.jpg"),
  "san juan de alicante": commons("Església de sant Joan Baptista de Sant Joan d'Alacant.jpg"),
  mutxamel: commons("Iglesia parroquial de Muchamiel.jpg"),
  muchamiel: commons("Iglesia parroquial de Muchamiel.jpg"),
  alicante: "/area-images/desktop/alicante.webp",
  alacant: commons("Vista Alicante-Desde Castillo Santa Bárbara.JPG"),

  // Real Xaló/Jalón town view. Joanbanjo, CC BY-SA 3.0 (attributed on area pages).

  biar: commons("Pueblo y castillo de Biar, Alicante.jpg"),
  nucia: commons("Vista de la Nucia des del castell de Polop.JPG"),
  "la nucia": commons("Vista de la Nucia des del castell de Polop.JPG"),
  "la nucia alicante": commons("Vista de la Nucia des del castell de Polop.JPG"),
  torrevieja: "/area-images/desktop/torrevieja.webp",
  "guardamar del segura": "/area-images/desktop/guardamar.webp",
  guardamar: "/area-images/desktop/guardamar.webp",
  "ciudad quesada": commons("Ciudad Quesada 02.jpg"),
  "el raso": "/area-images/desktop/el-raso.webp",
  "san miguel": "/area-images/desktop/san-miguel.webp",
  "san miguel de salinas": "/area-images/desktop/san-miguel.webp",
  yecla: commons("Yecla. Vista desde el Santuario del Castillo 8.JPG"),
  campoamor: commons("Playa de La Glea, en Dehesa de Campoamor.jpg"),
  "dehesa de campoamor": commons("Playa de La Glea, en Dehesa de Campoamor.jpg"),
  "gran alacant": commons("Gran Alacant 03.JPG"),
  "la zenia": "/area-images/desktop/la-zenia.webp",
  calasparra: "/area-images/desktop/calasparra.webp",
  "la mata": commons("Playa de la Mata in La Mata, Torrevieja, Alicante, Spain, 2022 January.jpg"),
  "san fulgencio": "/area-images/desktop/san-fulgencio.webp",
  murcia: "/area-images/desktop/murcia.webp",
  "torre pacheco": commons("Windmühle bei Torre Pacheco - 52476806321.jpg"),
  "torre-pacheco": commons("Windmühle bei Torre Pacheco - 52476806321.jpg"),
  "santiago de la ribera": "/area-images/desktop/santiago-de-la-ribera.webp",
  "altaona golf": "/area-images/desktop/altaona-golf.webp",
  altaona: "/area-images/desktop/altaona-golf.webp",
  roda: "/area-images/desktop/roda.webp",
  "roda golf": "/area-images/desktop/roda.webp",

  // Inland — locally stored, approved editorial crops
  villena: "/area-images/desktop/villena.webp",
  sax: "/area-images/desktop/sax.webp",
  busot: "/area-images/desktop/busot.webp",
  pinoso: "/area-images/desktop/pinoso.webp",
  jumilla: "/area-images/desktop/jumilla.webp",
  monovar: "/area-images/desktop/monovar.webp",
  "monóvar": "/area-images/desktop/monovar.webp",
  // Categorized by Wikimedia Commons under Playa Honda, Cartagena; Mar Menor sunrise, not a specific street/beach claim.
  "playa honda": commons("Amanecer en el Mar Menor .jpg"),
  // Playa Honda requires a photograph verified as taken in Playa Honda; no La Manga substitute.
  "orihuela costa": commons("Beach in Cala Capitán in Cabo Roig in Orihuela Costa, Orihuela, Alicante, Spain, 2022 January - 2.jpg"),
  "santa pola": "/area-images/desktop/santa-pola.webp",
  "san pedro del pinatar": "/area-images/desktop/san-pedro-del-pinatar.webp",
  "san javier": commons("Iglesia San Francisco Javier.jpg"),
  "los alcazares": "/area-images/desktop/los-alcazares.webp",
  "la manga": "/area-images/desktop/la-manga.webp",

  "xalo jalon": commons("Xaló, Marina Alta, País Valencià.JPG"),
  "xalo (jalon)": commons("Xaló, Marina Alta, País Valencià.JPG"),
  xalo: commons("Xaló, Marina Alta, País Valencià.JPG"),
  "xalo/jalon": commons("Xaló, Marina Alta, País Valencià.JPG"),
  jalon: commons("Xaló, Marina Alta, País Valencià.JPG"),
};


const AREA_ALT_TEXT: Record<string, string> = {
  alicante: "Utsikt over Alicante havn og by fra Castillo de Santa Bárbara",
  albir: "Kystlandskapet ved Albir med strand, Middelhavet og fjell i bakgrunnen",
  altea: "Utsikt over Altea og den hvite bebyggelsen langs Costa Blanca-kysten",
  benidorm: "Benidorms skyline med Intempo-bygningen sett fra kysten",
  calpe: "Luftfoto av Calpe med Peñón de Ifach som rager opp ved Middelhavet",
  denia: "Utsikt over Marina de Dénia med havnen og Dénia slott",
  "el campello": "Kystlandskap og strand ved El Campello på Costa Blanca",
  campello: "Kystlandskap og strand ved El Campello på Costa Blanca",
  moraira: "Strand og kystlinje ved Moraira med Middelhavet i bakgrunnen",
  polop: "Tradisjonell bebyggelse i Polop med fjellandskapet rundt",
  villajoyosa: "Fargerike hus langs en gate i Villajoyosa",
  "la vila joiosa": "Fargerike hus langs en gate i Villajoyosa",
  "el raso": "Dronebilde av boligområdet El Raso med moderne boliger og grønne uteområder",
  guardamar: "Strandpromenaden gjennom sanddynene ved Guardamar del Segura",
  "guardamar del segura": "Strandpromenaden gjennom sanddynene ved Guardamar del Segura",
  "la zenia": "Kystpromenaden ved La Zenia med palmer, klipper og utsikt over Middelhavet",
  "san fulgencio": "Utsikt over boligbebyggelsen i San Fulgencio med landskapet i bakgrunnen",
  "san miguel": "Flyfoto av boligområder og landskapet ved San Miguel de Salinas",
  "san miguel de salinas": "Flyfoto av boligområder og landskapet ved San Miguel de Salinas",
  "santa pola": "Castillo-Fortaleza i Santa Pola med byplassen og palmetrær i forgrunnen",
  torrevieja: "Sandstranden i Torrevieja med Middelhavet og kveldssol i bakgrunnen",
  "altaona golf": "Luftfoto av boligområdet ved Altaona Golf med moderne boliger og golfbane",
  altaona: "Luftfoto av boligområdet ved Altaona Golf med moderne boliger og golfbane",
  calasparra: "Utsikt over Calasparra med den historiske arabiske borgen på høyden",
  "la manga": "Strand og kystbebyggelse ved La Manga på Costa Cálida",
  "los alcazares": "Kystlinjen ved Los Alcázares med Mar Menor og seilbåter",
  "los alcázares": "Kystlinjen ved Los Alcázares med Mar Menor og seilbåter",
  murcia: "Plaza del Cardenal Belluga med katedralen i Murcia",
  roda: "Luftfoto av moderne boliger ved Roda Golf Resort",
  "roda golf": "Luftfoto av moderne boliger ved Roda Golf Resort",
  "santiago de la ribera": "Strand og sand ved Santiago de la Ribera ved Mar Menor",
  "san pedro del pinatar": "Vindmøllen ved stranden i San Pedro del Pinatar",
  "alfas del pi": "Iglesia de San José i L’Alfàs del Pi med kirketårnet sett fra en av byens gater",
  villena: "Atalaya-slottet i Villena med de historiske murene og tårnene",
  sax: "Sax-slottet på den karakteristiske klippehøyden over byen",
  busot: "Castillo de Busot, den historiske borgen på høyden ved Busot",
  pinoso: "Torre del Reloj, det karakteristiske klokketårnet i Pinoso",
  jumilla: "Landsby- og fjellandskap ved Jumilla",
  monovar: "Torre del Reloj i Monóvar",
  "l alfas del pi": "Iglesia de San José i L’Alfàs del Pi med kirketårnet sett fra en av byens gater",
  "l’alfas del pi": "Iglesia de San José i L’Alfàs del Pi med kirketårnet sett fra en av byens gater",
};

export function getEditorialAreaAltText(areaName: string): string {
  const key = normalizeSearchText(areaName).trim().replace(/\s+/g, " ");
  return AREA_ALT_TEXT[key] || `Stedsfoto fra ${areaName}`;
}

/** Photo selection is exact: neither substring matching nor a nearby town counts. */
const LOCAL_AREA_IMAGE_KEYS: Record<string, string> = {
  "alfas del pi": "lalfàs-del-pi",
  "l'alfas del pi": "lalfàs-del-pi",
  "l alfas del pi": "lalfàs-del-pi",
  "l’alfas del pi": "lalfàs-del-pi",
  "altaona golf": "altaona-golf",
  altaona: "altaona-golf",
  "el raso": "el-raso",
  guardamar: "guardamar",
  "guardamar del segura": "guardamar",
  "la zenia": "la-zenia",
  calasparra: "calasparra",
  "la manga": "la-manga",
  "los alcazares": "los-alcazares",
  "los alcázares": "los-alcazares",
  murcia: "murcia",
  roda: "roda",
  "roda golf": "roda",
  "san pedro del pinatar": "san-pedro-del-pinatar",
  "santiago de la ribera": "santiago-de-la-ribera",
  villena: "villena",
  sax: "sax",
  busot: "busot",
  pinoso: "pinoso",
  jumilla: "jumilla",
  monovar: "monovar",
  "monóvar": "monovar",
};

export function getEditorialAreaMobileImage(areaName: string): string | null {
  const key = normalizeSearchText(areaName).trim().replace(/\s+/g, " ");
  const localKey = LOCAL_AREA_IMAGE_KEYS[key];
  return localKey ? "/area-images/mobile/" + localKey + ".webp" : null;
}

export function getEditorialAreaImage(areaName: string): string | null {
  const key = normalizeSearchText(areaName).trim().replace(/\s+/g, " ");
  return key ? AREA_VISUALS[key] || null : null;
}

type Credit = { author: string; license: string; licenseUrl?: string };
const PHOTO_CREDITS: Record<string, Credit> = {
  "San Miguel de Salinas.jpg": { author: "B25es", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "Yecla. Vista desde el Santuario del Castillo 8.JPG": { author: "Enrique Íñiguez Rodríguez (Qoan)", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "Windmühle bei Torre Pacheco - 52476806321.jpg": { author: "Werner Wilmes", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" },
  "Cathedral, Murcia.jpg": { author: "PiotrMig", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Santiago de la Ribera.jpg": { author: "Wikiwiki", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Amanecer en el Mar Menor .jpg": { author: "Fcarreradelafuente", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "La Manga - Playa de la naturaleza - panoramio.jpg": { author: "INDALOMANIA", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "Playa de la Mata in La Mata, Torrevieja, Alicante, Spain, 2022 January.jpg": { author: "Ximonic (Simo Räsänen)", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Calle de San Fulgencio.jpg": { author: "19Tarrestnom65", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Playa de La Glea, en Dehesa de Campoamor.jpg": { author: "Emilio Gómez Fernández", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Gran Alacant 03.JPG": { author: "Zeisterre", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "La Zenia Boulevard (49287363646).jpg": { author: "Kent Wang", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" },
  "Plaza del ayuntamiento de Calasparra.jpg": { author: "Anidae", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  "Vista de Altea, Alicante, España, 2023-01-21, DD 43.jpg": { author: "Diego Delso", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Església de sant Joan Baptista de Sant Joan d'Alacant.jpg": { author: "Joanbanjo", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Iglesia parroquial de Muchamiel.jpg": { author: "Rodriguillo", license: "Public domain" },
  "Vista Alicante-Desde Castillo Santa Bárbara.JPG": { author: "Tamorlan", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/" },
  "Pueblo y castillo de Biar, Alicante.jpg": { author: "Bsanchez", license: "CC BY-SA 3.0 ES", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/es/" },
  "Playa Centro, Villajoyosa, España, 2014-07-03, DD 28.JPG": { author: "Diego Delso", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Xaló, Marina Alta, País Valencià.JPG": { author: "Joanbanjo", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "L'Alfàs del Pi.jpg": { author: "B25es", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  "Vista de la Nucia des del castell de Polop.JPG": { author: "Joanbanjo", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Teulada.jpg": { author: "Espencat", license: "Public domain" },
  "Torrevieja - Playas 12.jpg": { author: "Zarateman", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  "Guardamar del Segura - Playa Babilonia 4.jpg": { author: "Zarateman", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  "Ciudad Quesada 02.jpg": { author: "H. Helmlechner", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Beach in Cala Capitán in Cabo Roig in Orihuela Costa, Orihuela, Alicante, Spain, 2022 January - 2.jpg": { author: "Ximonic (Simo Räsänen)", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Santa Pola - panoramio (4).jpg": { author: "Halina Frederiksen", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/" },
  "Mar Menor desde Villananitos.jpg": { author: "Anidae", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Iglesia San Francisco Javier.jpg": { author: "Nurialsl", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "Los Alcazares del mar menor.JPG": { author: "Vordmeils", license: "Public domain" },
  "Playa natural - La Manga - panorama - panoramio.jpg": { author: "INDALOMANIA", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
};

const LOCAL_PHOTO_CREDITS: Record<string, { sourceUrl: string; credit: Credit }> = {
  villena: {
    sourceUrl: "https://www.pexels.com/photo/historic-atalaya-castle-in-villena-on-a-sunny-day-33723560/",
    credit: { author: "Emilio Sánchez Hernández", license: "Pexels License" },
  },
  sax: {
    sourceUrl: "https://www.pexels.com/photo/panoramic-view-of-sax-castle-on-rocky-hill-37662652/",
    credit: { author: "Emilio Sánchez Hernández", license: "Pexels License" },
  },
  busot: {
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Castillo_de_Busot.jpg",
    credit: { author: "Kasiber", license: "Public domain" },
  },
  pinoso: {
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pinoso-_Torre_del_Reloj.jpg",
    credit: { author: "Rodriguillo", license: "Public domain" },
  },
  jumilla: {
    sourceUrl: "https://www.pexels.com/photo/mountain-village-countryside-landscape-9969645/",
    credit: { author: "Pexels contributor", license: "Pexels License" },
  },
  monovar: {
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Torre_del_Reloj_de_Mon%C3%B3var_01.jpg",
    credit: { author: "B25es", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  },
};

export function getEditorialAreaPhoto(areaName: string) {
  const url = getEditorialAreaImage(areaName);
  if (!url) return null;
  const key = normalizeSearchText(areaName).trim().replace(/\s+/g, " ");
  if (["alfas del pi", "alfaz del pi", "l alfas del pi", "l’alfas del pi", "l'alfas del pi"].includes(key)) {
    return {
      url,
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Iglesia_de_San_Jos%C3%A9_de_l%27Alf%C3%A0s_del_Pi_01.jpg",
      credit: { author: "19Tarrestnom65", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
    };
  }
  const fileName = Object.keys(VERIFIED_COMMONS).find((file) => commons(file) === url);
  if (!fileName) return null;
  const credit: Credit = PHOTO_CREDITS[fileName] || { author: "Wikimedia Commons", license: "Se kildeside for lisens" };
  return {
    url,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replaceAll(" ", "_"))}`,
    credit,
  };
}
