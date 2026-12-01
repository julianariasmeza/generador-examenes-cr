'use strict';

(()=>{

  const B=window.STEMChemistryBank;
  const C=window.STEMElectronConfig;
  const U=window.STEMChemistryUtils;

  const f=U.fmt;

  function countOptions(n){
    const candidates=[
      n-1,n+1,n-2,n+2,n-3,n+3
    ].filter(x=>x>=0 && x!==n);

    return [...new Set(candidates)]
      .slice(0,3).map(String);
  }

  function graphic(width,height){

    const commands=[];

    return {
      width,height,commands,

      line(x,y,X,Y){
        commands.push(['line',x,y,X,Y]);
      },

      rect(x,y,w,h){
        commands.push(['rect',x,y,w,h]);
      },

      text(x,y,value,size=16){
        commands.push(['text',x,y,String(value),size]);
      }
    };
  }

  function png(g){

    const canvas=document.createElement('canvas');

    canvas.width=g.width*3;
    canvas.height=g.height*3;

    const ctx=canvas.getContext('2d');

    ctx.scale(3,3);
    ctx.fillStyle='white';
    ctx.fillRect(0,0,g.width,g.height);

    ctx.strokeStyle='#111';
    ctx.fillStyle='#111';
    ctx.lineWidth=1.4;

    for(const [type,...a] of g.commands){

      if(type==='line'){
        ctx.beginPath();
        ctx.moveTo(a[0],a[1]);
        ctx.lineTo(a[2],a[3]);
        ctx.stroke();
      }

      if(type==='rect'){
        ctx.strokeRect(...a);
      }

      if(type==='text'){
        ctx.font=`${a[3]}px Arial`;
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.fillText(a[2],a[0],a[1]);
      }
    }

    return canvas.toDataURL('image/png');
  }

  function texText(value){

    const subs='₀₁₂₃₄₅₆₇₈₉';

    return String(value)
      .replace(/[₀-₉]+/g,s=>
        '\\textsubscript{'+
        [...s].map(x=>subs.indexOf(x)).join('')+
        '}'
      )
      .replace(/↑/g,'\\ensuremath{\\uparrow}')
      .replace(/↓/g,'\\ensuremath{\\downarrow}')
      .replace(/→/g,'\\ensuremath{\\rightarrow}')
      .replace(/≡/g,'\\ensuremath{\\equiv}')
      .replace(/×/g,'\\ensuremath{\\times}');
  }

  function tikz(g){

    for(const [type,...a] of g.commands){

      const values=type==='text'
        ?[a[0],a[1],a[3]]
        :a;

      if(!values.every(Number.isFinite)){
        throw new Error('Coordenadas graficas invalidas.');
      }
    }


    const xy=(x,y)=>
      `(${(x/48).toFixed(3)},${(-y/48).toFixed(3)})`;

    const out=[
      '\\begin{center}',
      '\\resizebox{0.85\\linewidth}{!}{%',
      '\\begin{tikzpicture}'
    ];

    for(const [type,...a] of g.commands){

      if(type==='line'){
        out.push(
          `\\draw ${xy(a[0],a[1])} -- ${xy(a[2],a[3])};`
        );
      }

      if(type==='rect'){
        out.push(
          `\\draw ${xy(a[0],a[1])} rectangle ${xy(a[0]+a[2],a[1]+a[3])};`
        );
      }

      if(type==='text'){
        out.push(
          `\\node[font=\\small] at ${xy(a[0],a[1])} {${texText(a[2])}};`
        );
      }
    }

    out.push(
      '\\end{tikzpicture}%',
      '}',
      '\\end{center}'
    );

    return out.join('\n');
  }

  function attach(z,g){

    if(typeof document==='undefined'){
      return z;
    }

    const src=png(g);

    return {
      ...z,
      image:src,
      figures:[{
        src,
        width:85,
        align:'center',
        caption:'',
        chemistryVisual:g,
        automatic:true
      }]
    };
  }

  // DIAGRAMAS ORBITALES

  function orbital(Z){

    const config=C.configuration(Z);
    const g=graphic(320,config.length*48+20);

    config.forEach((o,i)=>{

      const count=o.capacity/2;
      const y=12+i*48;

      g.text(35,y+15,`${o.n}${typeof o.l==="number"?"spdf"[o.l]:o.l}`);

      for(let j=0;j<count;j++){

        const x=65+j*43;

        g.rect(x,y,38,32);

        if(o.electrons>j){
          g.text(x+11,y+16,'↑',23);
        }

        if(o.electrons>count+j){
          g.text(x+27,y+16,'↓',23);
        }
      }
    });

    return g;
  }

  for(const e of C.elements()){

    const config=C.configuration(e.Z);

    const unpaired=config.reduce((sum,o)=>{
      const boxes=o.capacity/2;

      return sum+Math.min(
        o.electrons,
        o.capacity-o.electrons
      );
    },0);

    B.register('visual-orbital-element-'+e.Z,{
      topic:'Configuración electrónica completa',
      level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate:()=>attach(
        B.item(
          'Identifique el elemento neutro representado por el diagrama orbital.',
          e.symbol,
          `El diagrama contiene ${e.Z} electrones. El elemento es ${e.name}.`,
          B.shuffle(
            C.elements().filter(x=>x.Z!==e.Z)
          ).slice(0,3).map(x=>x.symbol)
        ),
        orbital(e.Z)
      )
    });

    B.register('visual-orbital-unpaired-'+e.Z,{
      topic:'Configuración electrónica completa',
      level:'10',
      kind:'interpretation',
      difficulty:'intermediate',

      generate:()=>attach(
        B.item(
          'Determine la cantidad total de electrones desapareados en el diagrama.',
          String(unpaired),
          `Electrones desapareados: ${unpaired}.`,
          countOptions(unpaired)
        ),
        orbital(e.Z)
      )
    });
  }

  // ESTRUCTURAS SEMIDESARROLLADAS

  function organic(groups,bonds,branches=[]){

    const g=graphic(
      Math.max(300,groups.length*76+30),
      branches.length?155:85
    );

    const y=branches.length?78:42;

    groups.forEach((group,i)=>{

      const x=45+i*76;

      g.text(x,y,group,18);

      if(i<bonds.length){

        const order=bonds[i];

        for(let k=0;k<order;k++){

          const dy=(k-(order-1)/2)*5;

          g.line(x+22,y+dy,x+54,y+dy);
        }
      }
    });

    for(const [index,direction,label] of branches){

      const x=45+index*76;

      g.line(
        x,y+direction*12,
        x,y+direction*42
      );

      g.text(x,y+direction*57,label,17);
    }

    return g;
  }

  const structures=[
    [['CH₃','CH₃'],[1],[],'etano',7,0],
    [['CH₃','CH₂','CH₃'],[1,1],[],'propano',10,0],
    [['CH₂','CH₂'],[2],[],'eteno',5,1],
    [['CH','CH'],[3],[],'etino',3,2],
    [['CH₃','CH','CH₂'],[1,2],[],'propeno',8,1],
    [['CH₃','C','CH'],[1,3],[],'propino',6,2],
    [['CH₃','CH','CH₃'],[1,1],[[1,-1,'CH₃']],'2-metilpropano',13,0],
    [['CH₃','C','CH₃'],[1,1],[[1,-1,'CH₃'],[1,1,'CH₃']],'2,2-dimetilpropano',16,0],
    [['CH₃','CH','CH','CH₃'],[1,1,1],[[1,-1,'CH₃'],[2,1,'CH₃']],'2,3-dimetilbutano',19,0],
    [['CH₂','C','CH₂','CH₃'],[2,1,1],[[1,-1,'CH₃']],'2-metilbut-1-eno',14,1]
  ];

  structures.forEach((row,i)=>{

    const [groups,bonds,branches,name,sigma,pi]=row;

    for(const [target,label,value] of [
      ['sigma','enlaces sigma totales, incluyendo C–H',sigma],
      ['pi','enlaces pi',pi]
    ]){

      B.register(`visual-organic-${target}-${i}`,{
        topic:'Enlaces sigma y pi',
        level:'11',
        kind:'interpretation',
        difficulty:'intermediate',

        generate:()=>attach(
          B.item(
            `Determine la cantidad de ${label} de la estructura.`,
            String(value),
            `La estructura contiene ${sigma} enlaces sigma y ${pi} enlaces pi.`,
            countOptions(value)
          ),
          organic(groups,bonds,branches)
        )
      });
    }

    const topic=branches.length
      ?pi
        ?'Nomenclatura de alquenos ramificados'
        :'Nomenclatura de alcanos ramificados'
      :pi===2?'Alquinos':pi===1?'Alquenos':'Alcanos';

    B.register('visual-organic-name-'+i,{
      topic,
      level:'11',
      kind:'interpretation',
      difficulty:'intermediate',

      generate:()=>attach(
        B.item(
          'Identifique el nombre de la estructura representada.',
          name,
          `Nombre: ${name}.`,
          B.shuffle(
            structures.filter(x=>x[3]!==name)
          ).slice(0,3).map(x=>x[3])
        ),
        organic(groups,bonds,branches)
      )
    });
  });

  // TABLAS ESTEQUIOMETRICAS

  function table(headers,rows){

    const cell=115;
    const height=40;

    const g=graphic(
      headers.length*cell+12,
      (rows.length+1)*height+12
    );

    [headers,...rows].forEach((row,i)=>{

      row.forEach((value,j)=>{

        const x=6+j*cell;
        const y=6+i*height;

        g.rect(x,y,cell,height);

        g.text(
          x+cell/2,
          y+height/2,
          value,14
        );
      });
    });

    return g;
  }

  const R=window.STEMChemistryReactions;

  R.all().forEach((reaction,i)=>{

    const species=[
      ...reaction.left,
      ...reaction.right
    ];

    for(let j=0;j<species.length;j++){

      for(const target of ['mol','mass']){

        B.register(
          `visual-stoich-${i}-${j}-${target}`,
          {
            topic:'Estequiometría',
            level:'11',
            kind:'problem',
            difficulty:'intermediate',

            generate(){

              const factor=B.rand(1,10)/2;

              const moles=species.map(
                x=>x[1]*factor
              );

              const masses=species.map(
                (x,k)=>x[2]*moles[k]
              );

              const values=target==='mol'
                ?moles:masses;

              const answer=values[j];

              const headers=[
                'Magnitud',
                ...species.map(x=>x[0])
              ];

              const rows=[
                ['M (g/mol)',...species.map(x=>f(x[2]))],
                ['n (mol)',...moles.map(
                  (v,k)=>target==='mol'&&k===j?'?':f(v)
                )],
                ['m (g)',...masses.map(
                  (v,k)=>target==='mass'&&k===j?'?':f(v)
                )]
              ];

              const unit=target==='mol'?'mol':'g';

              const r=f(answer)+' '+unit;

              return attach(
                B.item(
                  `Complete la incógnita de la tabla para la reacción ${R.equation(reaction)}.`,
                  r,
                  `Para ${species[j][0]}: n=${f(moles[j])} mol; M=${f(species[j][2])} g/mol; m=${f(masses[j])} g.`,
                  [0.5,1.5,2].map(
                    k=>f(answer*k)+' '+unit
                  )
                ),
                table(headers,rows)
              );
            }
          }
        );
      }
    }
  });

  window.STEMChemistryVisuals=Object.freeze({
    orbital,
    organic,
    table,
    png,
    tikz
  });

})();
