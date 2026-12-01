'use strict';

(()=>{
  const B=window.STEMChemistryBank;
  const U=window.STEMChemistryUtils;
  const f=n=>U.fmt(n);
  const NA=6.022e23;

  function editable(parameters,defaults,generate){
    const data=parameters||defaults;
    const values={};

    for(const key of Object.keys(defaults)){
      values[key]=U.positive(data[key]);

      if(values[key]<0.001 || values[key]>1000000){
        throw new Error('Parámetro fuera del rango admitido.');
      }
    }

    return {
      ...generate(values),
      chemistryData:values
    };
  }

  function register(id,topic,kind,difficulty,generate){
    B.register('quantitative-'+id,{
      topic,level:'11',kind,difficulty,generate
    });
  }

  function number(q,r,s,unit='',max=Infinity){
    const format=n=>{
      const value=Math.abs(n)>=1e6 || (n!==0 && Math.abs(n)<0.001)
        ?U.scientific(n,8):f(n);
      return value+(unit?' '+unit:'');
    };

    const answer=format(r);
    const wrong=new Set();

    for(const k of [0.5,2,0.8,1.2,0.25,0.1,0.9]){
      const x=r*k;
      if(x>0 && x<=max && format(x)!==answer){
        wrong.add(format(x));
      }
      if(wrong.size===3)break;
    }

    if(wrong.size!==3){
      throw new Error('Distractores insuficientes.');
    }

    return B.item(q,answer,s,[...wrong]);
  }

  function concepts(topic,prefix,rows){
    rows.forEach(([q,r,...wrong],i)=>{
      register(
        prefix+'-concept-'+(i+1),
        topic,'conceptual','basic',
        ()=>B.item(q,r,'Respuesta: '+r+'.',wrong)
      );
    });
  }

  const compounds=[
    ['H₂O',18,3],
    ['CO₂',44,3],
    ['CH₄',16,5],
    ['NH₃',17,4],
    ['O₂',32,2],
    ['N₂',28,2],
    ['H₂',2,2],
    ['SO₂',64,3],
    ['SO₃',80,4],
    ['H₂SO₄',98,7],
    ['HNO₃',63,5],
    ['H₃PO₄',98,8],
    ['C₂H₆',30,8],
    ['C₃H₈',44,11],
    ['C₄H₁₀',58,14],
    ['C₂H₄',28,6],
    ['C₂H₂',26,4],
    ['C₂H₆O',46,9],
    ['C₆H₁₂O₆',180,24],
    ['H₂O₂',34,4]
  ];

  const salts=[
    ['NaCl',58.5],
    ['CaCO₃',100],
    ['NaOH',40],
    ['KOH',56],
    ['MgO',40],
    ['CaO',56],
    ['Na₂CO₃',106],
    ['Ca(OH)₂',74],
    ['KCl',74.5],
    ['MgCl₂',95],
    ['NaHCO₃',84],
    ['CaCl₂',111]
  ];

  const masses=[...compounds,...salts];

  const molTopic='Mol y masa molar';

  const massModels=[
    ['mass-from-moles','basic',(c,n)=>{
      const [formula,M]=c;
      const m=n*M;
      return number(
        `Calcule la masa de ${f(n)} mol de ${formula}. Masa molar: ${f(M)} g/mol.`,
        m,
        `m = nM = ${f(n)} × ${f(M)} = ${f(m)} g`,
        'g'
      );
    }],
    ['moles-from-mass','basic',(c,n)=>{
      const [formula,M]=c;
      const m=n*M;
      return number(
        `Determine los moles presentes en ${f(m)} g de ${formula}. Masa molar: ${f(M)} g/mol.`,
        n,
        `n = m/M = ${f(m)}/${f(M)} = ${f(n)} mol`,
        'mol'
      );
    }],
    ['molar-mass','intermediate',(c,n)=>{
      const [formula,M]=c;
      return number(
        `Una muestra de ${formula} contiene ${f(n)} mol y tiene una masa de ${f(n*M)} g. Determine su masa molar.`,
        M,
        `M = m/n = ${f(n*M)}/${f(n)} = ${f(M)} g/mol`,
        'g/mol'
      );
    }]
  ];

  for(const [id,difficulty,generate] of massModels){
    for(const c of masses){
      register(
        id+'-'+c[0],
        molTopic,'calculation',difficulty,
        parameters=>editable(
          parameters,
          {n:B.rand(1,20)/2},
          d=>generate(c,d.n)
        )
      );
    }
  }

  const particleTopic='Mol y número de Avogadro';

  const particleModels=[
    ['molecules-from-moles',(c,n)=>{
      const [formula]=c;
      const r=n*NA;
      return number(
        `¿Cuántas moléculas hay en ${f(n)} mol de ${formula}? Utilice Nₐ = 6,022 × 10²³ mol⁻¹.`,
        r,
        `N = nNₐ = ${f(n)} × 6,022 × 10²³ = ${U.scientific(r,8)} moléculas`,
        'moléculas'
      );
    }],
    ['molecules-from-mass',(c,n)=>{
      const [formula,M]=c;
      const r=n*NA;
      return number(
        `Determine cuántas moléculas hay en ${f(n*M)} g de ${formula}. M = ${f(M)} g/mol; Nₐ = 6,022 × 10²³ mol⁻¹.`,
        r,
        `n = ${f(n*M)}/${f(M)} = ${f(n)} mol; N = ${U.scientific(r,8)} moléculas`,
        'moléculas'
      );
    }],
    ['atoms-from-mass',(c,n)=>{
      const [formula,M,a]=c;
      const r=n*NA*a;
      return number(
        `Determine el número total de átomos presentes en ${f(n*M)} g de ${formula}. M = ${f(M)} g/mol; Nₐ = 6,022 × 10²³ mol⁻¹.`,
        r,
        `n = ${f(n*M)}/${f(M)} = ${f(n)} mol; N = ${f(n)} × 6,022 × 10²³ × ${a} = ${U.scientific(r,8)} átomos`,
        'átomos'
      );
    }],
    ['moles-from-molecules',(c,n)=>{
      const [formula]=c;
      return number(
        `¿Cuántos moles corresponden a ${U.scientific(n*NA,8)} moléculas de ${formula}? Nₐ = 6,022 × 10²³ mol⁻¹.`,
        n,
        `n = N/Nₐ = ${f(n)} mol`,
        'mol'
      );
    }]
  ];

  for(const [id,generate] of particleModels){
    for(const c of compounds){
      register(
        id+'-'+c[0],
        particleTopic,'problem','intermediate',
        parameters=>editable(
          parameters,
          {n:B.rand(1,20)/2},
          d=>generate(c,d.n)
        )
      );
    }
  }

  concepts(molTopic,'mol',[
    ['¿Qué magnitud mide el mol?','Cantidad de sustancia','Masa','Volumen','Temperatura'],
    ['¿Cuál es la unidad habitual de masa molar?','g/mol','mol/g','g/L','mol/L'],
    ['¿Qué relación permite calcular la masa?','m = nM','m = n/M','m = M/n','m = n + M'],
    ['Si se duplica la cantidad de sustancia, ¿qué ocurre con su masa para una sustancia pura?','Se duplica','Se reduce a la mitad','No cambia','Se cuadruplica']
  ]);

  concepts(particleTopic,'avogadro',[
    ['¿Qué indica la constante de Avogadro?','Número de entidades por mol','Masa de un átomo','Volumen de cualquier sólido','Cantidad de neutrones'],
    ['¿Cuántos átomos contiene una molécula de H₂O?','3','2','1','4'],
    ['¿Cuántos átomos contiene una molécula de CO₂?','3','2','4','5'],
    ['Dos muestras contienen un mol de moléculas cada una. ¿Qué tienen necesariamente en común?','Cantidad de moléculas','Masa','Volumen','Densidad']
  ]);

  // Reacciones y balanceo.
  // Cada especie: formula, coeficiente, masa molar.

  const reactions=[
    {
      left:[['H₂',2,2],['O₂',1,32]],
      right:[['H₂O',2,18]],
      type:'Síntesis'
    },
    {
      left:[['N₂',1,28],['H₂',3,2]],
      right:[['NH₃',2,17]],
      type:'Síntesis'
    },
    {
      left:[['Na',2,23],['Cl₂',1,71]],
      right:[['NaCl',2,58.5]],
      type:'Síntesis'
    },
    {
      left:[['Mg',2,24],['O₂',1,32]],
      right:[['MgO',2,40]],
      type:'Síntesis'
    },
    {
      left:[['CO',2,28],['O₂',1,32]],
      right:[['CO₂',2,44]],
      type:'Síntesis'
    },
    {
      left:[['CaCO₃',1,100]],
      right:[['CaO',1,56],['CO₂',1,44]],
      type:'Descomposición'
    },
    {
      left:[['H₂O₂',2,34]],
      right:[['H₂O',2,18],['O₂',1,32]],
      type:'Descomposición'
    },
    {
      left:[['Zn',1,65],['HCl',2,36.5]],
      right:[['ZnCl₂',1,136],['H₂',1,2]],
      type:'Desplazamiento simple'
    },
    {
      left:[['Mg',1,24],['HCl',2,36.5]],
      right:[['MgCl₂',1,95],['H₂',1,2]],
      type:'Desplazamiento simple'
    },
    {
      left:[['AgNO₃',1,170],['NaCl',1,58.5]],
      right:[['AgCl',1,143.5],['NaNO₃',1,85]],
      type:'Doble desplazamiento'
    },
    {
      left:[['Ca(OH)₂',1,74],['H₂SO₄',1,98]],
      right:[['CaSO₄',1,136],['H₂O',2,18]],
      type:'Doble desplazamiento'
    },
    {
      left:[['CH₄',1,16],['O₂',2,32]],
      right:[['CO₂',1,44],['H₂O',2,18]],
      type:'Combustión'
    },
    {
      left:[['C₃H₈',1,44],['O₂',5,32]],
      right:[['CO₂',3,44],['H₂O',4,18]],
      type:'Combustión'
    },
    {
      left:[['C₂H₆',2,30],['O₂',7,32]],
      right:[['CO₂',4,44],['H₂O',6,18]],
      type:'Combustión'
    }
  ];

  const equation=(r,balanced=true)=>{
    const side=a=>a.map(([formula,k])=>
      (balanced && k!==1?k:'')+formula
    ).join(' + ');

    return side(r.left)+' → '+side(r.right);
  };

  const types=[
    'Síntesis','Descomposición',
    'Desplazamiento simple',
    'Doble desplazamiento','Combustión'
  ];

  reactions.forEach((r,i)=>{

    register(
      'reaction-type-'+i,
      'Tipos de reacciones químicas',
      'interpretation','basic',
      ()=>B.item(
        `Clasifique la reacción: ${equation(r)}. Utilice la categoría más específica de las alternativas.`,
        r.type,
        `Clasificación: ${r.type}.`,
        B.shuffle(types.filter(t=>t!==r.type)).slice(0,3)
      )
    );

    const all=[...r.left,...r.right];
    const coefficients=all.map(x=>x[1]);

    register(
      'balance-'+i,
      'Balanceo de ecuaciones',
      'calculation','intermediate',
      ()=>{
        const answer=coefficients.join('; ');

        const wrong=[0,1,2].map(j=>
          coefficients.map((v,k)=>
            k===j%coefficients.length?v+j+1:v
          ).join('; ')
        );

        return B.item(
          `Balancee con los menores coeficientes enteros positivos: ${equation(r,false)}. Indique todos los coeficientes de izquierda a derecha, incluyendo los unos.`,
          answer,
          equation(r),
          wrong
        );
      }
    );

    for(let j=0;j<all.length;j++){

      const [formula,k]=all[j];

      register(
        `balance-coefficient-${i}-${j}`,
        'Balanceo de ecuaciones',
        'calculation','basic',
        ()=>B.item(
          `Balancee ${equation(r,false)}. ¿Cuál es el coeficiente de ${formula} en la ecuación con los menores coeficientes enteros positivos?`,
          String(k),
          equation(r),
          U.numericOptions(k,1)
        )
      );

    }

    for(let a=0;a<r.left.length;a++){
      for(let b=0;b<r.right.length;b++){

        const [A,ka,MA]=r.left[a];
        const [P,kp,MP]=r.right[b];

        const variants=[
          ['mol-mol',(n)=>{
            const input=n*ka;
            const output=n*kp;

            return number(
              `Según ${equation(r)}, ¿cuántos moles de ${P} se obtienen a partir de ${f(input)} mol de ${A}, suponiendo conversión completa y los demás reactivos en exceso?`,
              output,
              `n = ${f(input)} × ${kp}/${ka} = ${f(output)} mol`,
              'mol'
            );
          }],
          ['mass-mass',(n)=>{
            const input=n*ka*MA;
            const output=n*kp*MP;

            return number(
              `Según ${equation(r)}, determine la masa de ${P} obtenida a partir de ${f(input)} g de ${A}, suponiendo conversión completa y los demás reactivos en exceso. M(${A})=${f(MA)} g/mol; M(${P})=${f(MP)} g/mol.`,
              output,
              `n(${A})=${f(input)}/${f(MA)}=${f(n*ka)} mol; n(${P})=${f(n*ka)}×${kp}/${ka}=${f(n*kp)} mol; m=${f(n*kp)}×${f(MP)}=${f(output)} g`,
              'g'
            );
          }],
          ['mol-mass',(n)=>{
            const input=n*ka;
            const output=n*kp*MP;

            return number(
              `Según ${equation(r)}, determine la masa de ${P} obtenida a partir de ${f(input)} mol de ${A}, suponiendo conversión completa y los demás reactivos en exceso. M(${P})=${f(MP)} g/mol.`,
              output,
              `n(${P})=${f(input)}×${kp}/${ka}=${f(n*kp)} mol; m=${f(n*kp)}×${f(MP)}=${f(output)} g`,
              'g'
            );
          }]
        ];

        for(const [id,generate] of variants){
          register(
            `stoich-${i}-${a}-${b}-${id}`,
            'Estequiometría',
            'problem','intermediate',
            parameters=>editable(
              parameters,
              {n:B.rand(1,10)/2},
              d=>generate(d.n)
            )
          );
        }

      }
    }

  });

  concepts('Tipos de reacciones químicas','reaction',[
    ['¿Qué caracteriza una reacción de síntesis?','Varios reactivos forman un producto','Un reactivo forma varios productos','No se forman sustancias nuevas','Solo cambia el estado físico'],
    ['¿Qué caracteriza una descomposición?','Un reactivo forma varios productos','Varios reactivos forman un único producto','No ocurre transformación química','Siempre se produce agua'],
    ['¿Cuáles son los productos de la combustión completa de un hidrocarburo?','CO₂ y H₂O','CO₂ y NaCl','H₂ y O₂','NH₃ y H₂O']
  ]);

  concepts('Balanceo de ecuaciones','balance',[
    ['¿Qué ley se aplica al balancear una ecuación?','Conservación de la masa','Ley de Boyle','Ley de Charles','Ley de Ohm'],
    ['¿Qué se modifica al balancear una ecuación química?','Coeficientes estequiométricos','Subíndices de las fórmulas','Símbolos químicos','Números atómicos'],
    ['En 3H₂O, ¿cuántos átomos de hidrógeno se representan?','6','3','2','9'],
    ['¿Qué debe conservarse para cada elemento al balancear?','Cantidad de átomos','Cantidad de moléculas','Cantidad de compuestos','Cantidad de enlaces']
  ]);

  concepts('Estequiometría','stoich',[
    ['¿Qué representan los coeficientes de una ecuación balanceada?','Relaciones molares','Masas molares','Números atómicos','Densidades'],
    ['¿Qué reactivo determina la cantidad máxima de producto?','Reactivo limitante','Reactivo en exceso','Catalizador','Disolvente'],
    ['¿Qué caracteriza al reactivo en exceso?','No se consume completamente','Siempre se consume primero','No participa en la reacción','Determina por sí solo el rendimiento teórico'],
    ['¿Qué representa el rendimiento teórico?','Cantidad máxima calculada de producto','Masa del disolvente','Masa del catalizador','Cantidad de reactivo sobrante']
  ]);

  // Concentraciones y disoluciones.

  const concentrationModels=[
    ['mass-percent','Porcentaje masa/masa',
      (p,total)=>{
        const solute=p*total/100;

        return number(
          `Una disolución contiene ${f(solute)} g de soluto y ${f(total-solute)} g de disolvente. Determine el porcentaje masa/masa.`,
          p,
          `% m/m = ${f(solute)}/${f(total)} × 100 = ${f(p)} %`,
          '%',100
        );
      }],
    ['mass-percent-solute','Porcentaje masa/masa',
      (p,total)=>{
        const r=p*total/100;

        return number(
          `Determine la masa de soluto en ${f(total)} g de disolución al ${p} % m/m.`,
          r,
          `m = ${p}×${f(total)}/100 = ${f(r)} g`,
          'g'
        );
      }],
    ['mass-volume-percent','Porcentaje masa/volumen',
      (p,total)=>{
        const solute=p*total/100;

        return number(
          `Se disuelven ${f(solute)} g de soluto hasta obtener ${f(total)} mL de disolución. Calcule el porcentaje masa/volumen.`,
          p,
          `% m/v = ${f(solute)}/${f(total)} × 100 = ${p} %`,
          '%'
        );
      }],
    ['mass-volume-solute','Porcentaje masa/volumen',
      (p,total)=>{
        const r=p*total/100;

        return number(
          `¿Cuántos gramos de soluto se requieren para preparar ${f(total)} mL de disolución al ${p} % m/v?`,
          r,
          `m = ${p}×${f(total)}/100 = ${f(r)} g`,
          'g'
        );
      }],
    ['volume-percent','Porcentaje volumen/volumen',
      (p,total)=>{
        const solute=p*total/100;

        return number(
          `Una disolución contiene ${f(solute)} mL de soluto en un volumen final de ${f(total)} mL. Determine el porcentaje volumen/volumen.`,
          p,
          `% v/v = ${f(solute)}/${f(total)} × 100 = ${p} %`,
          '%',100
        );
      }],
    ['volume-solute','Porcentaje volumen/volumen',
      (p,total)=>{
        const r=p*total/100;

        return number(
          `Determine el volumen de soluto necesario para preparar ${f(total)} mL de disolución al ${p} % v/v.`,
          r,
          `V = ${p}×${f(total)}/100 = ${f(r)} mL`,
          'mL'
        );
      }]
  ];

  for(const [id,topic,generate] of concentrationModels){
    register(
      id,topic,'problem','basic',
      parameters=>editable(
        parameters,
        {
          p:B.rand(2,25),
          total:B.rand(2,20)*100
        },
        d=>{
          if(d.p>=100){
            throw new Error('Porcentaje fuera del rango admitido.');
          }
          return generate(d.p,d.total);
        }
      )
    );
  }

  const solutionCompounds=[
    ['NaCl',58.5],
    ['KCl',74.5],
    ['NaOH',40],
    ['KOH',56],
    ['C₆H₁₂O₆',180],
    ['CaCl₂',111]
  ];

  for(const [formula,M] of solutionCompounds){

    register(
      'molarity-'+formula,
      'Molaridad','problem','intermediate',
      parameters=>editable(
        parameters,
        {C:B.rand(1,20)/10,V:B.rand(1,10)/2},
        d=>{
        const {C,V}=d;
        const m=C*V*M;

        return number(
          `Se disuelven ${f(m)} g de ${formula} hasta obtener ${f(V*1000)} mL de disolución. Calcule la molaridad. Masa molar: ${f(M)} g/mol.`,
          C,
          `n=${f(m)}/${f(M)}=${f(C*V)} mol; V=${f(V)} L; C=n/V=${f(C)} mol/L`,
          'mol/L'
        );
        }
      )
    );

    register(
      'molarity-mass-'+formula,
      'Molaridad','problem','intermediate',
      parameters=>editable(
        parameters,
        {C:B.rand(1,20)/10,V:B.rand(1,10)/2},
        d=>{
        const {C,V}=d;
        const m=C*V*M;

        return number(
          `Determine la masa de ${formula} necesaria para preparar ${f(V*1000)} mL de disolución de concentración ${f(C)} mol/L. Masa molar: ${f(M)} g/mol.`,
          m,
          `n=CV=${f(C)}×${f(V)}=${f(C*V)} mol; m=nM=${f(m)} g`,
          'g'
        );
        }
      )
    );

  }

  register(
    'dilution-final-volume',
    'Diluciones','problem','intermediate',
    parameters=>editable(
      parameters,
      {
        C2:B.rand(1,5)/10,
        k:B.rand(2,8),
        V1:B.rand(1,5)*50
      },
      d=>{
      const {C2,k,V1}=d;

      if(k<=1){
        throw new Error('El factor de dilución debe ser mayor que 1.');
      }

      const C1=C2*k;
      const V2=V1*k;

      return number(
        `Se diluyen ${V1} mL de una disolución de concentración ${f(C1)} mol/L hasta alcanzar ${f(C2)} mol/L. Determine el volumen final.`,
        V2,
        `V₂=C₁V₁/C₂=${f(C1)}×${V1}/${f(C2)}=${V2} mL`,
        'mL'
      );
      }
    )
  );

  register(
    'dilution-final-concentration',
    'Diluciones','problem','intermediate',
    parameters=>editable(
      parameters,
      {
        C2:B.rand(1,5)/10,
        k:B.rand(2,8),
        V1:B.rand(1,5)*50
      },
      d=>{
      const {C2,k,V1}=d;

      if(k<=1){
        throw new Error('El factor de dilución debe ser mayor que 1.');
      }

      const C1=C2*k;
      const V2=V1*k;

      return number(
        `Se toman ${V1} mL de una disolución de concentración ${f(C1)} mol/L y se diluyen hasta ${V2} mL. Determine la concentración final.`,
        C2,
        `C₂=C₁V₁/V₂=${f(C1)}×${V1}/${V2}=${f(C2)} mol/L`,
        'mol/L'
      );
      }
    )
  );

  concepts('Porcentaje masa/masa','mm',[
    ['¿Qué representa un 10 % m/m?','10 g de soluto por 100 g de disolución','10 g de soluto por 100 g de disolvente','10 mol por litro','10 mL por 100 mL'],
    ['¿Cómo se obtiene la masa de una disolución?','Masa de soluto más masa de disolvente','Masa de soluto menos masa de disolvente','Volumen por temperatura','Moles entre volumen']
  ]);

  concepts('Porcentaje masa/volumen','mv',[
    ['¿Qué representa un 5 % m/v?','5 g de soluto por 100 mL de disolución','5 g por 100 g de disolución','5 mol por litro','5 mL por 100 mL'],
    ['¿Qué magnitud aparece en el denominador del porcentaje m/v?','Volumen de disolución','Masa de soluto','Masa de disolvente','Cantidad de protones']
  ]);

  concepts('Porcentaje volumen/volumen','vv',[
    ['¿Qué representa un 20 % v/v?','20 mL de soluto por 100 mL de disolución','20 g por 100 mL','20 g por 100 g','20 mol por litro'],
    ['¿Qué volumen se utiliza en el denominador del porcentaje v/v?','Volumen final de disolución','Volumen de soluto','Volumen inicial de disolvente','Volumen de gas liberado']
  ]);

  concepts('Molaridad','molarity',[
    ['¿Cuál es la unidad habitual de molaridad?','mol/L','g/mol','g/L','mol/kg'],
    ['¿Qué magnitud aparece en el numerador de la molaridad?','Moles de soluto','Masa del disolvente','Volumen del soluto','Masa de disolución']
  ]);

  concepts('Diluciones','dilution',[
    ['¿Qué ocurre con la concentración al añadir disolvente sin perder soluto?','Disminuye','Aumenta','Permanece constante','Se duplica siempre'],
    ['¿Qué cantidad se conserva durante una dilución ideal?','Moles de soluto','Volumen total','Concentración','Masa de disolvente']
  ]);

  window.STEMChemistryReactions=Object.freeze({
    all:()=>structuredClone(reactions),
    equation
  });

})();
