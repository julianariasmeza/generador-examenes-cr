'use strict';

const assert = require('node:assert/strict');

const {chromium,webkit} =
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

      const report=await page.evaluate(()=>{

        const V=window.STEMVectors;
        const B=window.STEMPhysicsBank;

        const failures=[];
        const rows=[];

        let generated=0;
        let figures=0;
        let tikz=0;

        function check(condition,message){
          if(!condition && failures.length<50){
            failures.push(message);
          }
        }

        const near=(a,b)=>
          Math.abs(a-b)<1e-7;

        // CASO CON SOLUCION CONOCIDA

        const known=V.calculate([
          {F:30,a:0},
          {F:40,a:90},
          {F:10,a:180}
        ]);

        check(near(known.x,20),'Rx incorrecta');
        check(near(known.y,40),'Ry incorrecta');

        check(
          near(known.R,Math.sqrt(2000)),
          'Magnitud incorrecta'
        );

        check(
          near(known.theta,63.434948822922),
          'Direccion incorrecta'
        );

        // RESULTANTE NULA

        const zero=V.calculate([
          {F:50,a:0},
          {F:50,a:120},
          {F:50,a:240}
        ]);

        check(zero.R<1e-8,
          'Resultante nula incorrecta');

        check(zero.theta===null,
          'Direccion de resultante nula');

        // CUADRANTES

        for(const angle of [
          0,45,90,135,180,225,270,315
        ]){

          const z=V.calculate([
            {F:20,a:angle},
            {F:30,a:angle},
            {F:50,a:angle}
          ]);

          check(near(z.R,100),
            'Magnitud: '+angle);

          check(near(z.theta,angle),
            'Cuadrante: '+angle);
        }

        // MODELOS PARAMETRICOS

        for(let m=0;m<V.models.length;m++){

          const unique=new Set();

          for(let i=0;i<300;i++){

            try{

              const z=V.generate(m);

              generated++;
              unique.add(z.q);

              check(Boolean(z.q && z.r && z.s),
                'Pregunta incompleta: '+m);

              check(z.options.length===4,
                'Opciones insuficientes: '+m);

              check(new Set(z.options).size===4,
                'Opciones repetidas: '+m);

              check(z.options.includes(z.r),
                'Respuesta ausente: '+m);

              check(
                !/NaN|Infinity|undefined/.test(
                  [z.q,z.r,z.s,...z.options].join(' ')
                ),
                'Valor invalido: '+m
              );

              const data=z.vectorParameters;

              const x=data.vectors.reduce(
                (sum,v)=>sum+
                v.F*Math.cos(v.a*Math.PI/180),0
              );

              const y=data.vectors.reduce(
                (sum,v)=>sum+
                v.F*Math.sin(v.a*Math.PI/180),0
              );

              const R=Math.hypot(x,y);

              const a=(
                Math.atan2(y,x)*180/Math.PI+360
              )%360;

              const f=n=>(
                Math.abs(n)<0.005?0:n
              ).toFixed(2).replace('.',',');

              const angle=n=>f(
                ((Math.round(n*100)/100)%360+360)%360
              );

              const expected={
                x:f(x)+' N',
                y:f(y)+' N',
                magnitude:f(R)+' N',
                angle:angle(a)+'°',
                both:f(R)+' N; '+angle(a)+'°',
                equilibrium:
                  f(R)+' N; '+angle(a+180)+'°'
              }[data.target];

              check(z.r===expected,
                'Respuesta matematica: '+m);

              check(
                z.image.startsWith(
                  'data:image/png;base64,'
                ),
                'Imagen invalida: '+m
              );

              figures++;

              check(
                Array.isArray(z.figures[0].vectorData),
                'Metadatos ausentes: '+m
              );

              const tex=V.tikz(data.vectors);

              check(
                tex.includes('\\begin{tikzpicture}') &&
                tex.includes('\\end{tikzpicture}'),
                'TikZ incompleto: '+m
              );

              check(
                !/NaN|Infinity|undefined/.test(tex),
                'TikZ invalido: '+m
              );

              tikz++;

            }catch(e){
              failures.push(e.message);
              break;
            }
          }

          rows.push({
            modelo:m+1,
            fuerzas:V.models[m].angles.length,
            dificultad:V.models[m].level,
            distintas:unique.size
          });
        }

        check(B.topics().length===106,
          'Cambio inesperado en cantidad de temas');

        check(
          Boolean(
            document.getElementById(
              'vectorParametersPanel'
            )
          ),
          'Editor vectorial no instalado'
        );

        return {
          rows,generated,figures,tikz,failures
        };
      });

      console.log('\n===== '+name+' =====');

      console.table(report.rows);

      console.log('Preguntas:',report.generated);
      console.log('Figuras PNG:',report.figures);
      console.log('Figuras TikZ:',report.tikz);
      console.log('Errores JavaScript:',errors.length);
      console.log('Fallos:',report.failures.length);

      if(errors.length) console.error(errors);

      if(report.failures.length){
        console.error(report.failures);
      }

      assert.equal(errors.length,0);
      assert.equal(report.failures.length,0);
      assert.equal(report.generated,3000);

      console.log(name+': OK');

    }finally{
      await browser.close();
    }
  }

})().catch(error=>{
  console.error(error);
  process.exit(1);
});
