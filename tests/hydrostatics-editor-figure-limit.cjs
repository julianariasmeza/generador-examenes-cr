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

      function check(condition,message){

        if(!condition){
          throw new Error(message);
        }

        checks++;

      }

      const id = 'density-cube';

      const initial = C.create(
        id,P.defaults(id)
      );

      function figure(i){

        const canvas = document.createElement('canvas');

        canvas.width = 40;
        canvas.height = 40;

        const ctx = canvas.getContext('2d');

        ctx.fillStyle = `rgb(${i*25},100,150)`;
        ctx.fillRect(0,0,40,40);

        return {
          src:canvas.toDataURL('image/png'),
          width:45,
          align:'center',
          caption:'Imagen manual '+i
        };

      }

      const manual = Array.from(
        {length:8},
        (_,i)=>figure(i+1)
      );

      const z = {
        ...initial,
        k:'dev',
        p:5,
        figures:manual,
        image:manual[0].src
      };

      delete z.hydrostaticsData;

      $('e_p').value = '5';

      openFigureManager(z);

      E.prepare(z);

      $('hp_model').value = id;

      $('hp_model').dispatchEvent(
        new Event('change',{bubbles:true})
      );

      const snapshot = JSON.stringify({

        figures:draftFigures,
        q:$('e_q').value,
        r:$('e_r').value,
        s:$('e_s').value,
        options:$('e_options').value,
        rubric:$('e_rubric').value

      });

      // Rechazar una novena figura.

      $('hp_apply').click();

      check(
        $('hp_result').textContent.includes(
          'ocho figuras'
        ),
        'No se rechazo la novena figura'
      );

      check(
        draftFigures.length===8,
        'Cantidad de figuras alterada'
      );

      check(
        JSON.stringify({

          figures:draftFigures,
          q:$('e_q').value,
          r:$('e_r').value,
          s:$('e_s').value,
          options:$('e_options').value,
          rubric:$('e_rubric').value

        })===snapshot,
        'El rechazo modifico el ejercicio'
      );

      // Liberar un espacio.

      draftFigures.pop();

      renderFigureManager();

      $('hp_apply').click();

      check(
        $('hp_result').textContent.startsWith(
          'Ejercicio recalculado.'
        ),
        'No se pudo incorporar la octava figura'
      );

      check(
        draftFigures.length===8,
        'Cantidad incorrecta tras aplicar'
      );

      for(const f of manual.slice(0,7)){

        check(
          draftFigures.some(x=>x.src===f.src),
          'Imagen manual perdida'
        );

      }

      // Recalcular nuevamente sin acumular figuras.

      for(let i=0;i<10;i++){

        $('hp_apply').click();

        check(
          $('hp_result').textContent.startsWith(
            'Ejercicio recalculado.'
          ),
          'Recalculo repetido rechazado'
        );

        check(
          draftFigures.length===8,
          'Acumulacion durante recalculo'
        );

      }

      return {checks};

    });

    assert.deepEqual(errors,[]);

    console.log('\n===== '+name+' =====');
    console.log('Comprobaciones:',result.checks);
    console.log('Errores:',errors.length);

  }finally{

    await browser.close();

  }

}

(async()=>{

  await run(chromium,'Chromium');
  await run(webkit,'WebKit');

  console.log('\nLIMITE DE FIGURAS VALIDADO');

})().catch(error=>{

  console.error(error);
  process.exitCode=1;

});
