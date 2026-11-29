'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

const playwright = require(
  process.env.PLAYWRIGHT_PATH || 'playwright'
);

const files = [

  'index.js',
  'hidrostatica-utils.js',

  'densidad.js',
  'presion-solidos.js',
  'presion-hidrostatica.js',
  'presion-atmosferica.js',
  'pascal.js',
  'arquimedes.js',
  'flotacion.js',
  'boyle.js',

  'hidrostatica-figuras.js',
  'hidrostatica-figuras-presion.js',
  'hidrostatica-figuras-arquimedes.js',
  'hidrostatica-figuras-flotacion.js',
  'hidrostatica-figuras-boyle.js',

  'hidrostatica-rubricas.js',
  'hidrostatica-integracion.js'

];

(async()=>{

  const browser =
    await playwright.chromium.launch({
      headless:true
    });

  try{

    const page = await browser.newPage();

    const errors = [];

    page.on('pageerror',error=>{

      errors.push(error.message);

      console.error(
        '[PAGE ERROR]',
        error.stack || error.message
      );

    });

    await page.setContent(
      '<!DOCTYPE html><html><body></body></html>'
    );

    for(const file of files){

      await page.addScriptTag({

        path:path.resolve(
          'banks/physics',file
        )

      });

    }

    assert.equal(
      errors.length,
      0,
      errors.join('\n')
    );

    const result = await page.evaluate(()=>{

      const B = window.STEMPhysicsBank;
      const H = window.STEMHydrostatics;
      const R = window.STEMHydrostaticsRubrics;

      function check(condition,message){

        if(!condition){

          throw new Error(message);

        }

      }

      let models = 0;
      let generated = 0;
      let figures = 0;
      let rubrics = 0;
      let random = 0;

      const rows = [];

      check(
        H.topics.length===16,
        'Cantidad incorrecta de temas'
      );

      check(
        H.modelCount===122,
        'Cantidad incorrecta de modelos'
      );

      function validate(z,topic){

        check(
          Boolean(z.q && z.r && z.s),
          'Ejercicio incompleto: '+topic
        );

        check(

          z.options.length===4 &&
          new Set(z.options).size===4 &&
          z.options.includes(z.r),

          'Opciones invalidas: '+topic

        );

        if(z.hydrostaticsData){

          check(

            z.image.startsWith(
              'data:image/png;base64,'
            ),

            'PNG faltante: '+topic

          );

          check(

            z.figures.length===1 &&
            z.figures[0].src===z.image,

            'Figura invalida: '+topic

          );

        }

      }

      for(const topic of H.topics){

        check(
          B.has(topic),
          'Tema no registrado: '+topic
        );

        check(
          R.has(topic),
          'Rubrica faltante: '+topic
        );

        let topicFigures = 0;

        const list = H.models[topic];

        for(let i=0;i<list.length;i++){

          models++;

          for(let j=0;j<10;j++){

            const z = H.generate(topic,i);

            validate(z,topic);

            generated++;

            if(z.hydrostaticsData){

              figures++;
              topicFigures++;

            }

            for(let p=1;p<=10;p++){

              const rubric =
                R.create(topic,p,z);

              check(

                rubric.reduce(
                  (sum,r)=>sum+r.p,0
                )===p,

                'Puntaje incorrecto: '+topic

              );

              rubrics++;

            }

          }

        }

        // Probar el banco publico.

        for(let j=0;j<20;j++){

          validate(
            B.question(topic),
            topic
          );

          random++;

        }

        rows.push({

          topic,
          models:list.length,
          figures:topicFigures

        });

      }

      return {

        topics:H.topics.length,
        models,
        generated,
        figures,
        rubrics,
        random,
        rows

      };

    });

    assert.equal(errors.length,0,errors.join('\n'));

    assert.equal(result.topics,16);
    assert.equal(result.models,122);
    assert.equal(result.generated,1220);
    assert.equal(result.figures,710);
    assert.equal(result.rubrics,12200);
    assert.equal(result.random,320);

    for(const row of result.rows){

      console.log(

        'OK | '+row.topic+
        ' | '+row.models+' modelos'+
        ' | '+row.figures+' figuras'

      );

    }

    console.log('');
    console.log('===== RESUMEN =====');
    console.log('Temas: '+result.topics);
    console.log('Modelos: '+result.models);
    console.log('Ejercicios dirigidos: '+result.generated);
    console.log('Figuras dirigidas: '+result.figures);
    console.log('Rubricas: '+result.rubrics);
    console.log('Preguntas aleatorias: '+result.random);
    console.log('Errores: '+errors.length);

    console.log('');
    console.log('REGISTRO DEL BANCO VALIDADO');

  }finally{

    await browser.close();

  }

})().catch(error=>{

  console.error(error);

  process.exitCode = 1;

});
