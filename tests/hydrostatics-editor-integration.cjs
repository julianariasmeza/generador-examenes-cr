'use strict';

const assert = require('node:assert/strict');

const {chromium,webkit} = require(
  process.env.PLAYWRIGHT_PATH || 'playwright'
);

const URL = process.env.TEST_URL ||
  'http://127.0.0.1:8766';

async function run(engine,name){

  const browser = await engine.launch({
    headless:true
  });

  try{

    const page = await browser.newPage({
      viewport:{width:1366,height:900}
    });

    const errors = [];
    const dialogs = [];

    let checks = 0;
    let saved = 0;
    let restored = 0;
    let cancelled = 0;
    let figures = 0;

    page.on('pageerror',e=>{
      errors.push(e.message);
    });

    page.on('dialog',async d=>{
      dialogs.push(d.message());
      await d.accept();
    });

    function check(condition,message){
      assert.ok(condition,message);
      checks++;
    }

    async function ready(){

      await page.waitForFunction(()=>
        window.STEMHydrostaticsEditor?.save &&
        window.STEMHydrostaticsParameters &&
        document.getElementById('hp_apply')
      );

    }

    await page.goto(URL);
    await ready();

    const models = await page.evaluate(()=>
      window.STEMHydrostaticsParameters
        .models().map(m=>m.id)
    );

    assert.equal(models.length,86);

    for(const id of models){

      const expected = await page.evaluate(id=>{

        const P = window.STEMHydrostaticsParameters;
        const C = window.STEMHydrostaticsCustom;
        const $ = id=>document.getElementById(id);

        const model = P.get(id);
        const defaults = P.defaults(id);

        let custom = null;

        for(const field of model.fields){

          for(const factor of [1.2,0.8,1.1,0.9]){

            const candidate = {
              ...defaults,
              [field.key]:defaults[field.key]*factor
            };

            if(candidate[field.key]===
               defaults[field.key]) continue;

            try{
              C.create(id,candidate);
              custom = candidate;
              break;
            }catch(error){}

          }

          if(custom) break;

        }

        if(!custom){
          throw new Error(id+': sin variacion valida');
        }

        items.splice(0,items.length);

        items.push(
          make('dev',5,model.topic)
        );

        edit(0);

        $('hp_model').value = id;

        $('hp_model').dispatchEvent(
          new Event('change',{bubbles:true})
        );

        for(const field of model.fields){

          $('hp_field_'+field.key).value =
            C.exact(custom[field.key]);

        }

        $('hp_field_'+model.fields[0].key)
          .dispatchEvent(
            new Event('input',{bubbles:true})
          );

        const calculated = C.create(id,custom);

        if($('hp_apply').disabled){
          throw new Error(id+': recalculo deshabilitado');
        }

        $('hp_apply').click();

        if(!$('hp_result').textContent.startsWith(
          'Ejercicio recalculado.'
        )){
          throw new Error($('hp_result').textContent);
        }

        return {
          model:id,
          values:custom,
          q:$('e_q').value.trim(),
          r:calculated.r,
          s:calculated.s,
          figure:Boolean(calculated.hydrostaticsData),
          figureSrc:calculated.hydrostaticsData
            ? $('hp_figure').src : ''
        };

      },id);

      await page.locator(
        '#editForm button[type="submit"]'
      ).click();

      await page.locator('#dialog').waitFor({
        state:'hidden',
        timeout:10000
      });

      const actual = await page.evaluate(()=>items[0]);

      check(actual.q===expected.q,id+': enunciado');
      check(actual.r===expected.r,id+': respuesta');
      check(actual.s===expected.s,id+': procedimiento');

      check(
        actual.hydrostaticsParameters?.model===id,
        id+': modelo'
      );

      for(const [key,value] of Object.entries(
        expected.values
      )){

        check(
          actual.hydrostaticsParameters.values[key]===value,
          id+': parametro '+key
        );

      }

      check(
        actual.rubric.reduce((s,r)=>s+r.p,0)===5,
        id+': rubrica'
      );

      check(
        actual.options.includes(actual.r),
        id+': alternativas'
      );

      check(
        new Set(actual.options).size===actual.options.length,
        id+': alternativas duplicadas'
      );

      check(
        actual.image===(actual.figures[0]?.src||''),
        id+': compatibilidad grafica'
      );

      if(expected.figure){

        check(
          actual.figures.length===1,
          id+': cantidad de figuras'
        );

        check(
          actual.image===expected.figureSrc,
          id+': figura diferente de la vista previa'
        );

        check(
          Boolean(actual.hydrostaticsData),
          id+': metadatos graficos'
        );

        figures++;

      }else{

        check(
          actual.figures.length===0,
          id+': figura inesperada'
        );

        check(
          !actual.hydrostaticsData,
          id+': metadatos inesperados'
        );

      }

      saved++;

      // Cancelacion de cambios.

      await page.evaluate(()=>edit(0));

      await page.locator('#e_q').fill(
        expected.q+' CAMBIO CANCELADO'
      );

      await page.keyboard.press('Escape');

      await page.locator('#dialog').waitFor({
        state:'hidden'
      });

      assert.deepEqual(
        await page.evaluate(()=>items[0]),
        actual
      );

      checks++;
      cancelled++;

      // Guardado real del documento.

      await page.locator('#save').click();

      check(
        await page.evaluate(()=>
          Boolean(localStorage.getItem('stem-v2'))
        ),
        id+': almacenamiento ausente'
      );

      await page.reload({waitUntil:'load'});

      await ready();

      await page.locator('#load').click();

      const recovered = await page.evaluate(()=>items[0]);

      check(Boolean(recovered),id+': pregunta no recuperada');

      for(const key of [
        'q','r','s','p','topic',
        'options','rubric','figures','image',
        'hydrostaticsParameters',
        'hydrostaticsData'
      ]){

        assert.deepEqual(
          recovered[key],
          actual[key],
          id+': perdida de '+key
        );

        checks++;

      }

      // Reapertura del editor.

      await page.evaluate(()=>edit(0));

      check(
        await page.locator('#hp_model').inputValue()===id,
        id+': modelo no restaurado'
      );

      for(const [key,value] of Object.entries(
        expected.values
      )){

        const restoredValue = await page.locator(
          '#hp_field_'+key
        ).inputValue();

        check(
          Number(restoredValue.replace(',','.'))===value,
          id+': valor no restaurado '+key
        );

      }

      check(
        await page.locator('#hp_answer').textContent()
          ===expected.r,
        id+': respuesta no restaurada'
      );

      await page.keyboard.press('Escape');

      await page.locator('#dialog').waitFor({
        state:'hidden'
      });

      restored++;

      console.log(name+' | OK | '+id);

    }

    // Compatibilidad con impresion.

    await page.emulateMedia({media:'print'});

    check(
      !(await page.locator('.toolbar').isVisible()),
      'Barra visible al imprimir'
    );

    check(
      await page.locator('#exam').isVisible(),
      'Examen oculto al imprimir'
    );

    assert.equal(saved,86);
    assert.equal(restored,86);
    assert.equal(cancelled,86);
    assert.equal(figures,62);
    assert.deepEqual(errors,[]);

    console.log('\n===== '+name+' =====');
    console.log('Modelos:',models.length);
    console.log('Guardados:',saved);
    console.log('Recuperados:',restored);
    console.log('Cancelaciones:',cancelled);
    console.log('Figuras:',figures);
    console.log('Comprobaciones:',checks);
    console.log('Errores:',errors.length);
    console.log('Mensajes:',[...new Set(dialogs)]);

  }finally{

    await browser.close();

  }

}

(async()=>{

  await run(chromium,'Chromium');
  await run(webkit,'WebKit');

  console.log('\nINTEGRACION DEL EDITOR VALIDADA');

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
