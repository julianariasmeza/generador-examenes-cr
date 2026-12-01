'use strict';

(()=>{
  const B=window.STEMChemistryBank;
  const U=window.STEMChemistryUtils;

  function register(id,topic,kind,difficulty,generate){
    B.register('organic-'+id,{
      topic,level:'11',kind,difficulty,generate
    });
  }

  function concepts(topic,prefix,rows){
    rows.forEach(([q,r,...wrong],i)=>{
      register(
        prefix+'-concept-'+(i+1),
        topic,'conceptual','basic',
        ()=>B.item(q,r,`Respuesta: ${r}.`,wrong)
      );
    });
  }

  function numeric(q,r,s){
    return B.item(
      q,String(r),s,U.numericOptions(r)
    );
  }

  const roots=[
    '', 'met','et','prop','but','pent',
    'hex','hept','oct','non','dec',
    'undec','dodec'
  ];

  const families=[
    {
      id:'alkane',
      topic:'Alcanos',
      suffix:'ano',
      hydrogen:n=>2*n+2,
      double:0,triple:0,
      min:1
    },
    {
      id:'alkene',
      topic:'Alquenos',
      suffix:'eno',
      hydrogen:n=>2*n,
      double:1,triple:0,
      min:2
    },
    {
      id:'alkyne',
      topic:'Alquinos',
      suffix:'ino',
      hydrogen:n=>2*n-2,
      double:0,triple:1,
      min:2
    }
  ];

  function formula(n,h){
    return 'C'+(n===1?'':U.sub(n))+
      'H'+(h===1?'':U.sub(h));
  }

  function structure(n,position,order){
    const bonds=Array(n-1).fill(1);

    if(order>1)bonds[position-1]=order;

    const groups=Array.from({length:n},(_,i)=>{
      const h=4-(bonds[i-1]||0)-(bonds[i]||0);
      return 'C'+(h?'H'+(h===1?'':U.sub(h)):'');
    });

    return groups.map((g,i)=>
      g+(i<bonds.length
        ?['','–','=','≡'][bonds[i]]
        :'')
    ).join('');
  }

  function name(n,position,family){
    if(family.id==='alkane' || n<=3){
      return roots[n]+family.suffix;
    }

    return roots[n]+'-'+position+'-'+family.suffix;
  }

  for(const family of families){

    for(let n=family.min;n<=10;n++){

      const h=family.hydrogen(n);
      const order=family.triple?3:family.double?2:1;

      function position(){
        return order===1?1:B.rand(1,Math.floor(n/2));
      }

      register(
        `${family.id}-formula-${n}`,
        family.topic,'calculation','basic',
        ()=>{
          const p=position();
          const r=formula(n,h);

          return B.item(
            `Determine la fórmula molecular del ${name(n,p,family)}.`,
            r,
            `Número de carbonos: ${n}; número de hidrógenos: ${h}. Fórmula: ${r}.`,
            [2,4,6].map(k=>formula(n,h+k))
          );
        }
      );

      register(
        `${family.id}-name-${n}`,
        family.topic,'interpretation','intermediate',
        ()=>{
          const p=position();
          const r=name(n,p,family);

          const wrong=families
            .filter(f=>f.id!==family.id && n>=f.min)
            .map(f=>name(n,p,f));

          for(const k of [n+1,n+2,n+3]){
            if(wrong.length>=3)break;
            wrong.push(name(k,p,family));
          }

          return B.item(
            `Seleccione el nombre de ${structure(n,p,order)}.`,
            r,
            `Cadena principal de ${n} carbonos. Nombre: ${r}.`,
            wrong
          );
        }
      );

      register(
        `${family.id}-hydrogens-${n}`,
        family.topic,'calculation','basic',
        ()=>numeric(
          `¿Cuántos átomos de hidrógeno contiene un ${family.topic.toLowerCase().slice(0,-1)} acíclico con ${n} átomos de carbono${order>1?' y un único enlace múltiple':''}?`,
          h,
          `Número de hidrógenos: ${h}.`
        )
      );

      register(
        `${family.id}-sigma-${n}`,
        'Enlaces sigma y pi','calculation','intermediate',
        ()=>{
          const p=position();
          const sigma=n-1+h;

          return numeric(
            `Determine el número total de enlaces sigma (σ), incluyendo los enlaces C–H, en ${structure(n,p,order)}.`,
            sigma,
            `σ(C–C)=${n-1}; σ(C–H)=${h}; σ total=${sigma}.`
          );
        }
      );

      register(
        `${family.id}-mass-${n}`,
        family.topic,'problem','intermediate',
        parameters=>{
          const mol=parameters
            ?U.positive(parameters.mol)
            :B.rand(1,10);

          if(mol<0.001 || mol>1000000){
            throw new Error('Cantidad de sustancia fuera de rango.');
          }

          const M=12*n+h;
          const r=mol*M;

          return {
            ...B.item(
            `Calcule la masa de ${U.fmt(mol)} mol de ${formula(n,h)}. Utilice C=12 g/mol y H=1 g/mol.`,
            `${U.fmt(r)} g`,
            `M=12×${n}+${h}=${M} g/mol; m=${U.fmt(mol)}×${M}=${U.fmt(r)} g.`,
            [r+M,r+2*M,r+3*M].map(x=>`${U.fmt(x)} g`)
            ),
            chemistryData:{mol}
          };
        }
      );

    }
  }

  concepts('Alcanos','alkane',[
    ['¿Qué caracteriza a un alcano acíclico?','Solo enlaces sencillos entre carbonos','Un enlace doble obligatorio','Un enlace triple obligatorio','Un grupo carbonilo'],
    ['¿Cuál es la fórmula general de los alcanos acíclicos?','CₙH₂ₙ₊₂','CₙH₂ₙ','CₙH₂ₙ₋₂','CₙHₙ'],
    ['¿Qué tipo de hidrocarburo es el metano?','Alcano','Alqueno','Alquino','Alcohol'],
    ['¿Qué hibridación presentan los carbonos de un alcano?','sp³','sp²','sp','d²sp³']
  ]);

  concepts('Alquenos','alkene',[
    ['¿Qué caracteriza a un alqueno?','Posee al menos un enlace doble C=C','Solo posee enlaces sencillos C–C','Posee obligatoriamente un enlace triple','Contiene un grupo carboxilo'],
    ['¿Cuál es la fórmula general de un alqueno acíclico con un único doble enlace?','CₙH₂ₙ','CₙH₂ₙ₊₂','CₙH₂ₙ₋₂','CₙHₙ'],
    ['¿Qué hibridación presentan los carbonos de un enlace C=C?','sp²','sp³','sp','dsp²'],
    ['¿Qué tipo de hidrocarburo es el eteno?','Alqueno','Alcano','Alquino','Cetona']
  ]);

  concepts('Alquinos','alkyne',[
    ['¿Qué caracteriza a un alquino?','Posee al menos un enlace triple C≡C','Solo presenta enlaces sencillos','Contiene necesariamente oxígeno','Posee un grupo hidroxilo'],
    ['¿Cuál es la fórmula general de un alquino acíclico con un único triple enlace?','CₙH₂ₙ₋₂','CₙH₂ₙ','CₙH₂ₙ₊₂','CₙHₙ₊₂'],
    ['¿Qué hibridación presentan los carbonos de un enlace C≡C?','sp','sp²','sp³','dsp²'],
    ['¿Qué tipo de hidrocarburo es el etino?','Alquino','Alcano','Alqueno','Éter']
  ]);

  concepts('Enlaces sigma y pi','sigma-pi',[
    ['¿Cuántos enlaces sigma contiene un enlace sencillo?','1','0','2','3'],
    ['¿Cuántos enlaces sigma contiene un enlace doble?','1','0','2','3'],
    ['¿Cuántos enlaces pi contiene un enlace doble?','1','0','2','3'],
    ['¿Cuántos enlaces pi contiene un enlace triple?','2','0','1','3'],
    ['¿Cuántos enlaces sigma contiene un enlace triple?','1','0','2','3'],
    ['¿Qué enlace permite el solapamiento lateral de orbitales?','Pi','Sigma','Iónico','Metálico']
  ]);

  const structures=[
    ['CH₃–CH₃',7,0,1,0,0],
    ['CH₃–CH₂–CH₃',10,0,2,0,0],
    ['CH₂=CH₂',5,1,0,1,0],
    ['CH₃–CH=CH–CH₃',11,1,2,1,0],
    ['CH≡CH',3,2,0,0,1],
    ['CH₃–C≡C–CH₃',9,2,2,0,1],
    ['CH₂=CH–CH₂–C≡CH',10,3,2,1,1],
    ['CH₂=CH–CH=CH₂',9,2,1,2,0],
    ['CH₃–CH₂–CH₂–CH₃',13,0,3,0,0],
    ['CH₃–CH₂–C≡CH',9,2,2,0,1]
  ];

  structures.forEach(([text,sigma,pi,single,double,triple],i)=>{

    for(const [id,label,r] of [
      ['sigma','enlaces sigma totales, incluyendo C–H',sigma],
      ['pi','enlaces pi',pi],
      ['single','enlaces sencillos C–C',single],
      ['double','enlaces dobles C=C',double],
      ['triple','enlaces triples C≡C',triple]
    ]){

      register(
        `bonds-${i}-${id}`,
        'Enlaces sigma y pi',
        'interpretation','intermediate',
        ()=>numeric(
          `Determine la cantidad de ${label} en ${text}.`,
          r,
          `Enlaces C–C sencillos=${single}; dobles=${double}; triples=${triple}; σ=${sigma}; π=${pi}.`
        )
      );

    }

  });

  const branched=[
    ['CH₃–CH(CH₃)–CH₃','2-metilpropano',3,0,1,0],
    ['CH₃–CH(CH₃)–CH₂–CH₃','2-metilbutano',3,1,1,0],
    ['CH₃–C(CH₃)₂–CH₃','2,2-dimetilpropano',4,0,0,1],
    ['CH₃–CH(CH₃)–CH(CH₃)–CH₃','2,3-dimetilbutano',4,0,2,0],
    ['CH₃–C(CH₃)₂–CH₂–CH₃','2,2-dimetilbutano',4,1,0,1],
    ['CH₃–CH₂–CH(CH₃)–CH₂–CH₃','3-metilpentano',3,2,1,0],
    ['CH₃–CH(CH₃)–CH₂–CH(CH₃)–CH₃','2,4-dimetilpentano',4,1,2,0],
    ['CH₃–C(CH₃)₂–CH(CH₃)–CH₃','2,2,3-trimetilbutano',5,0,1,1],
    ['CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃','2,2,4-trimetilpentano',5,1,1,1],
    ['CH₃–CH₂–CH(CH₂CH₃)–CH₂–CH₃','3-etilpentano',3,3,1,0],
    ['CH₃–CH₂–CH(CH₃)–CH₂–CH(CH₃)–CH₂–CH₃','3,5-dimetilheptano',4,3,2,0],
    ['CH₃–CH(CH₃)–CH₂–C(CH₃)₂–CH₂–CH₃','2,4,4-trimetilhexano',5,2,1,1]
  ];

  branched.forEach(([text,r,p,s,t,q],i)=>{

    register(
      'branched-name-'+i,
      'Nomenclatura de alcanos ramificados',
      'interpretation','intermediate',
      ()=>B.item(
        `Determine el nombre IUPAC de ${text}.`,
        r,
        `Se identifica la cadena principal más larga y se asignan los localizadores menores. Nombre: ${r}.`,
        B.shuffle(branched.filter(
          x=>x[1]!==r
        )).slice(0,3).map(x=>x[1])
      )
    );

    for(const [id,label,value] of [
      ['primary','primarios',p],
      ['secondary','secundarios',s],
      ['tertiary','terciarios',t],
      ['quaternary','cuaternarios',q]
    ]){

      register(
        `carbon-${i}-${id}`,
        'Clasificación de carbonos',
        'interpretation','intermediate',
        ()=>numeric(
          `¿Cuántos carbonos ${label} contiene ${text}?`,
          value,
          `Primarios=${p}; secundarios=${s}; terciarios=${t}; cuaternarios=${q}.`
        )
      );

    }

  });

  concepts('Clasificación de carbonos','carbon',[
    ['¿A cuántos carbonos está unido directamente un carbono primario?','1','2','3','4'],
    ['¿A cuántos carbonos está unido directamente un carbono secundario?','2','1','3','4'],
    ['¿A cuántos carbonos está unido directamente un carbono terciario?','3','1','2','4'],
    ['¿A cuántos carbonos está unido directamente un carbono cuaternario?','4','1','2','3']
  ]);

  concepts('Nomenclatura de alcanos ramificados','branched',[
    ['¿Qué criterio determina la cadena principal de un alcano ramificado?','Mayor cantidad de carbonos consecutivos','Mayor cantidad de hidrógenos aislados','Mayor número de oxígenos','Cadena más corta'],
    ['¿Qué indica el prefijo di- en dimetil?','Dos sustituyentes metilo','Dos cadenas principales','Dos enlaces dobles','Dos carbonos en total'],
    ['¿Cuál es la fórmula del sustituyente metilo?','–CH₃','–CH₂CH₃','–OH','–COOH'],
    ['¿Cuál es la fórmula del sustituyente etilo?','–CH₂CH₃','–CH₃','–OH','–CHO']
  ]);

  const unsaturated=[
    ['CH₂=C(CH₃)–CH₂–CH₃','2-metilbut-1-eno','Alqueno'],
    ['CH₂=CH–CH(CH₃)–CH₃','3-metilbut-1-eno','Alqueno'],
    ['CH₃–C(CH₃)=CH–CH₃','2-metilbut-2-eno','Alqueno'],
    ['CH₂=CH–CH₂–CH(CH₃)–CH₂–CH₃','4-metilhex-1-eno','Alqueno'],
    ['CH₃–CH=CH–CH(CH₃)–CH₂–CH₃','4-metilhex-2-eno','Alqueno'],
    ['CH₂=CH–CH₂–C(CH₃)₂–CH₃','4,4-dimetilpent-1-eno','Alqueno'],
    ['CH₃–C(CH₃)=CH–CH₂–CH(CH₃)–CH₃','2,5-dimetilhex-2-eno','Alqueno'],
    ['CH₂=C(CH₃)–CH(F)–CH₂–CH₂–CH₂–CH₃','3-fluoro-2-metilhept-1-eno','Alqueno'],
    ['CH≡C–CH(CH₃)–CH₃','3-metilbut-1-ino','Alquino'],
    ['CH₃–C≡C–CH(CH₃)–CH₂–CH₃','4-metilhex-2-ino','Alquino'],
    ['CH≡C–CH₂–C(CH₃)₂–CH₃','4,4-dimetilpent-1-ino','Alquino'],
    ['CH₃–CH₂–C≡C–C(Br)(CH₂CH₃)–CH₂–CH₂–CH₃','5-bromo-5-etiloct-3-ino','Alquino']
  ];

  unsaturated.forEach(([text,r,family],i)=>{

    const topic=family==='Alqueno'
      ?'Nomenclatura de alquenos ramificados'
      :'Nomenclatura de alquinos ramificados';

    register(
      'unsaturated-name-'+i,
      topic,'interpretation','advanced',
      ()=>B.item(
        `Determine el nombre IUPAC de ${text}.`,
        r,
        `Se numera la cadena principal para asignar el menor localizador al enlace múltiple. Nombre: ${r}.`,
        B.shuffle(unsaturated.filter(
          x=>x[1]!==r && x[2]===family
        )).slice(0,3).map(x=>x[1])
      )
    );

  });

  concepts('Nomenclatura de alquenos ramificados','branched-alkene',[
    ['¿Qué enlace debe recibir el menor localizador al numerar un alqueno sencillo?','C=C','C–H','C–C sencillo','Enlace del sustituyente metilo'],
    ['¿Qué terminación identifica un alqueno en su nombre?','-eno','-ano','-ino','-ol']
  ]);

  concepts('Nomenclatura de alquinos ramificados','branched-alkyne',[
    ['¿Qué enlace debe recibir el menor localizador al numerar un alquino sencillo?','C≡C','C–H','C–C sencillo','Enlace del sustituyente etilo'],
    ['¿Qué terminación identifica un alquino en su nombre?','-ino','-eno','-ano','-al']
  ]);

  const functional=[
    ['CH₃OH','Alcohol','Hidroxilo'],
    ['CH₃CH₂OH','Alcohol','Hidroxilo'],
    ['CH₃CHO','Aldehído','Carbonilo terminal'],
    ['CH₃CH₂CHO','Aldehído','Carbonilo terminal'],
    ['CH₃COCH₃','Cetona','Carbonilo interno'],
    ['CH₃COCH₂CH₃','Cetona','Carbonilo interno'],
    ['CH₃COOH','Ácido carboxílico','Carboxilo'],
    ['HCOOH','Ácido carboxílico','Carboxilo'],
    ['CH₃COOCH₃','Éster','Éster'],
    ['CH₃COOCH₂CH₃','Éster','Éster'],
    ['CH₃OCH₃','Éter','Éter'],
    ['CH₃OCH₂CH₃','Éter','Éter'],
    ['CH₃NH₂','Amina','Amino'],
    ['CH₃CH₂NH₂','Amina','Amino'],
    ['CH₃CONH₂','Amida','Amida'],
    ['CH₃CH₂CONH₂','Amida','Amida']
  ];

  const functionTypes=[...new Set(
    functional.map(x=>x[1])
  )];

  const groups=[...new Set(
    functional.map(x=>x[2])
  )];

  functional.forEach(([text,type,group],i)=>{

    register(
      'functional-type-'+i,
      'Grupos funcionales',
      'interpretation','basic',
      ()=>B.item(
        `Identifique la familia orgánica de ${text}.`,
        type,
        `El compuesto pertenece a la familia ${type.toLowerCase()}.`,
        B.shuffle(functionTypes.filter(
          x=>x!==type
        )).slice(0,3)
      )
    );

    register(
      'functional-group-'+i,
      'Grupos funcionales',
      'interpretation','intermediate',
      ()=>B.item(
        `Identifique el grupo funcional de ${text}.`,
        group,
        `Grupo funcional: ${group}.`,
        B.shuffle(groups.filter(
          x=>x!==group
        )).slice(0,3)
      )
    );

  });

  concepts('Grupos funcionales','functional',[
    ['¿Qué grupo caracteriza a los alcoholes?','Hidroxilo','Carboxilo','Amino','Carbonilo terminal'],
    ['¿Qué grupo caracteriza a los ácidos carboxílicos?','–COOH','–OH','–NH₂','–CHO'],
    ['¿Qué familia contiene un carbonilo entre dos carbonos?','Cetonas','Alcoholes','Éteres','Alcanos'],
    ['¿Qué familia presenta el grupo –CHO?','Aldehídos','Alcanos','Éteres','Aminas'],
    ['¿Qué familia presenta la estructura R–O–R′?','Éteres','Alcoholes','Aldehídos','Alquinos'],
    ['¿Qué familia presenta la estructura R–COO–R′?','Ésteres','Éteres','Cetonas','Alcanos']
  ]);

  concepts('Isomería orgánica','isomer',[
    ['¿Qué tienen en común los isómeros estructurales?','Fórmula molecular','Conectividad de todos sus átomos','Nombre IUPAC','Todas sus propiedades físicas'],
    ['¿Qué diferencia a los isómeros de cadena?','Esqueleto carbonado','Número total de átomos','Fórmula molecular','Número atómico del carbono'],
    ['¿Qué diferencia a los isómeros de posición?','Ubicación de un grupo o enlace','Fórmula molecular','Cantidad total de carbonos','Masa molecular'],
    ['¿Qué diferencia a los isómeros de función?','Grupo funcional','Número total de átomos','Masa molecular','Fórmula molecular'],
    ['¿Cuántos isómeros constitucionales acíclicos tiene C₄H₁₀?','2','1','3','4'],
    ['¿Cuántos isómeros constitucionales acíclicos tiene C₅H₁₂?','3','1','2','4'],
    ['¿Qué relación existe entre butano y 2-metilpropano?','Isómeros de cadena','Isótopos','Isómeros de posición','Compuestos con distinta fórmula molecular'],
    ['¿Qué relación existe entre but-1-eno y but-2-eno?','Isómeros de posición','Isótopos','Isómeros de función','Compuestos con diferente fórmula molecular'],
    ['¿Qué relación existe entre etanol y dimetil éter?','Isómeros de función','Isómeros de cadena','Isótopos','Compuestos con distinta fórmula molecular']
  ]);

})();
