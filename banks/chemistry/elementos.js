'use strict';

window.STEMChemistryElements = (() => {

  const data = `
H Hidrógeno
He Helio
Li Litio
Be Berilio
B Boro
C Carbono
N Nitrógeno
O Oxígeno
F Flúor
Ne Neón
Na Sodio
Mg Magnesio
Al Aluminio
Si Silicio
P Fósforo
S Azufre
Cl Cloro
Ar Argón
K Potasio
Ca Calcio
Sc Escandio
Ti Titanio
V Vanadio
Cr Cromo
Mn Manganeso
Fe Hierro
Co Cobalto
Ni Níquel
Cu Cobre
Zn Zinc
Ga Galio
Ge Germanio
As Arsénico
Se Selenio
Br Bromo
Kr Kriptón
Rb Rubidio
Sr Estroncio
Y Itrio
Zr Circonio
Nb Niobio
Mo Molibdeno
Tc Tecnecio
Ru Rutenio
Rh Rodio
Pd Paladio
Ag Plata
Cd Cadmio
In Indio
Sn Estaño
Sb Antimonio
Te Telurio
I Yodo
Xe Xenón
Cs Cesio
Ba Bario
La Lantano
Ce Cerio
Pr Praseodimio
Nd Neodimio
Pm Prometio
Sm Samario
Eu Europio
Gd Gadolinio
Tb Terbio
Dy Disprosio
Ho Holmio
Er Erbio
Tm Tulio
Yb Iterbio
Lu Lutecio
Hf Hafnio
Ta Tantalio
W Wolframio
Re Renio
Os Osmio
Ir Iridio
Pt Platino
Au Oro
Hg Mercurio
Tl Talio
Pb Plomo
Bi Bismuto
Po Polonio
At Astato
Rn Radón
Fr Francio
Ra Radio
Ac Actinio
Th Torio
Pa Protactinio
U Uranio
Np Neptunio
Pu Plutonio
Am Americio
Cm Curio
Bk Berkelio
Cf Californio
Es Einsteinio
Fm Fermio
Md Mendelevio
No Nobelio
Lr Lawrencio
Rf Rutherfordio
Db Dubnio
Sg Seaborgio
Bh Bohrio
Hs Hasio
Mt Meitnerio
Ds Darmstatio
Rg Roentgenio
Cn Copernicio
Nh Nihonio
Fl Flerovio
Mc Moscovio
Lv Livermorio
Ts Teneso
Og Oganesón
`.trim().split('\n');

  // Isotopos seleccionados para ejercicios.
  const isotopes = {
    H:[1,2,3],
    He:[3,4],
    Li:[6,7],
    Be:[9],
    B:[10,11],
    C:[12,13,14],
    N:[14,15],
    O:[16,17,18],
    F:[19],
    Ne:[20,21,22],
    Na:[23],
    Mg:[24,25,26],
    Al:[27],
    Si:[28,29,30],
    P:[31],
    S:[32,33,34,36],
    Cl:[35,37],
    Ar:[36,38,40],
    K:[39,40,41],
    Ca:[40,42,43,44,46,48],
    Sc:[45],
    Ti:[46,47,48,49,50],
    V:[50,51],
    Cr:[50,52,53,54],
    Mn:[55],
    Fe:[54,56,57,58],
    Co:[59],
    Ni:[58,60,61,62,64],
    Cu:[63,65],
    Zn:[64,66,67,68,70],
    Ga:[69,71],
    Ge:[70,72,73,74,76],
    As:[75],
    Se:[74,76,77,78,80,82],
    Br:[79,81],
    Kr:[78,80,82,83,84,86],
    Rb:[85,87],
    Sr:[84,86,87,88],
    Y:[89],
    Zr:[90,91,92,94,96],
    Nb:[93],
    Mo:[92,94,95,96,97,98,100],
    Tc:[99],
    Ru:[96,98,99,100,101,102,104],
    Rh:[103],
    Pd:[102,104,105,106,108,110],
    Ag:[107,109],
    Cd:[106,108,110,111,112,113,114,116],
    In:[113,115],
    Sn:[112,114,115,116,117,118,119,120,122,124],
    Sb:[121,123],
    Te:[120,122,123,124,125,126,128,130],
    I:[127,131],
    Xe:[124,126,128,129,130,131,132,134,136],
    Cs:[133,137],
    Ba:[130,132,134,135,136,137,138],
    La:[138,139],
    Ce:[136,138,140,142],
    W:[180,182,183,184,186],
    Pt:[190,192,194,195,196,198],
    Au:[197],
    Hg:[196,198,199,200,201,202,204],
    Pb:[204,206,207,208],
    Bi:[209],
    Po:[210],
    Rn:[222],
    Ra:[226],
    Th:[232],
    U:[234,235,238],
    Pu:[239,240]
  };

  // Cargas monoatomicas utilizadas en ejercicios.
  const charges = {
    H:[-1,1],
    Li:[1],
    Be:[2],
    N:[-3],
    O:[-2],
    F:[-1],
    Na:[1],
    Mg:[2],
    Al:[3],
    P:[-3],
    S:[-2],
    Cl:[-1],
    K:[1],
    Ca:[2],
    Sc:[3],
    Ti:[3,4],
    V:[2,3],
    Cr:[2,3],
    Mn:[2,3],
    Fe:[2,3],
    Co:[2,3],
    Ni:[2],
    Cu:[1,2],
    Zn:[2],
    Ga:[3],
    Se:[-2],
    Br:[-1],
    Rb:[1],
    Sr:[2],
    Y:[3],
    Ag:[1],
    Cd:[2],
    In:[3],
    Sn:[2,4],
    Te:[-2],
    I:[-1],
    Cs:[1],
    Ba:[2],
    La:[3],
    Au:[1,3],
    Hg:[2],
    Tl:[1,3],
    Pb:[2,4],
    Bi:[3],
    Ra:[2]
  };

  const elements = data.map((line,i) => {

    const [symbol,name] = line.trim().split(' ');

    return Object.freeze({
      Z:i+1,
      symbol,
      name,
      isotopes:Object.freeze([
        ...(isotopes[symbol] || [])
      ]),
      charges:Object.freeze([
        ...(charges[symbol] || [])
      ])
    });

  });

  const normalize = value => String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .trim()
    .toLowerCase();

  const bySymbol = new Map(
    elements.map(e=>[e.symbol,e])
  );

  const byName = new Map(
    elements.map(e=>[normalize(e.name),e])
  );

  function get(value) {

    if (/^\d+$/.test(String(value))) {
      return elements[Number(value)-1];
    }

    return bySymbol.get(String(value).trim()) ||
      byName.get(normalize(value));
  }

  function species(symbol,A,q=0) {

    const e=get(symbol);

    if (!e) {
      throw new Error('Elemento inexistente.');
    }

    if (!e.isotopes.includes(A)) {
      throw new Error('Isotopo no registrado.');
    }

    if (q!==0 && !e.charges.includes(q)) {
      throw new Error('Carga no registrada.');
    }

    return Object.freeze({
      ...window.STEMChemistryUtils.particles(e.Z,A,q),
      symbol:e.symbol,
      name:e.name,
      notation:window.STEMChemistryUtils.atomicNotation(
        e.symbol,A,e.Z,q
      )
    });

  }

  function available(filter={}) {

    return elements.filter(e=>
      (!filter.isotopes || e.isotopes.length>0) &&
      (!filter.ions || e.charges.length>0) &&
      (!filter.maxZ || e.Z<=filter.maxZ)
    );

  }

  function randomSpecies(filter={}) {

    const B=window.STEMChemistryBank;

    const candidates=available({
      ...filter,
      isotopes:true
    }).filter(e=>
      filter.charge==='positive'
        ? e.charges.some(q=>q>0)
        : filter.charge==='negative'
          ? e.charges.some(q=>q<0)
          : filter.charge==='ion'
            ? e.charges.length>0
            : true
    );

    const e=B.pick(candidates);
    const A=B.pick(e.isotopes);

    let q=0;

    if(filter.charge==='positive'){
      q=B.pick(e.charges.filter(q=>q>0));
    }else if(filter.charge==='negative'){
      q=B.pick(e.charges.filter(q=>q<0));
    }else if(filter.charge==='ion'){
      q=B.pick(e.charges);
    }else if(filter.charge==='mixed'){
      q=B.pick([0,...e.charges]);
    }

    return species(e.symbol,A,q);

  }

  return Object.freeze({
    all:()=>[...elements],
    count:()=>elements.length,
    get,
    species,
    available,
    randomSpecies
  });

})();
