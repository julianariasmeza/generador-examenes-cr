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

      page.on('pageerror',e=>errors.push(e.message));

      await page.goto(process.env.TEST_URL);

      const result=await page.evaluate(()=>{

        const V=window.STEMVectors;

        const vectors=[
          {F:120,a:0},
          {F:150,a:90},
          {F:80,a:180},
          {F:100,a:270},
          {F:75,a:325}
        ];

        const tex=V.tikz(vectors);
        const png=V.figure(vectors);

        const checks={
          sinArcos:!tex.includes('arc['),
          angulosCardinalesOcultos:
            !/(?:\{|[$])(?:0|90|180|270|360)\^\\circ/.test(tex),
          anguloOblicuoVisible:
            tex.includes('325^\\circ'),
          magnitudSinCeros:
            tex.includes('F_{1}=120\\,'),
          subindices:
            tex.includes('F_{5}'),
          imagenValida:
            png.startsWith('data:image/png;base64,')
        };

        // Verificar directamente las etiquetas TikZ.
        const labels=tex.split('\n')
          .filter(line=>line.includes('\\node['));

        checks.cuatroCardinalesSinAngulo=
          labels.length===5 &&
          labels.slice(0,4).every(
            line=>!line.includes('\\circ')
          );

        return {checks,tex,png};

      });

      console.log('\n===== '+name+' =====');
      console.table(result.checks);

      assert.deepEqual(errors,[]);

      assert.ok(
        Object.values(result.checks).every(Boolean)
      );

      fs.writeFileSync(
        '/tmp/vectors-297-'+name+'.tex',
        [
          '\\documentclass{article}',
          '\\usepackage[utf8]{inputenc}',
          '\\usepackage{tikz}',
          '\\begin{document}',
          result.tex,
          '\\end{document}'
        ].join('\n')
      );

      fs.writeFileSync(
        '/tmp/vectors-297-'+name+'.png',
        Buffer.from(
          result.png.split(',')[1],'base64'
        )
      );

      console.log(name+': OK');

    }finally{
      await browser.close();
    }
  }

})().catch(error=>{
  console.error(error);
  process.exit(1);
});
