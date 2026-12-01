'use strict';

(()=>{
  const B=window.STEMChemistryBank;

  const topic='Enlaces químicos';

  const concepts=[
    ['¿Qué caracteriza al enlace covalente?','Compartición de electrones','Transferencia de protones','Pérdida de neutrones','Fisión nuclear'],
    ['¿Qué interacción mantiene unido un compuesto iónico?','Atracción electrostática entre iones','Repulsión entre cationes','Atracción gravitatoria','Intercambio de neutrones'],
    ['¿Qué caracteriza al enlace metálico?','Electrones deslocalizados','Neutrones compartidos','Moléculas aisladas','Ausencia de electrones'],
    ['¿Cuántos pares de electrones se comparten en un enlace sencillo?','1','2','3','4'],
    ['¿Cuántos pares se comparten en un enlace doble?','2','1','3','4'],
    ['¿Cuántos pares se comparten en un enlace triple?','3','1','2','4'],
    ['¿Cuántos electrones completa generalmente la regla del octeto?','8','2','6','10'],
    ['¿Cuántos electrones completa el hidrógeno según la regla del dueto?','2','4','6','8'],
    ['¿Qué representan los puntos en una estructura de Lewis?','Electrones de valencia','Neutrones','Protones','Nucleones'],
    ['¿Qué tipo de enlace predomina entre átomos metálicos?','Metálico','Iónico','Covalente molecular','Puente de hidrógeno'],
    ['¿Qué tipo de enlace une los átomos de H₂?','Covalente no polar','Iónico','Metálico','Covalente polar'],
    ['¿Qué caracteriza un enlace covalente polar?','Distribución desigual de electrones','Ausencia de electrones','Transferencia de neutrones','Distribución necesariamente simétrica'],
    ['¿Qué origina principalmente la polaridad de un enlace?','Diferencia de electronegatividad','Número de neutrones','Temperatura exclusivamente','Número másico'],
    ['¿Cuántos enlaces sigma contiene un enlace doble?','1','0','2','3'],
    ['¿Cuántos enlaces pi contiene un enlace doble?','1','0','2','3'],
    ['¿Cuántos enlaces pi contiene un enlace triple?','2','0','1','3'],
    ['¿Qué tipo de enlace existe entre los átomos de N₂?','Triple covalente','Doble covalente','Sencillo iónico','Metálico'],
    ['¿Por qué un compuesto iónico fundido puede conducir electricidad?','Sus iones pueden desplazarse','Sus neutrones se desplazan','No contiene cargas','Sus protones salen del núcleo'],
    ['¿Qué partículas participan principalmente en los enlaces químicos?','Electrones de valencia','Neutrones','Protones nucleares','Nucleones'],
    ['¿Qué tipo de enlace predomina en el cloruro de sodio?','Iónico','Metálico','Covalente no polar','Puente de hidrógeno']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    B.register(`bond-concept-${i+1}`,{
      topic,level:'10',
      kind:'conceptual',difficulty:'basic',
      generate:()=>B.item(q,r,`Respuesta: ${r}.`,wrong)
    });
  });

  const substances=[
    ['NaCl','Iónico'],
    ['KBr','Iónico'],
    ['MgO','Iónico'],
    ['CaF₂','Iónico'],
    ['LiCl','Iónico'],
    ['Na₂O','Iónico'],
    ['MgCl₂','Iónico'],
    ['CaO','Iónico'],
    ['K₂S','Iónico'],
    ['NaF','Iónico'],
    ['H₂','Covalente no polar'],
    ['N₂','Covalente no polar'],
    ['O₂','Covalente no polar'],
    ['F₂','Covalente no polar'],
    ['Cl₂','Covalente no polar'],
    ['Br₂','Covalente no polar'],
    ['I₂','Covalente no polar'],
    ['HCl','Covalente polar'],
    ['HF','Covalente polar'],
    ['HBr','Covalente polar'],
    ['HI','Covalente polar'],
    ['OH (enlace O–H)','Covalente polar'],
    ['NH (enlace N–H)','Covalente polar'],
    ['Fe sólido','Metálico'],
    ['Cu sólido','Metálico'],
    ['Al sólido','Metálico'],
    ['Ag sólido','Metálico'],
    ['Au sólido','Metálico'],
    ['Zn sólido','Metálico'],
    ['Mg sólido','Metálico']
  ];

  const types=[
    'Iónico','Covalente polar',
    'Covalente no polar','Metálico'
  ];

  substances.forEach(([formula,r],i)=>{
    B.register(`bond-identify-${i+1}`,{
      topic,level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate:()=>B.item(
        `Identifique el tipo de enlace predominante en ${formula}.`,
        r,
        `El enlace se clasifica como ${r.toLowerCase()}.`,
        types.filter(x=>x!==r)
      )
    });
  });
})();
