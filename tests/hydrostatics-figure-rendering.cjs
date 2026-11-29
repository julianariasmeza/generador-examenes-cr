'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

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
  'hidrostatica-figuras-boyle.js'

];

async function run(browserName){

  const browser = await playwright[browserName].launch({
    headless:true
  });

  try{

    const page = await browser.newPage({

      viewport:{
        width:1280,
        height:900
      }

    });

    const errors = [];

    page.on('pageerror',error=>{

      errors.push(error.message);

    });

    await page.setContent(
      '<!DOCTYPE html><html><body></body></html>'
    );

    for(const file of files){

      const filename = path.resolve(
        'banks/physics',file
      );

      assert.ok(
        fs.existsSync(filename),
        filename
      );

      await page.addScriptTag({
        path:filename
      });

    }

    const result = await page.evaluate(async()=>{

      function check(condition,message){

        if(!condition){

          throw new Error(message);

        }

      }

      const M =
        window.STEMHydrostaticsFigures;

      const groups = {

        ...window.STEMDensityModels,
        ...window.STEMSolidPressureModels,
        ...window.STEMHydrostaticPressureModels,
        ...window.STEMAtmosphericPressureModels,
        ...window.STEMPascalModels,
        ...window.STEMArchimedesModels,
        ...window.STEMFloatingModels,
        ...window.STEMBoyleModels

      };

      const methods = {

        moveTo:[0,1],
        lineTo:[0,1],
        fillRect:[0,1,2,3],
        strokeRect:[0,1,2,3],
        ellipse:[0,1,2,3,4,5,6],
        fillText:[1,2],
        createRadialGradient:[0,1,2,3,4,5]

      };

      const proto =
        CanvasRenderingContext2D.prototype;

      for(const [name,indices] of Object.entries(methods)){

        const original = proto[name];

        proto[name] = function(...args){

          for(const index of indices){

            check(

              Number.isFinite(args[index]),

              'Coordenada invalida en '+name+
              ': '+JSON.stringify(args)

            );

          }

          return original.apply(this,args);

        };

      }

      let modelCount = 0;
      let generated = 0;
      let rendered = 0;
      let withoutFigures = 0;

      const used = new Set();

      const counts = {};

      const topics = [];

      const samples = {};

      const sampleCanvas =
        document.createElement('canvas');

      sampleCanvas.width = 900;
      sampleCanvas.height = 500;

      const sampleCtx =
        sampleCanvas.getContext('2d',{
          willReadFrequently:true
        });

      async function validatePNG(src,type){

        check(

          typeof src==='string' &&
          src.startsWith('data:image/png;base64,'),

          'PNG invalido: '+type

        );

        const image = new Image();

        await new Promise((resolve,reject)=>{

          image.onload = resolve;

          image.onerror = ()=>reject(
            new Error('Imagen ilegible: '+type)
          );

          image.src = src;

        });

        check(
          image.naturalWidth===900,
          'Ancho incorrecto: '+type
        );

        check(
          image.naturalHeight===500,
          'Alto incorrecto: '+type
        );

        sampleCtx.clearRect(
          0,0,900,500
        );

        sampleCtx.drawImage(
          image,0,0
        );

        const pixels = sampleCtx.getImageData(
          0,0,900,500
        ).data;

        // Verificar las cuatro esquinas.

        const corners = [

          0,
          (900-1)*4,
          (500-1)*900*4,
          (900*500-1)*4

        ];

        for(const index of corners){

          check(

            pixels[index]===255 &&
            pixels[index+1]===255 &&
            pixels[index+2]===255 &&
            pixels[index+3]===255,

            'Fondo incorrecto: '+type

          );

        }

        let nonWhite = 0;
        let transparent = 0;

        for(let i=0;i<pixels.length;i+=4){

          if(pixels[i+3]!==255){

            transparent++;

          }

          if(

            pixels[i]<245 ||
            pixels[i+1]<245 ||
            pixels[i+2]<245

          ){

            nonWhite++;

          }

        }

        check(
          transparent===0,
          'Transparencia inesperada: '+type
        );

        check(
          nonWhite>1000,
          'Figura vacia: '+type
        );

        return nonWhite;

      }

      for(const [topic,models] of Object.entries(groups)){

        let topicRendered = 0;

        for(let i=0;i<models.length;i++){

          modelCount++;

          // 20 variantes de cada modelo.

          for(let j=0;j<20;j++){

            const z = models[i]();

            generated++;

            if(!z.hydrostaticsData){

              withoutFigures++;

              continue;

            }

            const {type,data} =
              z.hydrostaticsData;

            const before =
              JSON.stringify(z);

            try{

              check(
                M.has(type),
                'Renderizador faltante: '+type
              );

              const attached = M.attach(z);

              check(
                JSON.stringify(z)===before,
                'El ejercicio original fue modificado'
              );

              check(
                attached.q===z.q,
                'Enunciado modificado'
              );

              check(
                attached.r===z.r,
                'Respuesta modificada'
              );

              check(
                attached.s===z.s,
                'Solucion modificada'
              );

              check(

                JSON.stringify(attached.options)===
                JSON.stringify(z.options),

                'Opciones modificadas'

              );

              check(

                Array.isArray(attached.figures) &&
                attached.figures.length===1,

                'Estructura figures incorrecta'

              );

              const figure =
                attached.figures[0];

              check(
                figure.src===attached.image,
                'Imagen y figura incompatibles'
              );

              check(
                figure.width===65,
                'Ancho relativo incorrecto'
              );

              check(
                figure.align==='center',
                'Alineacion incorrecta'
              );

              check(
                figure.caption==='',
                'Caption inesperado'
              );

              check(

                JSON.stringify(
                  attached.hydrostaticsData
                )===JSON.stringify(
                  z.hydrostaticsData
                ),

                'Metadatos modificados'

              );

              await validatePNG(
                attached.image,type
              );

              if(!samples[type]){

                samples[type] =
                  attached.image;

              }

              rendered++;
              topicRendered++;

              used.add(type);

              counts[type] =
                (counts[type]||0)+1;

            }catch(error){

              throw new Error(

                topic+
                ' | Modelo '+(i+1)+
                ' | Figura '+type+
                ' | '+error.message+
                ' | Datos: '+JSON.stringify(data)

              );

            }

          }

        }

        topics.push({

          topic,
          models:models.length,
          rendered:topicRendered

        });

      }

      check(
        modelCount===122,
        'Cantidad incorrecta de modelos'
      );

      check(
        generated===2440,
        'Cantidad incorrecta de ejercicios'
      );

      check(
        rendered===1420,
        'Cantidad incorrecta de figuras'
      );

      check(
        withoutFigures===1020,
        'Cantidad incorrecta sin figuras'
      );

      check(
        used.size===29,
        'Cobertura grafica incompleta'
      );

      check(
        M.types().length===29,
        'Cantidad incorrecta de renderizadores'
      );

      return {

        modelCount,
        generated,
        rendered,
        withoutFigures,
        types:used.size,
        counts,
        topics,
        samples

      };

    });

    assert.equal(
      errors.length,0,
      errors.join('\n')
    );

    console.log('');
    console.log(
      '===== '+browserName.toUpperCase()+' ====='
    );

    for(const topic of result.topics){

      console.log(

        'OK | '+topic.topic+
        ' | '+topic.models+' modelos'+
        ' | '+topic.rendered+' PNG'

      );

    }

    console.log('');
    console.log('===== RENDERIZADORES =====');

    for(const [type,count] of Object.entries(result.counts)){

      console.log(
        'OK | '+type+' | '+count+' PNG'
      );

    }

    // Guardar muestras fuera del repositorio.

    const directory = path.join(
      '/tmp',
      'stem-hydrostatics-figures',
      browserName
    );

    fs.mkdirSync(
      directory,
      {recursive:true}
    );

    for(const [type,src] of Object.entries(result.samples)){

      const base64 = src.split(',')[1];

      fs.writeFileSync(

        path.join(directory,type+'.png'),

        Buffer.from(base64,'base64')

      );

    }

    console.log('');
    console.log('Modelos: '+result.modelCount);
    console.log('Ejercicios: '+result.generated);
    console.log('PNG validos: '+result.rendered);
    console.log('Sin figuras: '+result.withoutFigures);
    console.log('Renderizadores: '+result.types);
    console.log('Errores: '+errors.length);
    console.log('Muestras: '+directory);

    return result;

  }finally{

    await browser.close();

  }

}

(async()=>{

  let generated = 0;
  let rendered = 0;

  for(const name of ['chromium','webkit']){

    const result = await run(name);

    generated += result.generated;
    rendered += result.rendered;

  }

  assert.equal(generated,4880);
  assert.equal(rendered,2840);

  console.log('');
  console.log('===== RESULTADO GENERAL =====');
  console.log('Navegadores: 2');
  console.log('Ejercicios: '+generated);
  console.log('Imagenes PNG: '+rendered);
  console.log('Renderizadores por navegador: 29');

  console.log('');
  console.log('RENDERIZACION GRAFICA VALIDADA');

})().catch(error=>{

  console.error(error);
  process.exitCode = 1;

});
