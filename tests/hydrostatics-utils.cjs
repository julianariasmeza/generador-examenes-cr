'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

global.window = global;

function load(file) {
  vm.runInThisContext(
    fs.readFileSync(file, 'utf8'),
    {filename:file}
  );
}

load('banks/physics/index.js');
load('banks/physics/hidrostatica-utils.js');

const H = window.STEMHydrostaticsBank;
const F = H.formulas;
const G = H.geometry;

let checks = 0;

function near(actual, expected) {

  assert.ok(Number.isFinite(actual));

  const tolerance =
    1e-9 * Math.max(1, Math.abs(expected));

  assert.ok(
    Math.abs(actual-expected) <= tolerance,
    `Esperado ${expected}; obtenido ${actual}`
  );

  checks++;

}

function equal(actual, expected) {
  assert.equal(actual,expected);
  checks++;
}

function rejects(fn) {
  assert.throws(fn);
  checks++;
}

function section(name,fn) {

  const before = checks;

  fn();

  console.log(
    'OK | '+name+' | '+
    (checks-before)+' comprobaciones'
  );

}

section('Constantes fisicas',()=>{

  equal(H.g,9.8);
  equal(H.water,1000);
  equal(H.atmosphere,101325);

});

section('Conversiones de unidades',()=>{

  near(H.convert(450,'mass','g','kg'),0.45);
  near(H.convert(25,'length','cm','m'),0.25);
  near(H.convert(150,'area','cm²','m²'),0.015);
  near(H.convert(250,'volume','cm³','m³'),0.00025);
  near(H.convert(3,'volume','L','m³'),0.003);
  near(H.convert(0.85,'density','g/cm³','kg/m³'),850);
  near(H.convert(2,'pressure','atm','Pa'),202650);
  near(H.convert(45000,'pressure','Pa','kPa'),45);
  near(H.convert(2.4,'pressure','N/cm²','Pa'),24000);

});

section('Geometria',()=>{

  near(G.square(0.4),0.16);
  near(G.rectangle(5,2),10);
  near(G.circle(2),4*Math.PI);
  near(G.cube(3),27);
  near(G.prism(5,2,3),30);
  near(G.sphere(0.85),4*Math.PI*0.85**3/3);
  near(G.cylinder(2,5),20*Math.PI);

});

section('Densidad',()=>{

  near(F.density(0.45,0.00015),3000);
  near(F.density(8.4,0.003),2800);
  near(F.mass(920,0.025),23);
  near(F.volume(13.5,2700),0.005);
  near(F.mass(8960,0.00025),2.24);
  near(F.volume(3.6,1200),0.003);

});

section('Presion en solidos',()=>{

  near(F.pressure(800,0.4),2000);
  near(F.pressure(1500,0.025),60000);
  near(F.force(45000,0.12),5400);
  near(F.area(2400,30000),0.08);
  near(F.pressure(F.weight(25),0.5),490);
  near(F.pressure(F.weight(12),10),11.76);
  near(F.perpendicularForce(120,30),60);
  near(F.perpendicularForce(120,0),0);
  near(F.perpendicularForce(120,90),120);

});

section('Presion hidrostatica',()=>{

  near(F.hydrostatic(1000,3),29400);
  near(F.hydrostatic(1000,8),78400);
  near(F.hydrostatic(920,5),45080);
  near(F.depth(49000,1000),5);
  near(F.fluidDensity(23520,3),800);
  near(F.hydrostatic(1030,45),454230);
  near(F.depth(55860,950),6);
  near(F.hydrostatic(1000,0),0);

});

section('Presion absoluta y manometrica',()=>{

  near(F.absolutePressure(1000,5),150325);
  near(F.absolutePressure(1000,12),218925);
  near(F.absoluteDepth(160125,1000),6);
  near(F.hydrostatic(920,6),54096);
  near(F.absolutePressure(920,6),155421);
  near(F.gaugePressure(155421),54096);
  near(F.absolutePressure(1000,0),101325);
  near(F.gaugePressure(90000),-11325);

});

section('Principio de Pascal',()=>{

  near(F.pascalForce(150,0.02,0.4),3000);
  near(F.pascalForce(6000,0.3,0.015),300);
  near(F.pascalForce(200,0.025,0.5),4000);
  near(F.pascalArea(300,0.02,12000),0.8);
  near(F.pascalForce(14700,0.5,0.01),294);
  near(F.pascalForce(180,25,500),3600);
  near(F.pascalArea(9000,0.6,225),0.015);
  near(F.hydraulicDisplacement(1,0.8,8),0.1);

});

section('Principio de Arquimedes',()=>{

  near(F.buoyancy(1000,0.005),49);
  near(F.buoyancy(1000,0.012),117.6);
  near(F.buoyancy(920,0.004),36.064);
  near(F.displacedVolume(147,1000),0.015);
  near(F.floatingVolume(20,1000),0.02);
  near(F.apparentWeight(10,1000,0.003),68.6);
  near(F.apparentWeight(6,850,0.004),25.48);
  near(F.buoyancyDensity(58.8,0.006),1000);
  near(F.submergedFraction(500,1000),0.5);
  near(F.netVerticalForce(18,1000,0.015),-29.4);
  near(F.netVerticalForce(2,1000,0.003),9.8);
  near(F.netVerticalForce(5,1000,0.005),0);
  near(F.apparentWeight(5,1000,0.005),0);

});

section('Ley de Boyle',()=>{

  near(F.boyleVolume(2,8,4),4);
  near(F.boylePressure(1.5,12,6),3);
  near(F.boylePressure(120000,0.03,0.018),200000);
  near(F.boyleVolume(3,5,1.2),12.5);
  near(F.boylePressure(250,4,10),100);
  near(F.boyleVolume(180,750,300),450);
  near(F.boyleVolume(400,2.5,160),6.25);
  near(F.boylePressure(200000,0.015,0.006),500000);
  near(F.bubbleVolume(4,1000,10),4*199325/101325);
  near(F.bubbleVolume(6,1030,25),6*353675/101325);
  near(F.bubbleVolume(6,1000,0),6);

});

section('Restricciones fisicas',()=>{

  rejects(()=>F.density(10,0));
  rejects(()=>F.density(-10,2));
  rejects(()=>F.mass(-1000,2));
  rejects(()=>F.pressure(100,0));
  rejects(()=>F.pressure(-100,2));
  rejects(()=>F.hydrostatic(1000,-5));
  rejects(()=>F.absolutePressure(1000,2,0));
  rejects(()=>F.absoluteDepth(90000,1000));
  rejects(()=>F.perpendicularForce(100,120));
  rejects(()=>F.pascalForce(100,0,2));
  rejects(()=>F.submergedFraction(1200,1000));
  rejects(()=>F.apparentWeight(2,1000,0.01));
  rejects(()=>F.boylePressure(100,2,0));
  rejects(()=>F.boyleVolume(-100,2,4));
  rejects(()=>F.bubbleVolume(2,1000,-1));
  rejects(()=>H.convert(1,'volume','kg','L'));
  rejects(()=>H.convert(1,'invalid','m','cm'));
  rejects(()=>H.convert(1,'mass','toString','kg'));
  rejects(()=>H.f(Infinity));
  rejects(()=>H.f(NaN));
  rejects(()=>G.sphere(-1));

});

section('Formato numerico',()=>{

  equal(H.f(0),'0');
  equal(H.f(12.345),'12,35');
  equal(H.f(-12.345),'-12,35');
  equal(H.f(0.00025),'2,5 × 10⁻⁴');
  equal(H.f(2500000),'2,5 × 10⁶');

});

section('Pruebas numericas sistematicas',()=>{

  for(let i=1;i<=1000;i++){

    const m = i/10;
    const V = (i+5)/10000;
    const rho = 500+i;
    const h = i/20;
    const A = (i+1)/100;
    const force = i*5;
    const P = i*1000;
    const angle = i%91;

    near(F.density(m,V),m/V);
    near(F.mass(rho,V),rho*V);
    near(F.volume(m,rho),m/rho);
    near(F.weight(m),m*9.8);

    near(F.pressure(force,A),force/A);
    near(F.force(P,A),P*A);
    near(F.area(force,P),force/P);

    near(
      F.perpendicularForce(force,angle),
      force*Math.sin(angle*Math.PI/180)
    );

    near(F.hydrostatic(rho,h),rho*9.8*h);
    near(F.depth(P,rho),P/(rho*9.8));
    near(F.fluidDensity(P,h),P/(9.8*h));

    near(
      F.absolutePressure(rho,h),
      101325+rho*9.8*h
    );

    near(
      F.absoluteDepth(101325+rho*9.8*h,rho),
      h
    );

    near(F.pascalForce(force,A,A*5),force*5);
    near(F.pascalArea(force,A,force*5),A*5);
    near(F.hydraulicDisplacement(A,h,A*5),h/5);

    near(F.buoyancy(rho,V),rho*9.8*V);
    near(F.displacedVolume(force,rho),force/(rho*9.8));
    near(F.buoyancyDensity(force,V),force/(9.8*V));
    near(F.floatingVolume(m,rho),m/rho);
    near(F.submergedFraction(rho/2,rho),0.5);

    near(
      F.apparentWeight(rho*V*2,rho,V),
      rho*V*9.8
    );

    near(
      F.netVerticalForce(m,rho,V),
      (rho*V-m)*9.8
    );

    near(F.boylePressure(P,V,V/2),2*P);
    near(F.boyleVolume(P,V,P*2),V/2);

    near(
      F.bubbleVolume(V,rho,h),
      V*(1+rho*9.8*h/101325)
    );

  }

});

section('Generacion de alternativas',()=>{

  function verify(z){

    equal(z.options.length,4);
    equal(new Set(z.options).size,4);
    equal(z.options.includes(z.r),true);
    equal(z.s.endsWith(z.r),true);

    assert.ok(
      z.options.every(o=>!/(NaN|Infinity)/.test(o))
    );

    checks++;

  }

  for(let i=1;i<=1000;i++){

    verify(H.numeric(
      'Determine la presion.',
      i*15.73,
      'Pa',
      'P = F/A'
    ));

    verify(H.numeric(
      'Determine el volumen.',
      i/1000000,
      'm³',
      'V = m/ρ'
    ));

    verify(H.numeric(
      'Determine la fuerza resultante.',
      -i/10,
      'N',
      'FR = E − W',
      [],
      {signed:true}
    ));

    verify(H.numeric(
      'Determine el porcentaje sumergido.',
      i%101,
      '%',
      '100 Vs/V'
    ));

  }

  verify(H.numeric(
    'Determine la fuerza resultante.',
    0,
    'N',
    'FR = E − W',
    [],
    {signed:true}
  ));

});

console.log('');
console.log('TOTAL: '+checks+' comprobaciones');
console.log('MOTOR DE HIDROSTATICA VALIDADO');
