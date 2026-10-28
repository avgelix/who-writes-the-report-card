/**
 * NAEP state averages and NAEP's own state-by-state significance calls.
 *
 * Assessment: main NAEP, 2024, grade 4 mathematics, composite scale (MRPCM),
 * accommodations-permitted sample (R3), all students.
 * Source: NAEP Data Service API, statistic MN:MN, retrieved 2026-10-24.
 */

/** National average and its standard error. */
export const NATIONAL_MEAN = { mean: 237.49, standardError: 0.283 };

/**
 * State averages: postal code -> [average score, standard error].
 * Used in Act 7 to draw each state's range as average +/- 1.96 standard errors.
 */
export const STATE_MEANS = {
  AK: [225.86, 1.171],
  AL: [236.36, 1.646],
  AR: [230.33, 1.331],
  AZ: [232.41, 1.64],
  CA: [233.05, 1.268],
  CO: [239.13, 1.201],
  CT: [239.07, 1.218],
  DC: [230.63, 1.102],
  DE: [233.19, 0.971],
  FL: [243.4, 1.09],
  GA: [236.11, 1.344],
  HI: [239.28, 0.997],
  IA: [237.04, 1.087],
  ID: [238.39, 1.128],
  IL: [236.08, 1.362],
  IN: [240.31, 1.343],
  KS: [237.2, 1.181],
  KY: [237.81, 1.201],
  LA: [234.55, 1.323],
  MA: [246.49, 1.382],
  MD: [234.09, 1.45],
  ME: [233.13, 1.044],
  MI: [235.22, 1.215],
  MN: [240.66, 1.197],
  MO: [235.0, 1.18],
  MS: [239.18, 0.981],
  MT: [238.47, 1.244],
  NC: [238.86, 1.381],
  ND: [241.28, 0.934],
  NE: [238.2, 1.028],
  NH: [241.56, 0.991],
  NJ: [240.14, 1.853],
  NM: [223.85, 1.016],
  NV: [233.24, 1.333],
  NY: [234.16, 1.721],
  OH: [239.42, 1.402],
  OK: [232.56, 1.145],
  OR: [228.69, 1.164],
  PA: [238.18, 1.32],
  RI: [237.29, 1.058],
  SC: [237.65, 1.176],
  SD: [239.88, 1.27],
  TN: [239.62, 1.232],
  TX: [240.51, 1.235],
  UT: [241.54, 1.109],
  VA: [237.87, 1.447],
  VT: [234.85, 0.891],
  WA: [237.59, 1.407],
  WI: [239.25, 1.158],
  WV: [231.51, 0.974],
  WY: [243.4, 0.761],
};

/**
 * NAEP's own significance call for every pair of jurisdictions (51 states and DC, plus the nation "NT").
 * Key: the two postal codes joined, focal first, e.g. "NJNY".
 * Value: "H" focal is significantly higher, "L" significantly lower, "E" not significantly different.
 * Each pair appears once; use comparePair() to look up either order.
 * Calls come straight from the API's significance block; none are computed here.
 */
export const STATE_COMPARISONS = {
  AKAR: "L", AKAZ: "L", AKCA: "L", AKCO: "L", AKCT: "L", AKDC: "L", AKDE: "L", AKFL: "L", AKGA: "L",
  AKHI: "L", AKIA: "L", AKID: "L", AKIL: "L", AKIN: "L", AKKS: "L", AKKY: "L", AKLA: "L", AKMA: "L",
  AKMD: "L", AKME: "L", AKMI: "L", AKMN: "L", AKMO: "L", AKMS: "L", AKMT: "L", AKNC: "L", AKND: "L",
  AKNE: "L", AKNH: "L", AKNJ: "L", AKNM: "E", AKNV: "L", AKNY: "L", AKOH: "L", AKOK: "L", AKOR: "E",
  AKPA: "L", AKRI: "L", AKSC: "L", AKSD: "L", AKTN: "L", AKTX: "L", AKUT: "L", AKVA: "L", AKVT: "L",
  AKWA: "L", AKWI: "L", AKWV: "L", AKWY: "L", ALAK: "H", ALAR: "H", ALAZ: "E", ALCA: "E", ALCO: "E",
  ALCT: "E", ALDC: "H", ALDE: "E", ALFL: "L", ALGA: "E", ALHI: "E", ALIA: "E", ALID: "E", ALIL: "E",
  ALIN: "E", ALKS: "E", ALKY: "E", ALLA: "E", ALMA: "L", ALMD: "E", ALME: "E", ALMI: "E", ALMN: "E",
  ALMO: "E", ALMS: "E", ALMT: "E", ALNC: "E", ALND: "L", ALNE: "E", ALNH: "L", ALNJ: "E", ALNM: "H",
  ALNV: "E", ALNY: "E", ALOH: "E", ALOK: "E", ALOR: "H", ALPA: "E", ALRI: "E", ALSC: "E", ALSD: "E",
  ALTN: "E", ALTX: "E", ALUT: "L", ALVA: "E", ALVT: "E", ALWA: "E", ALWI: "E", ALWV: "H", ALWY: "L",
  ARCA: "E", ARCO: "L", ARCT: "L", ARDC: "E", ARDE: "E", ARFL: "L", ARGA: "L", ARHI: "L", ARIA: "L",
  ARID: "L", ARIL: "L", ARIN: "L", ARKS: "L", ARKY: "L", ARLA: "E", ARMA: "L", ARMD: "E", ARME: "E",
  ARMI: "L", ARMN: "L", ARMO: "L", ARMS: "L", ARMT: "L", ARNC: "L", ARND: "L", ARNE: "L", ARNH: "L",
  ARNJ: "L", ARNM: "H", ARNV: "E", ARNY: "E", AROH: "L", AROK: "E", AROR: "E", ARPA: "L", ARRI: "L",
  ARSC: "L", ARSD: "L", ARTN: "L", ARTX: "L", ARUT: "L", ARVA: "L", ARVT: "L", ARWA: "L", ARWI: "L",
  ARWV: "E", ARWY: "L", AZAR: "E", AZCA: "E", AZCO: "L", AZCT: "L", AZDC: "E", AZDE: "E", AZFL: "L",
  AZGA: "E", AZHI: "L", AZIA: "L", AZID: "L", AZIL: "E", AZIN: "L", AZKS: "L", AZKY: "L", AZLA: "E",
  AZMA: "L", AZMD: "E", AZME: "E", AZMI: "E", AZMN: "L", AZMO: "E", AZMS: "L", AZMT: "L", AZNC: "L",
  AZND: "L", AZNE: "L", AZNH: "L", AZNJ: "L", AZNM: "H", AZNV: "E", AZNY: "E", AZOH: "L", AZOK: "E",
  AZOR: "E", AZPA: "L", AZRI: "L", AZSC: "L", AZSD: "L", AZTN: "L", AZTX: "L", AZUT: "L", AZVA: "L",
  AZVT: "E", AZWA: "L", AZWI: "L", AZWV: "E", AZWY: "L", CACO: "L", CACT: "L", CADC: "E", CADE: "E",
  CAFL: "L", CAGA: "E", CAHI: "L", CAIA: "L", CAID: "L", CAIL: "E", CAIN: "L", CAKS: "L", CAKY: "L",
  CALA: "E", CAMA: "L", CAMD: "E", CAME: "E", CAMI: "E", CAMN: "L", CAMO: "E", CAMS: "L", CAMT: "L",
  CANC: "L", CAND: "L", CANE: "L", CANH: "L", CANJ: "L", CANM: "H", CANV: "E", CANY: "E", CAOH: "L",
  CAOK: "E", CAOR: "H", CAPA: "L", CARI: "L", CASC: "L", CASD: "L", CATN: "L", CATX: "L", CAUT: "L",
  CAVA: "L", CAVT: "E", CAWA: "L", CAWI: "L", CAWV: "E", CAWY: "L", COCT: "E", CODC: "H", CODE: "H",
  COFL: "L", COGA: "E", COHI: "E", COIA: "E", COID: "E", COIL: "E", COIN: "E", COKS: "E", COKY: "E",
  COLA: "H", COMA: "L", COMD: "H", COME: "H", COMI: "E", COMN: "E", COMO: "H", COMS: "E", COMT: "E",
  CONC: "E", COND: "E", CONE: "E", CONH: "E", CONJ: "E", CONM: "H", CONV: "H", CONY: "H", COOH: "E",
  COOK: "H", COOR: "H", COPA: "E", CORI: "E", COSC: "E", COSD: "E", COTN: "E", COTX: "E", COUT: "E",
  COVA: "E", COVT: "H", COWA: "E", COWI: "E", COWV: "H", COWY: "L", CTDC: "H", CTDE: "H", CTFL: "L",
  CTGA: "E", CTHI: "E", CTIA: "E", CTID: "E", CTIL: "E", CTIN: "E", CTKS: "E", CTKY: "E", CTLA: "H",
  CTMA: "L", CTMD: "H", CTME: "H", CTMI: "E", CTMN: "E", CTMO: "H", CTMS: "E", CTMT: "E", CTNC: "E",
  CTND: "E", CTNE: "E", CTNH: "E", CTNJ: "E", CTNM: "H", CTNV: "H", CTNY: "H", CTOH: "E", CTOK: "H",
  CTOR: "H", CTPA: "E", CTRI: "E", CTSC: "E", CTSD: "E", CTTN: "E", CTTX: "E", CTUT: "E", CTVA: "E",
  CTVT: "H", CTWA: "E", CTWI: "E", CTWV: "H", CTWY: "L", DCFL: "L", DCGA: "L", DCHI: "L", DCIA: "L",
  DCID: "L", DCIL: "L", DCIN: "L", DCKS: "L", DCKY: "L", DCLA: "E", DCMA: "L", DCMD: "E", DCME: "E",
  DCMI: "L", DCMN: "L", DCMO: "L", DCMS: "L", DCMT: "L", DCNC: "L", DCND: "L", DCNE: "L", DCNH: "L",
  DCNJ: "L", DCNM: "H", DCNV: "E", DCNY: "E", DCOH: "L", DCOK: "E", DCOR: "E", DCPA: "L", DCRI: "L",
  DCSC: "L", DCSD: "L", DCTN: "L", DCTX: "L", DCUT: "L", DCVA: "L", DCVT: "L", DCWA: "L", DCWI: "L",
  DCWV: "E", DCWY: "L", DEDC: "E", DEFL: "L", DEGA: "E", DEHI: "L", DEIA: "L", DEID: "L", DEIL: "E",
  DEIN: "L", DEKS: "L", DEKY: "L", DELA: "E", DEMA: "L", DEMD: "E", DEME: "E", DEMI: "E", DEMN: "L",
  DEMO: "E", DEMS: "L", DEMT: "L", DENC: "L", DEND: "L", DENE: "L", DENH: "L", DENJ: "L", DENM: "H",
  DENV: "E", DENY: "E", DEOH: "L", DEOK: "E", DEOR: "H", DEPA: "L", DERI: "L", DESC: "L", DESD: "L",
  DETN: "L", DETX: "L", DEUT: "L", DEVA: "L", DEVT: "E", DEWA: "L", DEWI: "L", DEWV: "E", DEWY: "L",
  FLGA: "H", FLHI: "H", FLIA: "H", FLID: "H", FLIL: "H", FLIN: "E", FLKS: "H", FLKY: "H", FLLA: "H",
  FLMA: "E", FLMD: "H", FLME: "H", FLMI: "H", FLMN: "E", FLMO: "H", FLMS: "H", FLMT: "H", FLNC: "H",
  FLND: "E", FLNE: "H", FLNH: "E", FLNJ: "E", FLNM: "H", FLNV: "H", FLNY: "H", FLOH: "E", FLOK: "H",
  FLOR: "H", FLPA: "H", FLRI: "H", FLSC: "H", FLSD: "E", FLTN: "E", FLTX: "E", FLUT: "E", FLVA: "H",
  FLVT: "H", FLWA: "H", FLWI: "H", FLWV: "H", FLWY: "E", GAHI: "E", GAIA: "E", GAID: "E", GAIL: "E",
  GAIN: "E", GAKS: "E", GAKY: "E", GALA: "E", GAMA: "L", GAMD: "E", GAME: "E", GAMI: "E", GAMN: "L",
  GAMO: "E", GAMS: "E", GAMT: "E", GANC: "E", GAND: "L", GANE: "E", GANH: "L", GANJ: "E", GANM: "H",
  GANV: "E", GANY: "E", GAOH: "E", GAOK: "E", GAOR: "H", GAPA: "E", GARI: "E", GASC: "E", GASD: "E",
  GATN: "E", GATX: "L", GAUT: "L", GAVA: "E", GAVT: "E", GAWA: "E", GAWI: "E", GAWV: "H", GAWY: "L",
  HIIA: "E", HIID: "E", HIIL: "E", HIIN: "E", HIKS: "E", HIKY: "E", HILA: "H", HIMA: "L", HIMD: "H",
  HIME: "H", HIMI: "H", HIMN: "E", HIMO: "H", HIMS: "E", HIMT: "E", HINC: "E", HIND: "E", HINE: "E",
  HINH: "E", HINJ: "E", HINM: "H", HINV: "H", HINY: "H", HIOH: "E", HIOK: "H", HIOR: "H", HIPA: "E",
  HIRI: "E", HISC: "E", HISD: "E", HITN: "E", HITX: "E", HIUT: "E", HIVA: "E", HIVT: "H", HIWA: "E",
  HIWI: "E", HIWV: "H", HIWY: "L", IAKS: "E", IAKY: "E", IALA: "E", IAMA: "L", IAMD: "E", IAME: "H",
  IAMI: "E", IAMN: "E", IAMO: "E", IAMS: "E", IAMT: "E", IANC: "E", IAND: "L", IANE: "E", IANH: "L",
  IANJ: "E", IANM: "H", IANV: "E", IANY: "E", IAOH: "E", IAOK: "H", IAOR: "H", IAPA: "E", IARI: "E",
  IASC: "E", IASD: "E", IATN: "E", IATX: "E", IAUT: "L", IAVA: "E", IAVT: "E", IAWA: "E", IAWI: "E",
  IAWV: "H", IAWY: "L", IDIA: "E", IDIL: "E", IDIN: "E", IDKS: "E", IDKY: "E", IDLA: "E", IDMA: "L",
  IDMD: "H", IDME: "H", IDMI: "E", IDMN: "E", IDMO: "E", IDMS: "E", IDMT: "E", IDNC: "E", IDND: "E",
  IDNE: "E", IDNH: "E", IDNJ: "E", IDNM: "H", IDNV: "H", IDNY: "E", IDOH: "E", IDOK: "H", IDOR: "H",
  IDPA: "E", IDRI: "E", IDSC: "E", IDSD: "E", IDTN: "E", IDTX: "E", IDUT: "E", IDVA: "E", IDVT: "H",
  IDWA: "E", IDWI: "E", IDWV: "H", IDWY: "L", ILIA: "E", ILIN: "E", ILKS: "E", ILKY: "E", ILLA: "E",
  ILMA: "L", ILMD: "E", ILME: "E", ILMI: "E", ILMN: "L", ILMO: "E", ILMS: "E", ILMT: "E", ILNC: "E",
  ILND: "L", ILNE: "E", ILNH: "L", ILNJ: "E", ILNM: "H", ILNV: "E", ILNY: "E", ILOH: "E", ILOK: "E",
  ILOR: "H", ILPA: "E", ILRI: "E", ILSC: "E", ILSD: "E", ILTN: "E", ILTX: "L", ILUT: "L", ILVA: "E",
  ILVT: "E", ILWA: "E", ILWI: "E", ILWV: "H", ILWY: "L", INIA: "E", INKS: "E", INKY: "E", INLA: "H",
  INMA: "L", INMD: "H", INME: "H", INMI: "H", INMN: "E", INMO: "H", INMS: "E", INMT: "E", INNC: "E",
  INND: "E", INNE: "E", INNH: "E", INNJ: "E", INNM: "H", INNV: "H", INNY: "H", INOH: "E", INOK: "H",
  INOR: "H", INPA: "E", INRI: "E", INSC: "E", INSD: "E", INTN: "E", INTX: "E", INUT: "E", INVA: "E",
  INVT: "H", INWA: "E", INWI: "E", INWV: "H", INWY: "E", KSKY: "E", KSLA: "E", KSMA: "L", KSMD: "E",
  KSME: "H", KSMI: "E", KSMN: "E", KSMO: "E", KSMS: "E", KSMT: "E", KSNC: "E", KSND: "L", KSNE: "E",
  KSNH: "L", KSNJ: "E", KSNM: "H", KSNV: "E", KSNY: "E", KSOH: "E", KSOK: "H", KSOR: "H", KSPA: "E",
  KSRI: "E", KSSC: "E", KSSD: "E", KSTN: "E", KSTX: "E", KSUT: "L", KSVA: "E", KSVT: "E", KSWA: "E",
  KSWI: "E", KSWV: "H", KSWY: "L", KYLA: "E", KYMA: "L", KYMD: "E", KYME: "H", KYMI: "E", KYMN: "E",
  KYMO: "E", KYMS: "E", KYMT: "E", KYNC: "E", KYND: "E", KYNE: "E", KYNH: "L", KYNJ: "E", KYNM: "H",
  KYNV: "H", KYNY: "E", KYOH: "E", KYOK: "H", KYOR: "H", KYPA: "E", KYRI: "E", KYSC: "E", KYSD: "E",
  KYTN: "E", KYTX: "E", KYUT: "E", KYVA: "E", KYVT: "E", KYWA: "E", KYWI: "E", KYWV: "H", KYWY: "L",
  LAMA: "L", LAMD: "E", LAME: "E", LAMI: "E", LAMN: "L", LAMO: "E", LAMS: "L", LAMT: "E", LANC: "E",
  LAND: "L", LANE: "E", LANH: "L", LANJ: "E", LANM: "H", LANV: "E", LANY: "E", LAOH: "L", LAOK: "E",
  LAOR: "H", LAPA: "E", LARI: "E", LASC: "E", LASD: "L", LATN: "L", LATX: "L", LAUT: "L", LAVA: "E",
  LAVT: "E", LAWA: "E", LAWI: "L", LAWV: "E", LAWY: "L", MAMI: "H", MAMN: "H", MAMO: "H", MAMS: "H",
  MAMT: "H", MANC: "H", MAND: "H", MANE: "H", MANH: "H", MANJ: "H", MANM: "H", MANV: "H", MANY: "H",
  MAOH: "H", MAOK: "H", MAOR: "H", MAPA: "H", MARI: "H", MASC: "H", MASD: "H", MATN: "H", MATX: "H",
  MAUT: "H", MAVA: "H", MAVT: "H", MAWA: "H", MAWI: "H", MAWV: "H", MAWY: "E", MDMA: "L", MDMI: "E",
  MDMN: "L", MDMO: "E", MDMS: "L", MDMT: "E", MDNC: "L", MDND: "L", MDNE: "L", MDNH: "L", MDNJ: "L",
  MDNM: "H", MDNV: "E", MDNY: "E", MDOH: "L", MDOK: "E", MDOR: "H", MDPA: "E", MDRI: "E", MDSC: "E",
  MDSD: "L", MDTN: "L", MDTX: "L", MDUT: "L", MDVA: "E", MDVT: "E", MDWA: "E", MDWI: "L", MDWV: "E",
  MDWY: "L", MEMA: "L", MEMD: "E", MEMI: "E", MEMN: "L", MEMO: "E", MEMS: "L", MEMT: "L", MENC: "L",
  MEND: "L", MENE: "L", MENH: "L", MENJ: "L", MENM: "H", MENV: "E", MENY: "E", MEOH: "L", MEOK: "E",
  MEOR: "H", MEPA: "L", MERI: "L", MESC: "L", MESD: "L", METN: "L", METX: "L", MEUT: "L", MEVA: "L",
  MEVT: "E", MEWA: "L", MEWI: "L", MEWV: "E", MEWY: "L", MIMN: "L", MIMO: "E", MIMS: "L", MIMT: "E",
  MINC: "E", MIND: "L", MINE: "E", MINH: "L", MINJ: "E", MINM: "H", MINV: "E", MINY: "E", MIOH: "E",
  MIOK: "E", MIOR: "H", MIPA: "E", MIRI: "E", MISC: "E", MISD: "L", MITN: "L", MITX: "L", MIUT: "L",
  MIVA: "E", MIVT: "E", MIWA: "E", MIWI: "L", MIWV: "H", MIWY: "L", MNMO: "H", MNMS: "E", MNMT: "E",
  MNNC: "E", MNND: "E", MNNE: "E", MNNH: "E", MNNJ: "E", MNNM: "H", MNNV: "H", MNNY: "H", MNOH: "E",
  MNOK: "H", MNOR: "H", MNPA: "E", MNRI: "E", MNSC: "E", MNSD: "E", MNTN: "E", MNTX: "E", MNUT: "E",
  MNVA: "E", MNVT: "H", MNWA: "E", MNWI: "E", MNWV: "H", MNWY: "E", MOMT: "E", MONC: "E", MOND: "L",
  MONE: "E", MONH: "L", MONJ: "E", MONM: "H", MONV: "E", MONY: "E", MOOH: "L", MOOK: "E", MOOR: "H",
  MOPA: "E", MORI: "E", MOSC: "E", MOSD: "L", MOTN: "L", MOTX: "L", MOUT: "L", MOVA: "E", MOVT: "E",
  MOWA: "E", MOWI: "L", MOWV: "H", MOWY: "L", MSMO: "H", MSMT: "E", MSNC: "E", MSND: "E", MSNE: "E",
  MSNH: "E", MSNJ: "E", MSNM: "H", MSNV: "H", MSNY: "H", MSOH: "E", MSOK: "H", MSOR: "H", MSPA: "E",
  MSRI: "E", MSSC: "E", MSSD: "E", MSTN: "E", MSTX: "E", MSUT: "E", MSVA: "E", MSVT: "H", MSWA: "E",
  MSWI: "E", MSWV: "H", MSWY: "L", MTNC: "E", MTND: "E", MTNE: "E", MTNH: "E", MTNJ: "E", MTNM: "H",
  MTNV: "H", MTNY: "E", MTOH: "E", MTOK: "H", MTOR: "H", MTPA: "E", MTRI: "E", MTSC: "E", MTSD: "E",
  MTTN: "E", MTTX: "E", MTUT: "E", MTVA: "E", MTVT: "H", MTWA: "E", MTWI: "E", MTWV: "H", MTWY: "L",
  NCND: "E", NCOH: "E", NCOK: "H", NCOR: "H", NCPA: "E", NCRI: "E", NCSC: "E", NCSD: "E", NCTN: "E",
  NCTX: "E", NCUT: "E", NCVA: "E", NCVT: "H", NCWA: "E", NCWI: "E", NCWV: "H", NCWY: "L", NDOH: "E",
  NDOK: "H", NDOR: "H", NDPA: "E", NDRI: "H", NDSC: "H", NDSD: "E", NDTN: "E", NDTX: "E", NDUT: "E",
  NDVA: "E", NDVT: "H", NDWA: "E", NDWI: "E", NDWV: "H", NDWY: "E", NENC: "E", NEND: "E", NENH: "L",
  NENJ: "E", NENM: "H", NENV: "H", NENY: "E", NEOH: "E", NEOK: "H", NEOR: "H", NEPA: "E", NERI: "E",
  NESC: "E", NESD: "E", NETN: "E", NETX: "E", NEUT: "E", NEVA: "E", NEVT: "H", NEWA: "E", NEWI: "E",
  NEWV: "H", NEWY: "L", NHNC: "E", NHND: "E", NHNJ: "E", NHNM: "H", NHNY: "H", NHOH: "E", NHOK: "H",
  NHOR: "H", NHPA: "E", NHRI: "H", NHSC: "H", NHSD: "E", NHTN: "E", NHTX: "E", NHUT: "E", NHVA: "E",
  NHVT: "H", NHWA: "H", NHWI: "E", NHWV: "H", NHWY: "E", NJNC: "E", NJND: "E", NJNM: "H", NJNY: "E",
  NJOH: "E", NJOK: "H", NJOR: "H", NJPA: "E", NJRI: "E", NJSC: "E", NJSD: "E", NJTN: "E", NJTX: "E",
  NJUT: "E", NJVA: "E", NJVT: "E", NJWA: "E", NJWI: "E", NJWV: "H", NJWY: "E", NMNC: "L", NMND: "L",
  NMNY: "L", NMOH: "L", NMOK: "L", NMOR: "L", NMPA: "L", NMRI: "L", NMSC: "L", NMSD: "L", NMTN: "L",
  NMTX: "L", NMUT: "L", NMVA: "L", NMVT: "L", NMWA: "L", NMWI: "L", NMWV: "L", NMWY: "L", NTAK: "H",
  NTAL: "E", NTAR: "H", NTAZ: "H", NTCA: "H", NTCO: "E", NTCT: "E", NTDC: "H", NTDE: "H", NTFL: "L",
  NTGA: "E", NTHI: "E", NTIA: "E", NTID: "E", NTIL: "E", NTIN: "E", NTKS: "E", NTKY: "E", NTLA: "E",
  NTMA: "L", NTMD: "E", NTME: "H", NTMI: "E", NTMN: "L", NTMO: "E", NTMS: "E", NTMT: "E", NTNC: "E",
  NTND: "L", NTNE: "E", NTNH: "L", NTNJ: "E", NTNM: "H", NTNV: "H", NTNY: "E", NTOH: "E", NTOK: "H",
  NTOR: "H", NTPA: "E", NTRI: "E", NTSC: "E", NTSD: "E", NTTN: "E", NTTX: "L", NTUT: "L", NTVA: "E",
  NTVT: "H", NTWA: "E", NTWI: "E", NTWV: "H", NTWY: "L", NVNC: "L", NVND: "L", NVNH: "L", NVNJ: "L",
  NVNM: "H", NVNY: "E", NVOH: "L", NVOK: "E", NVOR: "H", NVPA: "L", NVRI: "L", NVSC: "L", NVSD: "L",
  NVTN: "L", NVTX: "L", NVUT: "L", NVVA: "L", NVVT: "E", NVWA: "E", NVWI: "L", NVWV: "E", NVWY: "L",
  NYNC: "E", NYND: "L", NYOH: "L", NYOK: "E", NYOR: "H", NYPA: "E", NYRI: "E", NYSC: "E", NYSD: "L",
  NYTN: "L", NYTX: "L", NYUT: "L", NYVA: "E", NYVT: "E", NYWA: "E", NYWI: "L", NYWV: "E", NYWY: "L",
  OHOK: "H", OHOR: "H", OHPA: "E", OHRI: "E", OHSC: "E", OHSD: "E", OHTN: "E", OHTX: "E", OHUT: "E",
  OHVA: "E", OHVT: "H", OHWA: "E", OHWI: "E", OHWV: "H", OHWY: "L", OKOR: "H", OKPA: "L", OKRI: "L",
  OKSC: "L", OKSD: "L", OKTN: "L", OKTX: "L", OKUT: "L", OKVA: "L", OKVT: "E", OKWA: "L", OKWI: "L",
  OKWV: "E", OKWY: "L", ORPA: "L", ORRI: "L", ORSC: "L", ORSD: "L", ORTN: "L", ORTX: "L", ORUT: "L",
  ORVA: "L", ORVT: "L", ORWA: "L", ORWI: "L", ORWV: "E", ORWY: "L", PARI: "E", PASC: "E", PASD: "E",
  PATN: "E", PATX: "E", PAUT: "E", PAVA: "E", PAVT: "E", PAWA: "E", PAWI: "E", PAWV: "H", PAWY: "L",
  RISC: "E", RISD: "E", RITN: "E", RITX: "E", RIUT: "L", RIVA: "E", RIVT: "E", RIWA: "E", RIWI: "E",
  RIWV: "H", RIWY: "L", SCSD: "E", SCTN: "E", SCTX: "E", SCUT: "L", SCVA: "E", SCVT: "E", SCWA: "E",
  SCWI: "E", SCWV: "H", SCWY: "L", SDTN: "E", SDTX: "E", SDUT: "E", SDVA: "E", SDVT: "H", SDWA: "E",
  SDWI: "E", SDWV: "H", SDWY: "L", TNTX: "E", TNUT: "E", TNVA: "E", TNVT: "H", TNWA: "E", TNWI: "E",
  TNWV: "H", TNWY: "L", TXUT: "E", TXVA: "E", TXVT: "H", TXWA: "E", TXWI: "E", TXWV: "H", TXWY: "E",
  UTVA: "E", UTVT: "H", UTWA: "E", UTWI: "E", UTWV: "H", UTWY: "E", VAWA: "E", VAWI: "E", VAWV: "H",
  VAWY: "L", VTVA: "E", VTWA: "E", VTWI: "L", VTWV: "H", VTWY: "L", WAWI: "E", WAWV: "H", WAWY: "L",
  WIWY: "L", WVWI: "L", WVWY: "L",
};

/**
 * Look up NAEP's call for a pair of states in either order.
 * @param {string} a postal code of the first state
 * @param {string} b postal code of the second state
 * @returns {"H"|"L"|"E"|null} the call from a's point of view, or null if the pair is missing
 */
export function comparePair(a, b) {
  if (STATE_COMPARISONS[a + b]) return STATE_COMPARISONS[a + b];
  const reverse = STATE_COMPARISONS[b + a];
  if (!reverse) return null;
  return reverse === "H" ? "L" : reverse === "L" ? "H" : "E";
}

/** Pairs of states only (the nation excluded), and how many NAEP cannot tell apart. */
export function countIndistinguishableStatePairs() {
  let total = 0, equal = 0;
  for (const [key, call] of Object.entries(STATE_COMPARISONS)) {
    if (key.startsWith("NT") || key.endsWith("NT")) continue;
    total += 1;
    if (call === "E") equal += 1;
  }
  return { total, equal };
}
