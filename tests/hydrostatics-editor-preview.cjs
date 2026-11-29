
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

      window.STEMHydrostaticsEditor &&
      window.STEMHydrostaticsCustom &&
      document.getElementById(
        'hydrostaticsParametersPanel'
      )

    );

    const result = await page.evaluate(()=>{

      const P = window.STEMHydrostaticsParameters;
      const C = window.STEMHydrostaticsCustom;
      const E = window.STEMHydrostaticsEditor;

      const $ = id=>document.getElementById(id);

      let checks = 0;
      let figures = 0;
      let withoutFigures = 0;

      function check(condition,message){

        if(!condition){
          throw new Error(message);
        }

        checks++;

      }

      for(const model of P.models()){

        const original = C.create(
          model.id,
          P.defaults(model.id)
        );

        const z = {

          ...original,
          k:'dev',
          p:5,
          figures:[],
          image:''

        };

        const snapshot = JSON.stringify(z);

        E.prepare(z);

        check(
          !$('hydrostaticsParametersPanel').hidden,
          model.id+': panel oculto'
        );

        check(
          $('hp_model').value===model.id,
          model.id+': modelo incorrecto'
        );

        for(const field of model.fields){

          check(
            !!$('hp_field_'+field.key),
            model.id+': campo faltante'
          );

        }

        check(
          $('hp_answer').textContent===original.r,
          model.id+': respuesta incorrecta'
        );

        check(
          $('hp_question').textContent===original.q,
          model.id+': enunciado incorrecto'
        );

        check(
          $('hp_solution').textContent===original.s,
          model.id+': procedimiento incorrecto'
        );

        check(
          $('hp_options').children.length===4,
          model.id+': alternativas incompletas'
        );

        const alternatives = Array.from(
          $('hp_options').children,
          li=>li.textContent
        );

        check(
          new Set(alternatives).size===4,
          model.id+': alternativas repetidas'
        );

        check(
          alternatives.includes(original.r),
          model.id+': respuesta ausente'
        );

        if(original.hydrostaticsData){

          check(
            !$('hp_figure_container').hidden,
            model.id+': figura oculta'
          );

          check(
            $('hp_figure').src.startsWith(
              'data:image/png;base64,'
            ),
            model.id+': imagen incorrecta'
          );

          figures++;

        }else{

          check(
            $('hp_figure_container').hidden,
            model.id+': figura inesperada'
          );

          withoutFigures++;

        }

        const field = model.fields[0];

        const input = $('hp_field_'+field.key);

        const previous = input.value;

        input.value = 'abc';

        input.dispatchEvent(
          new Event('input',{bubbles:true})
        );

        check(
          input.getAttribute('aria-invalid')==='true',
          model.id+': error no identificado'
        );

        check(
          $('hp_apply').disabled,
          model.id+': boton activo con error'
        );

        check(
          $('hp_preview').hidden,
          model.id+': vista previa invalida'
        );

        check(
          !$('hp_figure').hasAttribute('src'),
          model.id+': imagen anterior no eliminada'
        );

        input.value = previous;

        input.dispatchEvent(
          new Event('input',{bubbles:true})
        );

        check(
          input.getAttribute('aria-invalid')==='false',
          model.id+': error no restablecido'
        );

        check(
          $('hp_answer').textContent===original.r,
          model.id+': respuesta no recuperada'
        );

        check(
          !$('hp_preview').hidden,
          model.id+': vista previa no recuperada'
        );

        check(
          JSON.stringify(z)===snapshot,
          model.id+': pregunta original modificada'
        );

      }

      E.prepare({
        topic:'Densidad conceptual',
        k:'sel'
      });

      check(
        $('hydrostaticsParametersPanel').hidden,
        'Panel visible en tema conceptual'
      );

      E.prepare({
        topic:'Principio de Pascal',
        k:'corr'
      });

      check(
        $('hydrostaticsParametersPanel').hidden,
        'Panel visible en correspondencia'
      );

      return {

        models:P.models().length,
        checks,
        figures,
        withoutFigures

      };

    });

    assert.equal(result.models,86);
    assert.equal(result.figures,62);
    assert.equal(result.withoutFigures,24);
    assert.deepEqual(errors,[]);

    console.log('\n===== '+name+' =====');
    console.log('Modelos:',result.models);
    console.log('Figuras:',result.figures);
    console.log('Sin figura:',result.withoutFigures);
    console.log('Comprobaciones:',result.checks);
    console.log('Errores:',errors.length);

  }finally{

    await browser.close();

  }

}

(async()=>{

  await run(chromium,'Chromium');
  await run(webkit,'WebKit');

  console.log(
    '\nVISTA PREVIA DE HIDROSTATICA VALIDADA'
  );

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
