'use strict';

const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

const playwright=require(
  process.env.PLAYWRIGHT_PATH || 'playwright'
);

const groups=[
  'densidad',
  'presion',
  'fluidos',
  'pascal',
  'arquimedes',
  'flotacion',
  'boyle'
];

const files=[

  'index.js',
  'hidrostatica-utils.js',
  'hidrostatica-parametros.js',

  ...groups.map(
    x=>'hidrostatica-parametros-'+x+'.js'
  ),

  'hidrostatica-personalizada.js',

  ...groups.map(
    x=>'hidrostatica-personalizada-'+x+'.js'
  ),

  'hidrostatica-figuras.js',
  'hidrostatica-figuras-presion.js',
  'hidrostatica-figuras-arquimedes.js',
  'hidrostatica-figuras-flotacion.js',
  'hidrostatica-figuras-boyle.js'

];

async function run(browserName){

  const browser=await playwright[browserName].launch({
    headless:true
  });

  try{

    const page=await browser.newPage();

    await page.goto('about:blank');

    for(const file of files){

      await page.addScriptTag({
        path:path.resolve('banks/physics',file)
      });

    }

    const report=await page.evaluate(async()=>{

      const P=window.STEMHydrostaticsParameters;
      const C=window.STEMHydrostaticsCustom;
      const F=window.STEMHydrostaticsFigures;

      const ensure=(condition,message)=>{

        if(!condition){
          throw new Error(message);
        }

      };

      ensure(P.models().length===86,'Motor incompleto');
      ensure(C.models().length===86,'Plantillas incompletas');

      let generated=0;
      let rendered=0;
      let withoutFigures=0;
      let checks=0;

      const samples={};
      const inventory={};

      // Semilla reproducible.

      let seed=321;

      function random(min,max){

        seed=(Math.imul(seed,1664525)+1013904223)>>>0;

        return min+(seed/4294967296)*(max-min);

      }

      function randomData(model){

        const d=P.defaults(model.id);

        for(const field of model.fields){

          if(field.key==='angle'){

            d.angle=random(0,90);

          }else if(field.key==='percent'){

            d.percent=random(1,100);

          }else{

            d[field.key]*=random(0.3,3);

          }

        }

        if(model.id==='oblique-up-pressure'){

          d.F=Math.min(d.F,d.m*9.8*0.95);

        }

        if(model.id==='gauge-pressure'){

          d.Pabs=d.Patm*random(0.1,3);

        }

        if(model.id==='absolute-gas-pressure'){

          d.Pg=d.Patm*random(-0.9,3);

        }

        if([

          'absolute-liquid-depth',
          'absolute-liquid-density'

        ].includes(model.id)){

          d.Pabs=d.Patm+random(100,500000);

        }

        if(

          model.id.startsWith('floating-') &&
          'rhoBody' in d

        ){

          d.rhoBody=d.rhoFluid*random(0.05,1);

        }

        if(model.id==='apparent-weight'){

          d.E=d.W*random(0.01,1);

        }

        if('W' in d && 'Wap' in d){

          d.Wap=d.W*random(0,0.99);

        }

        if(model.id==='bubble-initial-depth'){

          const h1=random(0,100);

          const P1=d.Patm+d.rho*9.8*h1;
          const P2=d.Patm+d.rho*9.8*d.h2;

          d.V2=d.V1*P1/P2;

        }

        if(model.id==='bubble-final-depth'){

          const h2=random(0,100);

          const P1=d.Patm+d.rho*9.8*d.h1;
          const P2=d.Patm+d.rho*9.8*h2;

          d.V2=d.V1*P1/P2;

        }

        return d;

      }

      async function inspectPNG(src,id){

        ensure(
          typeof src==='string' &&
          src.startsWith('data:image/png;base64,'),
          id+' | PNG invalido'
        );

        const img=new Image();

        img.src=src;

        await img.decode();

        ensure(
          img.naturalWidth===900,
          id+' | Ancho incorrecto'
        );

        ensure(
          img.naturalHeight===500,
          id+' | Alto incorrecto'
        );

        const canvas=document.createElement('canvas');

        canvas.width=900;
        canvas.height=500;

        const ctx=canvas.getContext('2d');

        ctx.drawImage(img,0,0);

        const pixels=ctx.getImageData(
          0,0,900,500
        ).data;

        let nonWhite=0;
        let transparent=0;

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

        ensure(
          transparent===0,
          id+' | Transparencia inesperada'
        );

        ensure(
          nonWhite>1000,
          id+' | Figura vacia'
        );

        for(const [x,y] of [

          [0,0],
          [899,0],
          [0,499],
          [899,499]

        ]){

          const p=ctx.getImageData(x,y,1,1).data;

          ensure(

            p[0]===255 &&
            p[1]===255 &&
            p[2]===255 &&
            p[3]===255,

            id+' | Esquina no blanca'

          );

          checks++;

        }

        checks+=5;

      }

      for(const model of P.models()){

        for(let i=0;i<20;i++){

          const data=i===0
            ? P.defaults(model.id)
            : randomData(model);

          const z=C.create(model.id,data);

          const original=JSON.stringify(z);

          generated++;

          if(!z.hydrostaticsData){

            withoutFigures++;

            continue;

          }

          const metadata=z.hydrostaticsData;

          ensure(
            F.has(metadata.type),
            model.id+' | Renderizador inexistente'
          );

          const item=F.attach(z);

          ensure(
            JSON.stringify(z)===original,
            model.id+' | Ejercicio original modificado'
          );

          ensure(
            item.q===z.q &&
            item.r===z.r &&
            item.s===z.s,
            model.id+' | Contenido alterado'
          );

          ensure(
            JSON.stringify(item.options)===
            JSON.stringify(z.options),
            model.id+' | Alternativas alteradas'
          );

          ensure(
            JSON.stringify(item.hydrostaticsParameters)===
            JSON.stringify(z.hydrostaticsParameters),
            model.id+' | Parametros alterados'
          );

          ensure(
            Array.isArray(item.figures) &&
            item.figures.length===1,
            model.id+' | Cantidad incorrecta de figuras'
          );

          ensure(
            item.figures[0].src===item.image,
            model.id+' | Imagen inconsistente'
          );

          ensure(
            item.figures[0].width===65,
            model.id+' | Ancho de impresion incorrecto'
          );

          ensure(
            item.figures[0].align==='center',
            model.id+' | Alineacion incorrecta'
          );

          checks+=9;

          await inspectPNG(item.image,model.id);

          rendered++;

          inventory[metadata.type]=
            (inventory[metadata.type]||0)+1;

          if(i===0){

            samples[model.id]=item.image;

          }

        }

      }

      return {

        generated,
        rendered,
        withoutFigures,
        checks,
        inventory,
        samples

      };

    });

    assert.equal(report.generated,1720);
    assert.equal(report.rendered,1240);
    assert.equal(report.withoutFigures,480);

    const output=path.join(
      '/tmp/stem-hydrostatics-custom-figures',
      browserName
    );

    fs.mkdirSync(output,{recursive:true});

    for(const [id,src] of Object.entries(
      report.samples
    )){

      fs.writeFileSync(

        path.join(output,id+'.png'),

        Buffer.from(
          src.split(',')[1],
          'base64'
        )

      );

    }

    console.log('\n===== '+browserName.toUpperCase()+' =====');

    console.table(

      Object.entries(report.inventory).map(
        ([type,count])=>({
          renderizador:type,
          imagenes:count
        })
      )

    );

    console.log('Ejercicios:',report.generated);
    console.log('Imagenes PNG:',report.rendered);
    console.log('Sin figura:',report.withoutFigures);
    console.log('Comprobaciones:',report.checks);
    console.log('Muestras:',Object.keys(report.samples).length);
    console.log('Directorio:',output);
    console.log('Errores: 0');

    return report;

  }finally{

    await browser.close();

  }

}

(async()=>{

  const chromium=await run('chromium');
  const webkit=await run('webkit');

  console.log('\n===== RESULTADO GLOBAL =====');

  console.log(
    'Ejercicios:',
    chromium.generated+webkit.generated
  );

  console.log(
    'Imagenes PNG:',
    chromium.rendered+webkit.rendered
  );

  console.log(
    'Comprobaciones:',
    chromium.checks+webkit.checks
  );

  console.log('Errores: 0');

  console.log(
    'RENDERIZACION PERSONALIZADA VALIDADA'
  );

})().catch(error=>{

  console.error(error);

  process.exitCode=1;

});
