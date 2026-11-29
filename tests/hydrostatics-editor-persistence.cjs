'use strict';

const assert = require('node:assert/strict');

const {chromium,webkit} = require(
  process.env.PLAYWRIGHT_PATH || 'playwright'
);

const url = process.env.TEST_URL ||
  'http://127.0.0.1:8766';

async function run(engine,name){

  const browser = await engine.launch({
    headless:true
  });

  try{

    const page = await browser.newPage();

    const errors = [];

    page.on('pageerror',error=>{
      errors.push(error.message);
    });

    await page.goto(url);

    await page.waitForFunction(()=>

      window.STEMHydrostaticsEditor?.save &&
      document.getElementById('hp_apply')

    );

    const result = await page.evaluate(()=>{

      const P = window.STEMHydrostaticsParameters;
      const C = window.STEMHydrostaticsCustom;
      const E = window.STEMHydrostaticsEditor;

      const $ = id=>document.getElementById(id);

      let checks = 0;
      let modified = 0;
      let restored = 0;
      let figures = 0;
      let invalidated = 0;
      let removedFigures = 0;

      function check(condition,message){

        if(!condition){
          throw new Error(message);
        }

        checks++;

      }

      function clone(z){

        return JSON.parse(JSON.stringify(z));

      }

      for(const model of P.models()){

        const defaults = P.defaults(model.id);

        const original = C.create(
          model.id,defaults
        );

        const z = {

          ...original,
          k:'dev',
          p:5,
          figures:[],
          image:'',
          rubric:[]

        };

        $('e_p').value = 5;

        openFigureManager(z);
        E.prepare(z);

        let custom = null;

        for(const field of model.fields){

          for(const factor of [1.2,0.8,1.1,0.9]){

            const candidate = {

              ...defaults,

              [field.key]:
                defaults[field.key]*factor

            };

            if(
              candidate[field.key]===
              defaults[field.key]
            ) continue;

            try{

              C.create(model.id,candidate);

              custom = candidate;

              break;

            }catch(error){

              // Buscar otra variacion valida.

            }

          }

          if(custom) break;

        }

        check(
          !!custom,
          model.id+': sin variacion valida'
        );

        for(const field of model.fields){

          $('hp_field_'+field.key).value =
            C.exact(custom[field.key]);

        }

        $('hp_field_'+model.fields[0].key)
          .dispatchEvent(

            new Event('input',{
              bubbles:true
            })

          );

        check(
          !$('hp_apply').disabled,
          model.id+': valores personalizados rechazados'
        );

        const expected = C.create(
          model.id,custom
        );

        check(
          $('hp_answer').textContent===expected.r,
          model.id+': respuesta personalizada incorrecta'
        );

        $('hp_apply').click();

        check(
          $('hp_result').textContent.startsWith(
            'Ejercicio recalculado.'
          ),
          model.id+': recalculo fallido'
        );

        modified++;

        const image = expected.hydrostaticsData

          ? $('hp_figure').src

          : '';

        const saved = {

          ...z,

          q:$('e_q').value,
          r:$('e_r').value,
          s:$('e_s').value,

          image,

          figures:image

            ? [{
                src:image,
                width:65,
                align:'center',
                caption:''
              }]

            : []

        };

        E.save(saved);

        check(
          saved.hydrostaticsParameters?.model===
          model.id,
          model.id+': modelo no almacenado'
        );

        for(const field of model.fields){

          check(

            saved.hydrostaticsParameters.values[
              field.key
            ]===custom[field.key],

            model.id+': parametro no almacenado'

          );

        }

        if(expected.hydrostaticsData){

          check(

            saved.hydrostaticsData?.type===
            expected.hydrostaticsData.type,

            model.id+': metadatos graficos ausentes'

          );

          figures++;

        }else{

          check(
            !saved.hydrostaticsData,
            model.id+': metadatos graficos inesperados'
          );

        }

        // Simular serializacion del documento.

        const recovered = clone(saved);

        openFigureManager(recovered);
        E.prepare(recovered);

        check(
          $('hp_model').value===model.id,
          model.id+': modelo no recuperado'
        );

        for(const field of model.fields){

          check(

            $('hp_field_'+field.key).value===
            C.exact(custom[field.key]),

            model.id+': valor no recuperado'

          );

        }

        check(
          $('hp_answer').textContent===expected.r,
          model.id+': respuesta no recuperada'
        );

        restored++;

        // Guardar sin cambios.

        const unchanged = clone(recovered);

        E.save(unchanged);

        check(

          JSON.stringify(
            unchanged.hydrostaticsParameters
          )===JSON.stringify(
            recovered.hydrostaticsParameters
          ),

          model.id+': perdida de parametros'

        );

        // Edicion manual del enunciado.

        const manual = clone(recovered);

        manual.q += ' Texto modificado.';

        E.save(manual);

        check(
          !manual.hydrostaticsParameters,
          model.id+': parametros obsoletos'
        );

        check(
          !manual.hydrostaticsData,
          model.id+': metadatos graficos obsoletos'
        );

        invalidated++;

        // Eliminar la figura sin cambiar el texto.

        if(expected.hydrostaticsData){

          openFigureManager(recovered);
          E.prepare(recovered);

          const removed = clone(recovered);

          removed.figures = [];
          removed.image = '';

          E.save(removed);

          check(
            !removed.hydrostaticsData,
            model.id+': figura eliminada conserva metadata'
          );

          check(
            !!removed.hydrostaticsParameters,
            model.id+': perdida innecesaria de parametros'
          );

          removedFigures++;

        }

      }

      return {

        models:P.models().length,
        checks,
        modified,
        restored,
        figures,
        invalidated,
        removedFigures

      };

    });

    assert.equal(result.models,86);
    assert.equal(result.modified,86);
    assert.equal(result.restored,86);
    assert.equal(result.figures,62);
    assert.equal(result.invalidated,86);
    assert.equal(result.removedFigures,62);

    assert.deepEqual(errors,[]);

    console.log('\n===== '+name+' =====');

    for(const [key,value] of Object.entries(result)){

      console.log(key+':',value);

    }

    console.log('Errores:',errors.length);

  }finally{

    await browser.close();

  }

}

(async()=>{

  await run(chromium,'Chromium');
  await run(webkit,'WebKit');

  console.log(
    '\nPERSISTENCIA DE HIDROSTATICA VALIDADA'
  );

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
