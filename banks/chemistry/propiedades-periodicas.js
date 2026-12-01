'use strict';

(()=>{
  const B=window.STEMChemistryBank;

  const topic='Propiedades periódicas';

  const concepts=[
    ['¿Cómo varía generalmente el radio atómico de izquierda a derecha en un período?','Disminuye','Aumenta','Permanece constante','Se duplica'],
    ['¿Cómo varía generalmente el radio atómico al descender en un grupo?','Aumenta','Disminuye','Permanece constante','Se hace cero'],
    ['¿Qué propiedad mide la tendencia de un átomo enlazado a atraer electrones?','Electronegatividad','Radio atómico','Número másico','Densidad'],
    ['¿Cuál es el elemento más electronegativo?','Flúor','Oxígeno','Cloro','Nitrógeno'],
    ['¿Qué energía se requiere para retirar un electrón de un átomo gaseoso neutro?','Primera energía de ionización','Energía cinética','Energía nuclear','Energía de fusión'],
    ['¿Cómo varía generalmente la energía de ionización al descender en un grupo?','Disminuye','Aumenta','Permanece constante','Se duplica'],
    ['¿En qué región de la tabla periódica predomina el carácter metálico?','Inferior izquierda','Superior derecha','Extremo superior derecho','Únicamente en el centro'],
    ['¿Cómo se denominan las columnas de la tabla periódica?','Grupos','Períodos','Isótopos','Orbitales'],
    ['¿Cómo se denominan las filas de la tabla periódica?','Períodos','Grupos','Familias isotópicas','Subniveles'],
    ['¿A qué grupo pertenecen los halógenos?','17','1','2','18'],
    ['¿A qué grupo pertenecen los gases nobles?','18','17','1','2'],
    ['¿A qué grupo pertenecen los metales alcalinos?','1','2','16','17'],
    ['¿A qué grupo pertenecen los alcalinotérreos?','2','1','17','18'],
    ['¿Cuántos electrones de valencia posee un átomo neutro de sodio?','1','2','7','8'],
    ['¿Cuántos electrones de valencia posee un átomo neutro de cloro?','7','1','2','8'],
    ['¿Qué elemento pertenece a los gases nobles?','Neón','Cloro','Sodio','Calcio'],
    ['¿Qué elemento es un metaloide?','Silicio','Sodio','Cloro','Argón'],
    ['¿Qué elemento pertenece a los halógenos?','Bromo','Magnesio','Potasio','Helio'],
    ['¿Qué sucede generalmente con el radio de un átomo al formar un catión?','Disminuye','Aumenta','Permanece constante','Se duplica'],
    ['¿Qué sucede generalmente con el radio de un átomo al formar un anión?','Aumenta','Disminuye','Permanece constante','Se hace cero']
  ];

  concepts.forEach(([q,r,...wrong],i)=>{
    B.register(`periodic-concept-${i+1}`,{
      topic,level:'10',
      kind:'conceptual',difficulty:'basic',
      generate:()=>B.item(q,r,`Respuesta: ${r}.`,wrong)
    });
  });

  const groups=[
    ['Li','Na','K','Rb','Cs'],
    ['Be','Mg','Ca','Sr','Ba'],
    ['F','Cl','Br','I'],
    ['O','S','Se','Te'],
    ['C','Si','Ge','Sn']
  ];

  const properties=[
    ['mayor radio atómico',true],
    ['menor radio atómico',false],
    ['mayor electronegatividad',false],
    ['menor electronegatividad',true],
    ['mayor primera energía de ionización',false],
    ['menor primera energía de ionización',true]
  ];

  groups.forEach((group,g)=>{
    properties.forEach(([property,last],p)=>{
      B.register(`periodic-compare-${g}-${p}`,{
        topic,level:'10',
        kind:'interpretation',
        difficulty:'intermediate',

        generate(){
          const options=B.shuffle(group)
            .slice(0,4)
            .sort((a,b)=>group.indexOf(a)-group.indexOf(b));

          let ordered=[...options];

          if(g===4 && (p===2||p===3)){
            const rank=['C','Ge','Sn','Si'];
            ordered.sort(
              (a,b)=>rank.indexOf(a)-rank.indexOf(b)
            );
          }

          // K y Rb tienen igual electronegatividad
          // en los valores escolares usuales de Pauling.

          if(g===0 && (p===2||p===3)){
            const values={
              Li:0.98,Na:0.93,K:0.82,
              Rb:0.82,Cs:0.79
            };

            if(p===3 && !options.includes('Cs')){
              options.splice(
                options.indexOf('Rb'),1,'Cs'
              );
            }

            ordered=[...options].sort(
              (a,b)=>values[b]-values[a]
            );
          }

          const r=last
            ?ordered[ordered.length-1]
            :ordered[0];

          return B.item(
            (p===2||p===3)
            ?`Según la escala de Pauling, ¿cuál de estos elementos presenta ${property}?`
            :`Según la tendencia periódica general, ¿cuál de estos elementos presenta ${property}?`,
            r,
            (p===2||p===3)
            ?`Al comparar las electronegatividades en la escala de Pauling, se obtiene ${r}.`
            :`Al comparar elementos del mismo grupo, la tendencia general permite seleccionar ${r}.`,
            options.filter(x=>x!==r)
          );
        }
      });
    });
  });
})();
