'use strict';

(()=>{
  const B=window.STEMChemistryBank;
  const topic='Geometría y polaridad molecular';

  const molecules=[
    ['H₂O','Angular','Polar'],
    ['CO₂','Lineal','No polar'],
    ['BF₃','Trigonal plana','No polar'],
    ['NH₃','Piramidal trigonal','Polar'],
    ['CH₄','Tetraédrica','No polar'],
    ['CCl₄','Tetraédrica','No polar'],
    ['BeCl₂','Lineal','No polar'],
    ['SO₂','Angular','Polar'],
    ['PCl₃','Piramidal trigonal','Polar'],
    ['SiCl₄','Tetraédrica','No polar'],
    ['H₂S','Angular','Polar'],
    ['CF₄','Tetraédrica','No polar'],
    ['HCN','Lineal','Polar'],
    ['BCl₃','Trigonal plana','No polar'],
    ['NF₃','Piramidal trigonal','Polar'],
    ['CH₃Cl','Tetraédrica','Polar'],
    ['CH₂Cl₂','Tetraédrica','Polar'],
    ['CHCl₃','Tetraédrica','Polar'],
    ['CS₂','Lineal','No polar'],
    ['OF₂','Angular','Polar']
  ];

  const geometries=[
    'Angular','Lineal','Trigonal plana',
    'Piramidal trigonal','Tetraédrica'
  ];

  molecules.forEach(([formula,geometry,polarity],i)=>{

    B.register(`molecular-geometry-${i+1}`,{
      topic,level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate:()=>B.item(
        `Determine la geometría molecular de ${formula}, considerada como molécula aislada.`,
        geometry,
        `${formula} presenta geometría ${geometry.toLowerCase()}.`,
        B.shuffle(geometries.filter(
          x=>x!==geometry
        )).slice(0,3)
      )
    });

    B.register(`molecular-polarity-${i+1}`,{
      topic,level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate(){
        const r=`${geometry}; ${polarity}`;

        const opposite=polarity==='Polar'
          ?'No polar':'Polar';

        const other=B.pick(
          geometries.filter(x=>x!==geometry)
        );

        return B.item(
          `Determine la geometría y polaridad molecular de ${formula}, considerada como molécula aislada.`,
          r,
          `Geometría: ${geometry}. Polaridad: ${polarity}.`,
          [
            `${geometry}; ${opposite}`,
            `${other}; ${polarity}`,
            `${other}; ${opposite}`
          ]
        );
      }
    });

  });


  molecules.forEach(([formula,geometry,polarity],i)=>{

    function attach(z){

      return window.STEMChemistryFigures
        ?window.STEMChemistryFigures.attach(z,formula)
        :z;
    }

    B.register(`molecular-visual-geometry-${i+1}`,{
      topic,
      level:'10',
      kind:'interpretation',
      difficulty:'basic',

      generate:()=>attach(B.item(
        `Observe la representación espacial de ${formula}. Identifique su geometría molecular.`,
        geometry,
        `La disposición de los átomos corresponde a una geometría ${geometry.toLowerCase()}.`,
        B.shuffle(
          geometries.filter(x=>x!==geometry)
        ).slice(0,3)
      ))
    });

    B.register(`molecular-visual-polarity-${i+1}`,{
      topic,
      level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate(){

        const opposite=polarity==='Polar'
          ?'No polar':'Polar';

        const other=B.pick(
          geometries.filter(x=>x!==geometry)
        );

        return attach(B.item(
          `Analice la representación de ${formula} y determine su geometría y polaridad molecular.`,
          `${geometry}; ${polarity}`,
          `Geometría: ${geometry}. Polaridad: ${polarity}.`,
          [
            `${geometry}; ${opposite}`,
            `${other}; ${polarity}`,
            `${other}; ${opposite}`
          ]
        ));
      }
    });

  });

  const concepts=[
    ['¿Qué determina la polaridad molecular?','La suma vectorial de los dipolos','Solo la masa molecular','Solo el número de átomos','Solo el número de neutrones'],
    ['¿Por qué CO₂ es no polar?','Sus dipolos se cancelan','No contiene enlaces','No contiene electrones','Su geometría es angular'],
    ['¿Por qué H₂O es polar?','Su geometría angular impide cancelar los dipolos','Es lineal y simétrica','Carece de enlaces','Es un metal'],
    ['¿Cuál es el ángulo ideal de una molécula tetraédrica?','109,5°','90°','120°','180°'],
    ['¿Cuál es el ángulo ideal de una geometría trigonal plana?','120°','90°','109,5°','180°'],
    ['¿Cuál es el ángulo de una molécula triatómica lineal?','180°','90°','120°','109,5°'],
    ['¿Qué modelo permite predecir la geometría molecular a partir de regiones electrónicas?','RPECV','Modelo de Dalton','Ley de Boyle','Ley de Charles'],
    ['¿Qué sucede cuando los dipolos de enlace se cancelan completamente?','La molécula es no polar','La molécula es necesariamente iónica','Aumenta el número atómico','Se rompen los enlaces'],
    ['¿Puede una molécula no polar contener enlaces polares?','Sí, cuando sus dipolos se cancelan','No, nunca','Solo si es un metal','Solo si contiene un átomo'],
    ['¿Qué geometría presenta NH₃?','Piramidal trigonal','Lineal','Trigonal plana','Angular']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    B.register(`molecular-concept-${i+1}`,{
      topic,level:'10',
      kind:'conceptual',difficulty:'basic',
      generate:()=>B.item(q,r,`Respuesta: ${r}.`,wrong)
    });
  });
})();
