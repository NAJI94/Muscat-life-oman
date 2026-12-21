import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/classic/main.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../classic.html', import.meta.url), 'utf8');

test('navigation minimap is mounted and updated during the game loop', () => {
  assert.match(html, /id="mini-map"/);
  assert.match(source, /function drawMiniMap\(/);
  assert.match(source, /updateMission\(dt\);updateDeliveryMission\(dt\);updateInteractionHint\(\);drawMiniMap\(\)/);
});

test('mission checkpoints are snapped to loaded road geometry', () => {
  assert.match(source, /function snapMissionStopsToRoads\(/);
  assert.match(source, /if\(roadCount\)snapMissionStopsToRoads\(\)/);
});

test('pedestrians react to nearby player vehicle position', () => {
  assert.match(source, /const dx=p\.x-car\.position\.x,dz=p\.z-car\.position\.z/);
});

test('save data restores vehicle occupancy and autosaves during play', () => {
  assert.match(source, /inCar,missionIndex,playerHealth/);
  assert.match(source, /inCar=Boolean\(data\.inCar\)/);
  assert.match(source, /autoSaveElapsed>=20/);
  assert.match(source, /addEventListener\('pagehide',\(\)=>saveGame\(false\)\)/);
});

test('mission checkpoints award credits and persist the balance', () => {
  assert.match(source, /credits\+=reward/);
  assert.match(source, /reward=missionIndex===missionStops\.length-1\?500:250/);
  assert.match(source, /credits,night,selectedVehicle/);
  assert.match(html, /id="credits"/);
});

test('day and night lighting updates ambient traffic and police vehicles', () => {
  assert.match(source, /function setWorldVehicleLights\(on\)/);
  assert.match(source, /trafficCars\.forEach\(state=>setVehicleLights\(state\.mesh,on\)\)/);
  assert.match(source, /policeUnits\.forEach\(unit=>setVehicleLights\(unit\.mesh,on\)\)/);
  assert.match(source, /night=!night;setWorldVehicleLights\(night\)/);
});

test('police pursuit escalates after collisions and can end with an arrest', () => {
  assert.match(source, /wantedLevel=Math\.min\(3,wantedLevel\+1\)/);
  assert.match(source, /function updatePolice\(dt\)/);
  assert.match(source, /const chaseSpeed= Math\.min\(19,9\+wantedLevel\*3\.4\)/);
  assert.match(source, /أوقفتك الشرطة/);
  assert.match(html, /id="wanted"/);
});

test('player vehicle evaluates nearby red junction signals before advancing', () => {
  assert.match(source, /function playerRedLightDistance\(position,direction\)/);
  assert.match(source, /junctionGreen\(junction,best\.segment\)/);
  assert.match(source, /redDistance=playerRedLightDistance\(car\.position,travelDirection\)/);
  assert.match(source, /if\(redDistance<3\.15\)speed=0/);
});

test('traffic selects connected road segments by directional continuity', () => {
  assert.match(source, /const incoming=segment\.b\.clone\(\)\.sub\(segment\.a\)\.normalize\(\)\.multiplyScalar\(state\.direction\)/);
  assert.match(source, /const continuity=incoming\.dot\(outgoing\)/);
  assert.match(source, /if\(score>bestScore\)\{bestScore=score;choice=candidate\}/);
});

test('repair bay charges virtual credits and prevents unaffordable repairs', () => {
  assert.match(source, /const repairCost=25/);
  assert.match(source, /if\(credits<repairCost\)/);
  assert.match(source, /credits-=repairCost;playerHealth=100/);
  assert.match(source, /المركبة لا تحتاج إلى إصلاح/);
});

test('garage requires virtual credits to purchase unowned vehicles', () => {
  assert.match(source, /const vehiclePrices=\[0,500,750,900,1000,850,1200\]/);
  assert.match(source, /let ownedVehicles=\[0\]/);
  assert.match(source, /if\(!owned\)/);
  assert.match(source, /if\(credits<price\)/);
  assert.match(source, /credits-=price;ownedVehicles\.push\(index\)/);
  assert.match(source, /ownedVehicles,deliveryState,x:player\.position\.x/);
  assert.match(source, /ownedVehicles=Array\.isArray\(data\.ownedVehicles\)/);
});

test('garage showroom lists ownership, prices, and supports selecting purchased vehicles', () => {
  assert.match(html, /id="garage-modal"/);
  assert.match(html, /id="garage-list"/);
  assert.match(html, /id="close-garage"/);
  assert.match(source, /function renderGarage\(\)/);
  assert.match(source, /selected\?'المركبة الحالية':owned\?'مملوكة لك'/);
  assert.match(source, /credits-=price;ownedVehicles\.push\(index\)/);
  assert.match(source, /applyVehicleChoice\(index,true\);renderGarage\(\)/);
  assert.match(source, /document\.querySelector\('#garage-modal'\)\.hidden=false/);
});

test('completed exploration route can be replayed without clearing vehicle ownership or credits', () => {
  assert.match(html, /id="restart-mission"/);
  assert.match(source, /document\.querySelector\('#restart-mission'\)\.hidden=false/);
  assert.match(source, /missionIndex=0;missionMarkers\.forEach/);
  assert.match(source, /saveGame\(false\);toast\('بدأت جولة استكشاف جديدة'\)/);
});

test('passenger delivery mission has pickup, drop-off, one-time reward, and saved state', () => {
  assert.match(html, /id="delivery-mission"/);
  assert.match(html, /id="delivery-status"/);
  assert.match(source, /let deliveryState='idle'/);
  assert.match(source, /deliveryState='pickup'/);
  assert.match(source, /deliveryState='dropoff'/);
  assert.match(source, /deliveryState='completed';credits\+=350/);
  assert.match(source, /version:5,ownedVehicles,deliveryState/);
  assert.match(source, /deliveryState=\['idle','pickup','dropoff','completed'\]\.includes\(data\.deliveryState\)/);
  assert.match(source, /updateDeliveryMission\(dt\)/);
});

test('nearby residents can be approached and spoken to on foot', () => {
  assert.match(source, /function nearestPedestrian\(\)/);
  assert.match(source, /function updateInteractionHint\(\)/);
  assert.match(source, /تحدث مع /);
  assert.match(source, /npc\.talks\[Math\.floor\(Math\.random\(\)\*npc\.talks\.length\)\]/);
  assert.match(source, /اقترب من أحد السكان للتحدث أو من السيارة للدخول/);
});
