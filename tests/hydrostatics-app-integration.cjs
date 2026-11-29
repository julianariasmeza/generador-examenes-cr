'use strict';

const assert = require('node:assert/strict');

const playwright = require(
  process.env.PLAYWRIGHT_PATH || 'playwright'
);

const URL = process.env.TEST_URL ||
  'http://127.0.0.1:8766';

(async()=>{

  for(const engine of ['chromium','webkit']){

    const browser = await playwright[engine].launch({
      headless:true
    });

    try{

      const page = await browser.newPage();

      const errors = [];

      page.on('pageerror',error=>{

        errors.push(error.message);

        console.error(
          '[PAGE ERROR]',
          error.message
        );

      });

      await page.goto(URL,{
        waitUntil:'load'
      });

      await page.waitForFunction(
        ()=>Boolean(window.STEMHydrostatics)
      );

      const result = await page.evaluate(()=>{

        const H = window.STEMHydrostatics;

        function check(condition,message){

          if(!condition){
            throw new Error(message);
          }

        }

        $('subject').value = 'Física';

        refresh();

        config.subject = 'Física';

        const catalog = [...$('topic').options]
          .map(o=>o.value);

        const aliases =
          window.STEMHydrostaticsAliases;

        let generated = 0;
        let rubrics = 0;
        let figures = 0;
        let correspondence = 0;
        let duplicates = 0;

        const rows = [];

        check(
          catalog.length===new Set(catalog).size,
          'Catalogo duplicado'
        );

        for(const [key,name] of Object.entries(aliases)){

          if(key!==name){

            check(
              !catalog.includes(key),
              'Alias interno visible: '+key
            );

          }

        }

        for(const topic of H.topics){

          check(
            catalog.includes(topic),
            'Tema ausente: '+topic
          );

          check(
            hasBankTopic(topic),
            'Tema no disponible: '+topic
          );

          let count = 0;

          for(const alternatives of [3,4]){

            config.alternatives =
              String(alternatives);

            for(const k of [

              'sel',
              'id',
              'short',
              'restricted',
              'exercise',
              'problem',
              'dev'

            ]){

              for(let i=0;i<10;i++){

                const z = make(k,5,topic);

                check(
                  z.q && z.r && z.s,
                  'Pregunta incompleta'
                );

                check(
                  z.topic===topic && z.k===k,
                  'Clasificacion incorrecta'
                );

                check(
                  z.options.length===alternatives,
                  'Cantidad de opciones incorrecta'
                );

                check(
                  new Set(z.options).size===
                    alternatives,
                  'Opciones duplicadas'
                );

                check(
                  z.options.includes(z.r),
                  'Respuesta correcta ausente'
                );

                if([

                  'restricted',
                  'exercise',
                  'problem',
                  'dev'

                ].includes(k)){

                  check(
                    z.rubric.length>0,
                    'Rubrica faltante'
                  );

                  check(
                    z.rubric.reduce(
                      (sum,r)=>sum+Number(r.p),0
                    )===5,
                    'Puntaje incorrecto'
                  );

                  check(
                    /Justifique su respuesta\.|Muestre el procedimiento correspondiente\.$/
                      .test(z.q),
                    'Instruccion faltante'
                  );

                  rubrics++;

                }

                if(z.hydrostaticsData){

                  check(
                    z.image.startsWith(
                      'data:image/png;base64,'
                    ),
                    'Imagen faltante'
                  );

                  check(
                    z.figures.length===1,
                    'Figura faltante'
                  );

                  figures++;

                }

                generated++;
                count++;

              }

            }

          }

          let blocked = false;

          try{

            make('corr',1,topic);

          }catch(error){

            blocked = /correspondencia/i
              .test(error.message);

          }

          check(
            blocked,
            'Correspondencia no bloqueada'
          );

          correspondence++;

          const base = {
            topic,
            k:'sel',
            q:'Enunciado de prueba.'
          };

          const development = {

            ...base,
            k:'dev',
            q:base.q+' Muestre el procedimiento correspondiente.'

          };

          check(

            batchQuestionKey(base)===
              batchQuestionKey(development),

            'Control de duplicados incorrecto'

          );

          duplicates++;

          rows.push({
            topic,
            count
          });

        }

        return {

          topics:H.topics.length,
          catalog:catalog.length,
          generated,
          rubrics,
          figures,
          correspondence,
          duplicates,
          rows

        };

      });

      assert.equal(errors.length,0);
      assert.equal(result.topics,16);
      assert.equal(result.generated,2240);
      assert.equal(result.rubrics,1280);
      assert.equal(result.correspondence,16);
      assert.equal(result.duplicates,16);

      console.log('');
      console.log('===== '+engine.toUpperCase()+' =====');

      for(const row of result.rows){

        console.log(
          'OK | '+row.topic+
          ' | '+row.count+' preguntas'
        );

      }

      console.log('Temas: '+result.topics);
      console.log('Catalogo total: '+result.catalog);
      console.log('Preguntas: '+result.generated);
      console.log('Rubricas: '+result.rubrics);
      console.log('Figuras: '+result.figures);
      console.log('Correspondencia: '+result.correspondence);
      console.log('Duplicados: '+result.duplicates);
      console.log('Errores: '+errors.length);

    }finally{

      await browser.close();

    }

  }

  console.log('');
  console.log('INTEGRACION COMPLETA VALIDADA');

})().catch(error=>{

  console.error(error);

  process.exitCode = 1;

});
