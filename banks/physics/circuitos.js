'use strict';

(() => {

  const U=window.STEMUndecimo;
  const {rand,exact,f,numeric}=U;

  const series=values=>
    values.reduce((a,b)=>a+U.positive(b),0);

  const parallel=values=>
    1/values.reduce((a,b)=>a+1/U.positive(b),0);

  // Cada grupo representa resistencias en paralelo.
  // Los grupos se conectan entre sí en serie.

  function solve(d,layout){

    U.positive(d.V);

    const R=d.R.map(x=>U.positive(x));

    if(R.length!==layout.flat().length){
      throw new Error('Cantidad incorrecta de resistencias');
    }

    const groups=layout.map(group=>
      parallel(group.map(i=>R[i]))
    );

    const Req=series(groups);
    const It=d.V/Req;

    const voltages=[];
    const currents=[];
    const powers=[];

    layout.forEach((group,j)=>{

      const V=It*groups[j];

      group.forEach(i=>{

        voltages[i]=V;
        currents[i]=V/R[i];
        powers[i]=V*currents[i];

      });

    });

    return {
      Req,It,
      voltages,currents,powers,
      Pt:d.V*It,
      groups
    };

  }

  const layouts=[

    ['series-2',[[0],[1]],'serie'],
    ['series-3',[[0],[1],[2]],'serie'],
    ['series-4',[[0],[1],[2],[3]],'serie'],

    ['parallel-2',[[0,1]],'paralelo'],
    ['parallel-3',[[0,1,2]],'paralelo'],
    ['parallel-4',[[0,1,2,3]],'paralelo'],

    ['mixed-3',[[0],[1,2]],'mixto'],
    ['mixed-4',[[0,1],[2,3]],'mixto'],
    ['mixed-5',[[0],[1,2],[3,4]],'mixto'],
    ['mixed-6',[[0,1],[2],[3,4,5]],'mixto']

  ];

  function describe(layout){

    return layout.map(group=>

      group.length===1
        ?'R'+(group[0]+1)
        :'('+group.map(i=>'R'+(i+1))
          .join(' ∥ ')+')'

    ).join(' en serie con ');

  }

  function procedure(d,layout,z){

    const lines=[];

    layout.forEach((group,j)=>{

      if(group.length>1){

        lines.push(
          `Rg${j+1} = 1/(${group.map(
            i=>'1/'+exact(d.R[i])
          ).join(' + ')})`
        );

        lines.push(
          `Rg${j+1} ≈ ${f(z.groups[j])} Ω`
        );

      }else{

        lines.push(
          `Rg${j+1} = R${group[0]+1} = ${exact(d.R[group[0]])} Ω`
        );

      }

    });

    lines.push(
      'Req = '+z.groups.map(x=>f(x)).join(' + '),
      `Req ≈ ${f(z.Req)} Ω`,
      `IT = V/Req ≈ ${f(z.It)} A`
    );

    return lines.join('\n');

  }

  for(const [id,layout,kind] of layouts){

    for(const target of [
      'equivalent','current','voltage','power'
    ]){

      const count=layout.flat().length;

      const topic=kind==='serie'
        ?'Circuitos eléctricos en serie'
        :kind==='paralelo'
          ?'Circuitos eléctricos en paralelo'
          :'Circuitos eléctricos mixtos';

      const defaults=()=>({

        V:rand(6,48),

        R:Array.from(
          {length:count},
          ()=>rand(2,30)
        ),

        index:rand(0,count-1)

      });

      U.register('circuit-'+id+'-'+target,{

        topic,
        defaults,
        kind:'numeric',
        itemTypes:['sel','short','development'],

        generate(parameters){

          const d=parameters===undefined
            ?defaults()
            :{...parameters,R:[...parameters.R]};

          if(!Number.isInteger(d.index) ||
             d.index<0 ||
             d.index>=count){

            throw new Error('Resistencia inválida');

          }

          const z=solve(d,layout);
          const i=d.index;

          const base=
            `Un circuito de resistencias ideales está conectado a una fuente de ${exact(d.V)} V. `+
            d.R.map(
              (r,j)=>`R${j+1} = ${exact(r)} Ω`
            ).join('; ')+'. '+
            `Conexión: ${describe(layout)}. `;

          let value,unit,q,s;

          s=procedure(d,layout,z);

          if(target==='equivalent'){

            value=z.Req;
            unit='Ω';
            q='Determine la resistencia equivalente.';
            s+='\nReq';

          }else if(target==='current'){

            value=z.It;
            unit='A';
            q='Determine la corriente total.';
            s+='\nIT';

          }else if(target==='voltage'){

            value=z.voltages[i];
            unit='V';

            q=`Determine la caída de voltaje en R${i+1}.`;

            const g=layout.findIndex(
              group=>group.includes(i)
            );

            s+=`\nV${i+1} = IT Rg${g+1}`;

          }else{

            value=z.powers[i];
            unit='W';

            q=`Determine la potencia disipada por R${i+1}.`;

            const g=layout.findIndex(
              group=>group.includes(i)
            );

            s+=`\nV${i+1} = IT Rg${g+1}`;
            s+=`\nV${i+1} ≈ ${f(z.voltages[i])} V`;
            s+=`\nP${i+1} = V${i+1}²/R${i+1}`;
            s+=`\nP${i+1} ≈ (${f(z.voltages[i])})²/${exact(d.R[i])}`;

          }

          return {

            ...numeric(
              base+q,
              value,unit,s,
              [
                value*2,
                value/2,
                target==='equivalent'
                  ?series(d.R)
                  :value*3
              ]
            ),

            undecimoValue:value,
            undecimoParameters:d,

            undecimoFigure:{
              type:'resistor-network',
              data:{
                V:d.V,
                R:d.R,
                layout,
                target,
                index:i
              }
            }

          };

        }

      });

    }

  }

  window.STEMCircuitMath=Object.freeze({
    series,parallel,solve
  });

})();
