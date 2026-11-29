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
      document.getElementById('hp_apply')

    );

    const result = await page.evaluate(()=>{

      const P = window.STEMHydrostaticsParameters;
      const C = window.STEMHydrostaticsCustom;
      const E = window.STEMHydrostaticsEditor;

      const $ = id=>document.getElementById(id);

      let checks = 0;
      let development = 0;
      let selection = 0;
      let rubrics = 0;
      let figures = 0;
      let withoutFigures = 0;
      let rejected = 0;

      function check(condition,message){

        if(!condition){
          throw new Error(message);
        }

        checks++;

      }

      function lines(id){

        return $(id).value
          .split('\n')
          .map(x=>x.trim())
          .filter(Boolean);

      }

      function applyModel(model,kind,points,count){

        const original = C.create(
          model.id,
          P.defaults(model.id)
        );

        const z = {

          ...original,
          k:kind,
          p:points,
          options:original.options.slice(0,count),
          figures:[],
          image:'',
          rubric:[]

        };

        const snapshot = JSON.stringify(z);

        $('e_p').value = points;

        openFigureManager(z);

        check(
          draftFigures.length===0,
          model.id+': figuras anteriores acumuladas'
        );

        E.prepare(z);

        check(
          !$('hp_apply').disabled,
          model.id+': boton deshabilitado'
        );

        const expected = $('hp_answer').textContent;

        const question = $('hp_question').textContent;

        const solution = $('hp_solution').textContent;

        $('hp_apply').click();

        check(
          $('hp_result').textContent.startsWith(
            'Ejercicio recalculado.'
          ),
          model.id+': '+$('hp_result').textContent
        );

        check(
          $('e_r').value===expected,
          model.id+': respuesta incorrecta'
        );

        check(
          $('e_s').value===solution,
          model.id+': procedimiento incorrecto'
        );

        check(
          $('e_q').value.startsWith(question),
          model.id+': enunciado incorrecto'
        );

        const options = lines('e_options');

        const previewOptions = Array.from(
          $('hp_options').children,
          li => li.textContent
        );

        check(
          previewOptions.length === options.length,
          'Cantidad de alternativas diferente de la vista previa'
        );

        check(
          JSON.stringify(previewOptions) ===
          JSON.stringify(options),
          'Orden de alternativas diferente de la vista previa'
        );

        check(
          options.length===count,
          model.id+': cantidad de alternativas'
        );

        check(
          new Set(options).size===count,
          model.id+': alternativas repetidas'
        );

        check(
          options.includes(expected),
          model.id+': respuesta ausente'
        );

        const rubric = lines('e_rubric');

        if(kind==='dev'){

          check(
            rubric.length>0,
            model.id+': rubrica vacia'
          );

          const parsed = rubric.map(line=>{

            const [p,...label] = line.split('|');

            return {

              p:Number(p),
              label:label.join('|').trim()

            };

          });

          check(
            parsed.every(r=>

              Number.isInteger(r.p) &&
              r.p>=1 &&
              r.p<=10 &&
              r.label.length>0

            ),
            model.id+': indicador invalido'
          );

          check(
            parsed.reduce(
              (sum,r)=>sum+r.p,0
            )===points,
            model.id+': puntaje incorrecto'
          );

          check(
            $('e_q').value.endsWith(
              'Muestre el procedimiento correspondiente.'
            ),
            model.id+': instruccion ausente'
          );

          development++;
          rubrics++;

        }else{

          check(
            rubric.length===0,
            model.id+': rubrica en seleccion'
          );

          check(
            $('e_q').value===question,
            model.id+': enunciado de seleccion'
          );

          selection++;

        }

        check(
          !$('e_remove').checked,
          model.id+': eliminacion activa'
        );

        check(
          $('e_image').value==='',
          model.id+': archivo anterior'
        );

        if(original.hydrostaticsData){

          check(
            $('hp_figure').src.startsWith(
              'data:image/png;base64,'
            ),
            model.id+': figura invalida'
          );

          figures++;

        }else{

          check(
            $('hp_figure_container').hidden,
            model.id+': figura inesperada'
          );

          withoutFigures++;

        }

        check(
          JSON.stringify(z)===snapshot,
          model.id+': original modificado'
        );

      }

      for(const model of P.models()){

        // Desarrollo: todos los puntajes admitidos.

        for(let points=1;points<=10;points++){

          applyModel(model,'dev',points,4);

        }

        // Seleccion unica: tres y cuatro opciones.

        applyModel(model,'sel',1,3);
        applyModel(model,'sel',1,4);

        // Comprobar rechazo de puntajes invalidos.

        const original = C.create(
          model.id,
          P.defaults(model.id)
        );

        const invalidQuestion = {
          ...original,
          k:'dev',
          p:5,
          figures:[],
          image:''
        };

        openFigureManager(invalidQuestion);

        E.prepare(invalidQuestion);

        const previous = {

          q:$('e_q').value,
          r:$('e_r').value,
          s:$('e_s').value,
          options:$('e_options').value,
          rubric:$('e_rubric').value

        };

        for(const points of [0,11,2.5]){

          $('e_p').value = points;

          $('hp_apply').click();

          check(
            $('hp_result').textContent.includes(
              'puntaje'
            ),
            model.id+': puntaje invalido aceptado'
          );

          check(

            $('e_q').value===previous.q &&
            $('e_r').value===previous.r &&
            $('e_s').value===previous.s &&
            $('e_options').value===previous.options &&
            $('e_rubric').value===previous.rubric,

            model.id+': cambios con puntaje invalido'

          );

          rejected++;

        }

      }

      return {

        models:P.models().length,
        checks,
        development,
        selection,
        rubrics,
        figures,
        withoutFigures,
        rejected

      };

    });

    assert.equal(result.models,86);
    assert.equal(result.development,860);
    assert.equal(result.selection,172);
    assert.equal(result.rubrics,860);
    assert.equal(result.figures,744);
    assert.equal(result.withoutFigures,288);
    assert.equal(result.rejected,258);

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
    '\nAPLICACION DE HIDROSTATICA VALIDADA'
  );

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
