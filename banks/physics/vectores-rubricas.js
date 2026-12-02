'use strict';

(() => {

  function create(points){
    const p=Number(points);

    if(!Number.isInteger(p)||p<1||p>10){
      throw new Error('Puntaje inválido.');
    }

    const criteria=[
      'Calcula las componentes rectangulares.',
      'Determina las componentes de la resultante.',
      'Aplica las relaciones vectoriales correspondientes.',
      'Obtiene la respuesta solicitada con unidades.'
    ];

    if(p===1){
      return [{
        p:1,
        label:'Resuelve correctamente el sistema vectorial.'
      }];
    }

    const count=Math.min(p,criteria.length);

    return Array.from({length:count},(_,i)=>({
      p:Math.floor(p/count)+(i<p%count?1:0),
      label:criteria[i]
    }));
  }

  function parameters(z){
    return z.vectorParameters ||
      (z.figures||[])
        .find(f=>f.vectorParameters)
        ?.vectorParameters;
  }

  function eligible(z){
    return Boolean(
      z.topic==='Vectores' &&
      parameters(z) &&
      ['dev','exercise','problem','restricted']
        .includes(z.k)
    );
  }

  function html(z){
    if(!eligible(z)) return '';

    const data=parameters(z);

    const rows=data.vectors.map((v,i)=>
      `<tr>
        <td>F<sub>${i+1}</sub></td>
        <td>&nbsp;</td>
        <td>&nbsp;</td>
      </tr>`
    ).join('');

    return `
      <table class="vector-components">
        <thead>
          <tr>
            <th>Fuerza</th>
            <th>F<sub>x</sub> (N)</th>
            <th>F<sub>y</sub> (N)</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr>
            <th>Total</th>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
          </tr>
        </tbody>
      </table>
    `;
  }

  function latex(z){
    if(!eligible(z)) return '';

    const data=parameters(z);

    return [
      '\\begin{center}',
      '\\renewcommand{\\arraystretch}{1.5}',
      '\\begin{tabular}{|c|p{3cm}|p{3cm}|}',
      '\\hline',
      'Fuerza & $F_x$ (N) & $F_y$ (N) \\\\ \\hline',
      ...data.vectors.map((v,i)=>
        `$F_{${i+1}}$ & & \\\\ \\hline`
      ),
      'Total & & \\\\ \\hline',
      '\\end{tabular}',
      '\\end{center}'
    ].join('\n');
  }

  window.STEMVectorRubrics=Object.freeze({
    create,parameters,eligible,html,latex
  });

})();
