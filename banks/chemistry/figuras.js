'use strict';

(()=>{

  const molecules={
    'H₂O':['O',['H','H'],'angular'],
    'CO₂':['C',['O','O'],'linear'],
    'BF₃':['B',['F','F','F'],'trigonal'],
    'NH₃':['N',['H','H','H'],'pyramidal'],
    'CH₄':['C',['H','H','H','H'],'tetrahedral'],
    'CCl₄':['C',['Cl','Cl','Cl','Cl'],'tetrahedral'],
    'BeCl₂':['Be',['Cl','Cl'],'linear'],
    'SO₂':['S',['O','O'],'angular'],
    'PCl₃':['P',['Cl','Cl','Cl'],'pyramidal'],
    'SiCl₄':['Si',['Cl','Cl','Cl','Cl'],'tetrahedral'],
    'H₂S':['S',['H','H'],'angular'],
    'CF₄':['C',['F','F','F','F'],'tetrahedral'],
    'HCN':['C',['H','N'],'linear'],
    'BCl₃':['B',['Cl','Cl','Cl'],'trigonal'],
    'NF₃':['N',['F','F','F'],'pyramidal'],
    'CH₃Cl':['C',['H','H','H','Cl'],'tetrahedral'],
    'CH₂Cl₂':['C',['H','H','Cl','Cl'],'tetrahedral'],
    'CHCl₃':['C',['H','Cl','Cl','Cl'],'tetrahedral'],
    'CS₂':['C',['S','S'],'linear'],
    'OF₂':['O',['F','F'],'angular']
  };

  const positions={
    linear:[[40,90],[220,90]],
    angular:[[65,140],[195,140]],
    trigonal:[[130,25],[45,140],[215,140]],
    pyramidal:[[130,155],[45,115],[215,115]],
    tetrahedral:[[130,25],[45,115],[215,115],[130,155]]
  };

  function molecular(formula){

    const data=molecules[formula];

    if(!data){
      throw new Error('Molécula no disponible.');
    }

    const [center,atoms,geometry]=data;
    const points=positions[geometry];

    const bonds=atoms.map((atom,i)=>({
      x:points[i][0],
      y:points[i][1],
      atom,
      style:
        geometry==='tetrahedral' && i===3
          ?'wedge':
        (geometry==='tetrahedral' ||
         geometry==='pyramidal') && i===1
          ?'dash':
        geometry==='pyramidal' && i===0
          ?'wedge':'line'
    }));

    return {formula,center,geometry,bonds};
  }

  function svg(formula){

    const d=molecular(formula);

    const atom=(x,y,label)=>`
      <circle cx="${x}" cy="${y}" r="16"
        fill="white" stroke="#111" stroke-width="1.5"/>
      <text x="${x}" y="${y+5}"
        text-anchor="middle" font-size="14"
        font-family="Arial,sans-serif"
        fill="#111">${label}</text>`;

    const lines=d.bonds.map(b=>{

      if(b.style==='wedge'){

        const dx=b.x-130;
        const dy=b.y-90;
        const length=Math.hypot(dx,dy);
        const px=-dy/length*7;
        const py=dx/length*7;

        return `<polygon
          points="130,90 ${b.x+px},${b.y+py}
          ${b.x-px},${b.y-py}"
          fill="#111"/>`;
      }

      return `<line x1="130" y1="90"
        x2="${b.x}" y2="${b.y}"
        stroke="#111" stroke-width="2.5"
        ${b.style==='dash'
          ?'stroke-dasharray="4 4"':''}/>`;
    }).join('');

    return `<svg xmlns="http://www.w3.org/2000/svg"
      width="520" height="360"
      viewBox="0 0 260 180">
      ${lines}
      ${atom(130,90,d.center)}
      ${d.bonds.map(b=>atom(b.x,b.y,b.atom)).join('')}
    </svg>`;
  }

  function tikz(formula){

    const d=molecular(formula);

    const coord=(x,y)=>
      `(${((x-130)/35).toFixed(3)},${((90-y)/35).toFixed(3)})`;

    const lines=d.bonds.map(b=>{

      if(b.style==='wedge'){

        const dx=b.x-130;
        const dy=b.y-90;
        const length=Math.hypot(dx,dy);
        const px=-dy/length*7;
        const py=dx/length*7;

        return `\\fill (0,0) --
          ${coord(b.x+px,b.y+py)} --
          ${coord(b.x-px,b.y-py)} -- cycle;`;
      }

      return `\\draw[thick${b.style==='dash'
        ?',dashed':''}] (0,0) -- ${coord(b.x,b.y)};`;
    });

    const nodes=[
      `\\node[atom] at (0,0) {${d.center}};`,
      ...d.bonds.map(b=>
        `\\node[atom] at ${coord(b.x,b.y)} {${b.atom}};`
      )
    ];

    return [
      '\\begin{center}',
      '\\begin{tikzpicture}[atom/.style={circle,draw,fill=white,minimum size=8mm,inner sep=1pt}]',
      ...lines,
      ...nodes,
      '\\end{tikzpicture}',
      '\\end{center}'
    ].join('\n');
  }

  function figure(formula){

    return {
      src:'data:image/svg+xml;charset=utf-8,'+
        encodeURIComponent(svg(formula)),
      caption:'Representación espacial esquemática.',
      width:45,
      align:'center',
      chemistryFigure:formula,
      automatic:true
    };
  }


  function renderPNG(formula){

    const d=molecular(formula);

    const canvas=document.createElement('canvas');

    canvas.width=780;
    canvas.height=540;

    const ctx=canvas.getContext('2d');

    ctx.scale(3,3);
    ctx.fillStyle='#ffffff';
    ctx.fillRect(0,0,260,180);

    ctx.strokeStyle='#111111';
    ctx.fillStyle='#111111';
    ctx.lineWidth=2;

    for(const b of d.bonds){

      ctx.setLineDash([]);

      if(b.style==='wedge'){

        const dx=b.x-130;
        const dy=b.y-90;
        const length=Math.hypot(dx,dy);

        const px=-dy/length*7;
        const py=dx/length*7;

        ctx.beginPath();
        ctx.moveTo(130,90);
        ctx.lineTo(b.x+px,b.y+py);
        ctx.lineTo(b.x-px,b.y-py);
        ctx.closePath();
        ctx.fill();

      }else{

        if(b.style==='dash'){
          ctx.setLineDash([4,4]);
        }

        ctx.beginPath();
        ctx.moveTo(130,90);
        ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }
    }

    ctx.setLineDash([]);

    function atom(x,y,label){

      ctx.beginPath();
      ctx.arc(x,y,16,0,2*Math.PI);

      ctx.fillStyle='#ffffff';
      ctx.fill();

      ctx.strokeStyle='#111111';
      ctx.lineWidth=1.5;
      ctx.stroke();

      ctx.fillStyle='#111111';
      ctx.font='14px Arial';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(label,x,y);
    }

    atom(130,90,d.center);

    for(const b of d.bonds){
      atom(b.x,b.y,b.atom);
    }

    return canvas.toDataURL('image/png');
  }

  function attach(z,formula){

    if(typeof document==='undefined'){
      return z;
    }

    const src=renderPNG(formula);

    return {
      ...z,
      image:src,
      figures:[{
        ...figure(formula),
        src
      }]
    };
  }

  window.STEMChemistryFigures=Object.freeze({
    renderPNG,
    attach,
    molecules:()=>Object.keys(molecules),
    molecular,
    svg,
    tikz,
    figure
  });

})();
