'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');

const {chromium,webkit}=
  require(process.env.PLAYWRIGHT_PATH);

(async()=>{

  for(const [name,engine] of [
    ['Chromium',chromium],
    ['WebKit',webkit]
  ]){

    const browser=await engine.launch({
      headless:true
    });

    try{

      const page=await browser.newPage();
      const errors=[];

      page.on('pageerror',e=>{
        errors.push(e.message);
      });

      await page.goto(process.env.TEST_URL,{
        waitUntil:'load'
      });

      const result=await page.evaluate(()=>{

        const V=window.STEMVectors;
        const E=window.STEMVectorsEditor;
        const R=window.STEMVectorRubrics;

        const $=id=>document.getElementById(id);

        let checks=0;

        function check(condition,message){
          if(!condition) throw new Error(message);
          checks++;
        }

        const figures=[];

        for(let m=0;m<10;m++){

          const original={
            ...V.generate(m),
            k:'dev',
            p:5
          };

          check(R.eligible(original),
            'Tabla no disponible');

          check(
            R.html(original).includes(
              'vector-components'
            ),
            'Tabla HTML ausente'
          );

          check(
            R.latex(original).includes(
              '\\begin{tabular}'
            ),
            'Tabla LaTeX ausente'
          );

          for(let p=1;p<=10;p++){

            const rubric=R.create(p);

            check(
              rubric.reduce((s,r)=>s+r.p,0)===p,
              'Puntaje incorrecto'
            );

            check(
              rubric.every(r=>r.p>0 && r.label),
              'Rubrica invalida'
            );
          }

          E.prepare(original);

          check(
            !$('vectorParametersPanel').hidden,
            'Editor oculto'
          );

          $('e_p').value=5;
          $('vp_f0').value=125;

          $('vp_f0').dispatchEvent(
            new Event('input',{bubbles:true})
          );

          $('vp_apply').click();

          const expected=V.create({
            ...original.vectorParameters,
            vectors:original.vectorParameters
              .vectors.map((v,i)=>
                i===0?{...v,F:125}:v
              )
          });

          check(
            $('e_r').value===expected.r,
            'Respuesta no recalculada'
          );

          check(
            $('e_s').value===expected.s,
            'Solucion no recalculada'
          );

          check(
            $('figureManager')
              .querySelectorAll('img').length>0,
            'Figura no actualizada'
          );

          const saved={
            ...original,
            q:$('e_q').value,
            r:$('e_r').value,
            s:$('e_s').value,
            figures:draftFigures.map(f=>({...f}))
          };

          E.save(saved);

          check(
            saved.vectorParameters.vectors[0].F===125,
            'Parametros no guardados'
          );

          check(
            saved.figures[0].vectorData[0].F===125,
            'Metadatos incorrectos'
          );

          E.prepare(saved);

          check(
            Number($('vp_f0').value)===125,
            'Parametros no restaurados'
          );

          $('vp_f0').value=-20;

          $('vp_f0').dispatchEvent(
            new Event('input',{bubbles:true})
          );

          check(
            $('vp_apply').disabled,
            'Magnitud negativa aceptada'
          );

          figures.push(
            V.tikz(saved.vectorParameters.vectors)
            +'\n'+R.latex(saved)
          );
        }

        E.prepare({
          topic:'Energia cinetica',
          k:'dev'
        });

        check(
          $('vectorParametersPanel').hidden,
          'Editor visible en otro tema'
        );

        return {checks,figures};
      });

      assert.deepEqual(errors,[]);

      fs.writeFileSync(
        '/tmp/vectors-'+name+'.tex',
        [
          '\\documentclass{article}',
          '\\usepackage{tikz}',
          '\\usepackage{amsmath}',
          '\\usepackage[margin=2cm]{geometry}',
          '\\begin{document}',
          result.figures.join('\n\\newpage\n'),
          '\\end{document}'
        ].join('\n')
      );

      console.log(name+': OK');
      console.log('Comprobaciones:',result.checks);

    }finally{
      await browser.close();
    }
  }

})().catch(error=>{
  console.error(error);
  process.exit(1);
});
