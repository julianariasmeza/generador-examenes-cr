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

    const page = await browser.newPage();

    const errors = [];

    page.on('pageerror',e=>{
      errors.push(e.message);
    });

    await page.goto(URL);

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
      let models = 0;

      function check(condition,message){

        if(!condition){
          throw new Error(message);
        }

        checks++;

      }

      function manualFigure(color){

        const canvas = document.createElement('canvas');

        canvas.width = 40;
        canvas.height = 40;

        const ctx = canvas.getContext('2d');

        ctx.fillStyle = color;
        ctx.fillRect(0,0,40,40);

        return {
          src:canvas.toDataURL('image/png'),
          width:45,
          align:'left',
          caption:'Imagen del docente'
        };

      }

      const manual1 = manualFigure('#ff0000');
      const manual2 = manualFigure('#0000ff');

      function selectModel(id,values){

        $('hp_model').value = id;

        $('hp_model').dispatchEvent(
          new Event('change',{bubbles:true})
        );

        const model = P.get(id);

        for(const field of model.fields){

          $('hp_field_'+field.key).value =
            C.exact(values[field.key]);

        }

        $('hp_field_'+model.fields[0].key)
          .dispatchEvent(
            new Event('input',{bubbles:true})
          );

        check(
          !$('hp_apply').disabled,
          id+': recalculo deshabilitado'
        );

      }

      function apply(id){

        $('hp_apply').click();

        check(
          $('hp_result').textContent.startsWith(
            'Ejercicio recalculado.'
          ),
          id+': '+$('hp_result').textContent
        );

      }

      function collect(original){

        const z = {
          ...original,
          q:$('e_q').value.trim(),
          r:$('e_r').value.trim(),
          s:$('e_s').value.trim(),
          figures:draftFigures.map(f=>({...f}))
        };

        z.image = z.figures[0]?.src || '';

        E.save(z);

        return z;

      }

      for(const model of P.models()){

        const id = model.id;

        const defaults = P.defaults(id);

        const initial = C.create(id,defaults);

        if(!initial.hydrostaticsData) continue;

        const original = {
          ...initial,
          k:'dev',
          p:5,
          figures:[manual1,manual2],
          image:manual1.src
        };

        delete original.hydrostaticsData;

        $('e_p').value = '5';

        openFigureManager(original);

        E.prepare(original);

        selectModel(id,defaults);

        apply(id);

        check(
          draftFigures.length===3,
          id+': cantidad inicial'
        );

        const saved = collect(original);

        const auto = saved.hydrostaticsFigureSrc;

        check(
          Boolean(auto),
          id+': identificador ausente'
        );

        check(
          saved.figures.some(f=>f.src===manual1.src),
          id+': perdida de imagen manual 1'
        );

        check(
          saved.figures.some(f=>f.src===manual2.src),
          id+': perdida de imagen manual 2'
        );

        // Reordenamiento y personalizacion.

        const automatic = saved.figures.find(
          f=>f.src===auto
        );

        automatic.width = 55;
        automatic.align = 'right';
        automatic.caption = 'Figura personalizada';

        saved.figures = [
          manual1,
          manual2,
          automatic
        ];

        saved.image = manual1.src;

        // Simular recuperacion desde almacenamiento.

        const restored = JSON.parse(
          JSON.stringify(saved)
        );

        openFigureManager(restored);

        E.prepare(restored);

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

        check(
          Boolean(custom),
          id+': sin variacion valida'
        );

        selectModel(id,custom);

        apply(id);

        const updated = collect(restored);

        check(
          updated.figures.length===3,
          id+': cantidad tras recalcular'
        );

        check(
          updated.figures[0].src===manual1.src,
          id+': orden manual 1'
        );

        check(
          updated.figures[1].src===manual2.src,
          id+': orden manual 2'
        );

        const generated = updated.figures[2];

        check(
          generated.src===updated.hydrostaticsFigureSrc,
          id+': identificacion tras reordenar'
        );

        check(
          generated.width===55,
          id+': ancho perdido'
        );

        check(
          generated.align==='right',
          id+': alineacion perdida'
        );

        check(
          generated.caption==='Figura personalizada',
          id+': descripcion perdida'
        );

        // Edicion manual del enunciado.

        E.prepare(updated);

        const edited = {
          ...updated,
          q:updated.q+' Modificacion manual.',
          figures:updated.figures.map(f=>({...f}))
        };

        E.save(edited);

        check(
          edited.figures.length===2,
          id+': figura automatica desactualizada'
        );

        check(
          edited.figures[0].src===manual1.src,
          id+': imagen manual 1 eliminada'
        );

        check(
          edited.figures[1].src===manual2.src,
          id+': imagen manual 2 eliminada'
        );

        check(
          !edited.hydrostaticsParameters,
          id+': parametros desactualizados'
        );

        check(
          !edited.hydrostaticsData,
          id+': metadatos desactualizados'
        );

        check(
          !edited.hydrostaticsFigureSrc,
          id+': identificador desactualizado'
        );

        check(
          edited.image===manual1.src,
          id+': compatibilidad de imagen'
        );

        models++;

      }

      return {models,checks};

    });

    assert.equal(result.models,62);
    assert.deepEqual(errors,[]);

    console.log('\n===== '+name+' =====');
    console.log('Modelos graficos:',result.models);
    console.log('Comprobaciones:',result.checks);
    console.log('Errores:',errors.length);

  }finally{

    await browser.close();

  }

}

(async()=>{

  await run(chromium,'Chromium');
  await run(webkit,'WebKit');

  console.log('\nGESTION DE FIGURAS VALIDADA');

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
