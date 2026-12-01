'use strict';

(()=>{
  const B=window.STEMChemistryBank;
  const topic='Nomenclatura inorgánica';

  const compounds=[
    ['Na₂O','Óxido de sodio','Óxido metálico'],
    ['CaO','Óxido de calcio','Óxido metálico'],
    ['MgO','Óxido de magnesio','Óxido metálico'],
    ['Al₂O₃','Óxido de aluminio','Óxido metálico'],
    ['FeO','Óxido de hierro (II)','Óxido metálico'],
    ['Fe₂O₃','Óxido de hierro (III)','Óxido metálico'],
    ['Cu₂O','Óxido de cobre (I)','Óxido metálico'],
    ['CuO','Óxido de cobre (II)','Óxido metálico'],
    ['CO₂','Dióxido de carbono','Óxido no metálico'],
    ['CO','Monóxido de carbono','Óxido no metálico'],
    ['SO₂','Dióxido de azufre','Óxido no metálico'],
    ['SO₃','Trióxido de azufre','Óxido no metálico'],
    ['N₂O₅','Pentóxido de dinitrógeno','Óxido no metálico'],
    ['NaOH','Hidróxido de sodio','Hidróxido'],
    ['Ca(OH)₂','Hidróxido de calcio','Hidróxido'],
    ['Al(OH)₃','Hidróxido de aluminio','Hidróxido'],
    ['Fe(OH)₂','Hidróxido de hierro (II)','Hidróxido'],
    ['Fe(OH)₃','Hidróxido de hierro (III)','Hidróxido'],
    ['NaH','Hidruro de sodio','Hidruro metálico'],
    ['CaH₂','Hidruro de calcio','Hidruro metálico'],
    ['LiH','Hidruro de litio','Hidruro metálico'],
    ['NaCl','Cloruro de sodio','Sal binaria'],
    ['MgBr₂','Bromuro de magnesio','Sal binaria'],
    ['CaF₂','Fluoruro de calcio','Sal binaria'],
    ['FeCl₂','Cloruro de hierro (II)','Sal binaria'],
    ['FeCl₃','Cloruro de hierro (III)','Sal binaria'],
    ['CuCl','Cloruro de cobre (I)','Sal binaria'],
    ['CuCl₂','Cloruro de cobre (II)','Sal binaria'],
    ['Na₂S','Sulfuro de sodio','Sal binaria'],
    ['Al₂S₃','Sulfuro de aluminio','Sal binaria'],
    ['H₂SO₄','Ácido sulfúrico','Oxácido'],
    ['H₂SO₃','Ácido sulfuroso','Oxácido'],
    ['HNO₃','Ácido nítrico','Oxácido'],
    ['HNO₂','Ácido nitroso','Oxácido'],
    ['H₃PO₄','Ácido fosfórico','Oxácido'],
    ['H₂CO₃','Ácido carbónico','Oxácido'],
    ['HClO','Ácido hipocloroso','Oxácido'],
    ['HClO₂','Ácido cloroso','Oxácido'],
    ['HClO₃','Ácido clórico','Oxácido'],
    ['HClO₄','Ácido perclórico','Oxácido']
  ];

  const families=[...new Set(
    compounds.map(x=>x[2])
  )];

  for(const [mode,kind] of [
    ['name','calculation'],
    ['formula','calculation'],
    ['family','conceptual']
  ]){

    for(let j=0;j<15;j++){

      B.register(`inorganic-${mode}-${j+1}`,{
        topic,level:'10',kind,
        difficulty:mode==='family'
          ?'basic':'intermediate',

        generate(){
          const [formula,name,family]=B.pick(compounds);

          const same=compounds.filter(
            x=>x[2]===family && x[0]!==formula
          );

          const pool=B.shuffle(same).concat(
            B.shuffle(compounds.filter(
              x=>x[2]!==family
            ))
          );

          if(mode==='name'){
            return B.item(
              `Seleccione el nombre de ${formula}.`,
              name,
              `${formula}: ${name}.`,
              pool.slice(0,3).map(x=>x[1])
            );
          }

          if(mode==='formula'){
            return B.item(
              `Seleccione la fórmula correspondiente a ${name.toLowerCase()}.`,
              formula,
              `${name}: ${formula}.`,
              pool.slice(0,3).map(x=>x[0])
            );
          }

          return B.item(
            `¿A qué familia inorgánica pertenece ${formula}?`,
            family,
            `${formula} pertenece a la familia ${family.toLowerCase()}.`,
            B.shuffle(families.filter(
              x=>x!==family
            )).slice(0,3)
          );
        }
      });

    }
  }

  const concepts=[
    ['¿Qué indica el número romano en la nomenclatura Stock?','Estado de oxidación','Número de neutrones','Número másico','Cantidad de moléculas'],
    ['¿Qué grupo caracteriza a los hidróxidos metálicos?','OH⁻','Cl⁻','NO₃⁻','SO₄²⁻'],
    ['¿Qué indica el prefijo di- en nomenclatura estequiométrica?','Dos','Uno','Tres','Cuatro'],
    ['¿Cuál es el estado de oxidación habitual del oxígeno en los óxidos comunes?','−2','+2','−1','0'],
    ['¿Cuál es el estado de oxidación del hidrógeno en los hidruros metálicos salinos?','−1','+1','+2','0']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    B.register(`inorganic-concept-${i+1}`,{
      topic,level:'10',
      kind:'conceptual',difficulty:'basic',
      generate:()=>B.item(q,r,`Respuesta: ${r}.`,wrong)
    });
  });
})();
