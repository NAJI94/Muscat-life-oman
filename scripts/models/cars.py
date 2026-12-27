import json,sys,re,ctypes,numpy as np,struct,os
from scipy.spatial import cKDTree
L=ctypes.CDLL('/home/claude/m/qem.so');L.simplify.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_double,ctypes.c_void_p]
D='/home/claude/cars/'
# yaw: turns the file's nose to +z. len: real length. rules: material name -> part (first match), tyre: material(s) that give the wheel centres
def R(*a):return [(re.compile(p,re.I),r) for p,r in a]
CARS={
'p930':dict(front=1,red=1,yaw=0,len=4.29,W=1.775,tyre='930_tire',drop=[74],rules=R(('wunder|material_0|coat','-'),('^paint','paint'),('glass','glass'),('refraction','lens'),('lights','lamp'),('rim|tire','wheel'),('chrome','chr'),('plate','plate'),('.','det'))),
'gclass':dict(yaw=0,len=4.87,W=1.98,tyre='M19$|M20$',rules=R(('M0$','paint'),('M4$','glass'),('M11$','-'),('M14|M15|M16','front'),('M5$|M6$','rear'),('M19|M20|M21','wheel'),('M22','wheel'),('M12|M13|M8$','chr'),('M23','plate'),('.','det'))),
'hilux':dict(yaw=0,len=5.33,W=1.9,tyre='M31$|M32$',rules=R(('M18$','paint'),('M7$','glass'),('M4$','-'),('M9$','front'),('M44|M43','rear'),('M31|M32|M35|M36|M37','wheel'),('M1$|M2$|M42','chr'),('M50','plate'),('M2[0-9]|M10|M1[1-7]|M3$|M40|M19|M0$','int'),('M49|M52|M46|M39','-'),('.','det'))),
'camry':dict(set={28:'glass'},py=(.42,.76),yaw=-90,len=4.92,W=1.84,tyre='^tire',rules=R(('RGLASS2|EGLASS','rear'),('LED|LWD','front'),('LENS_GLASS1','-'),('SIGNALS','det'),('PAINT','paint'),('MIRROR|CHROME','chr'),('chror|ROTOR|INNER|^tire','wheel'),('RVGLASS','det'),('.','det'))),
'lcgr':dict(py=(.62,1.0),drop=[27,28,29,30],yaw=180,len=4.98,W=1.98,tyre='^toyo',rules=R(('^acc_','-'),('body_paint','paint'),('glasss$','glass'),('glasss_dark','det'),('wire_204','-'),('white_Light|lens_head','front'),('lens_tail|Red_Light','rear'),('mirror|Iron|chrome','chr'),('.','det'))),
'f40':dict(py=(.3,.42),dim=.55,yaw=0,len=4.36,W=1.97,tyre='Scene_-_Root.002',rules=R(('^material$','paint'),('GridD','-'),('Window|Glass$','glass'),('Glass.001','det'),('brakelight','rear'),('headlight|Vehiclelight','front'),('Rrims|Scene_','wheel'),('Chrome','chr'),('Cockpit|Display|Skin|gauges|Tapp|Pedali|Strelki|Mechanics','int'),('.','det'))),
'turbos':dict(red=1,py=(.31,.5),yaw=-90,len=4.535,W=1.9,squash=1,tyre='^tires',rules=R(('body_main','paint'),('PaletteMaterial009','rear'),('PaletteMaterial008|010','glass'),('tires|Discs|rim_','wheel'),('chrom','chr'),('_int|leather|belts|uphol|rug|dynamics|carbon_int|seam','int'),('number_plate','-'),('.','det'))),
'civic':dict(pz=.045,cyl=1,py=(.4,.62),yaw=0,len=4.68,W=1.8,tyre='^tire$',rules=R(('^paint','paint'),('^window','glass'),('^lamp','lamp'),('trans|ACC__','-'),('tire|discbrake','wheel'),('^chrome$|chromeGrille|chrome.001','chr'),('blackBody2','-'),('.','det'))),
'corolla':dict(wh=(1.3876,-1.3029,.318,.655,.868),cyl=1,red=1,py=(.42,.62),yaw=180,len=4.63,W=1.78,tyre='^F3_',rules=R(('F1_','paint'),('F4_','glass'),('F6_','rear'),('F7_','lamp'),('F8_','det'),('F5_','chr'),('F0_|F2_','-'),('.','det'))),
'eclass':dict(yaw=180,len=4.88,W=1.85,py=(.42,.72),tyre='mat_tires',rules=R(('mat_body','paint'),('mat_glass','glass'),('mat_lights_glass$','-'),('mat_lights_glass2','rear'),('mat_lights$','lamp'),('wheels|tires|brakes','wheel'),('chrome','chr'),('salon|leather|inside','int'),('.','det'))),
'a5':dict(yaw=0,len=4.76,W=1.85,py=(.44,.72),tyre='Tires',rules=R(('Ibis_White','paint'),('WindowsTrims','det'),('Line_Windows','glass'),('HeadLightsGlass|BrakeLightsGlass|Blue|^material$','-'),('DRLs','lamp'),('DarkRed|RedMain|Reflectors|Red1','rear'),('Rims|Tires|Brake|Calipers|RedBadges','wheel'),('Chrome|Mirrors|lambert1','chr'),('Interior','int'),('.','det'))),
'fj':dict(cyl=1,red=1,yaw=180,len=4.67,W=1.91,py=(.62,.86),tyre='^M19_',rules=R(('M6_','paint'),('M21_','glass'),('M9_','lamp'),('M17_','rear'),('M8_','chr'),('M0_|M1_|M2_|M3_|M15_','-'),('M18_|M5_','wheel'),('M12_|M10_|M11_|M22_|M16_','int'),('M14_','chr'),('.','det'))),
'x5':dict(cyl=1,red=1,yaw=0,len=4.94,W=2.0,py=(.52,.86),tyre='^Tire$',rules=R(('CarPaint','paint'),('^Glass$|top_glass','glass'),('Glass_2|L_glass','-'),('red_glass','rear'),('light_mat|light_emiss|lambert9SG|lambert10SG','lamp'),('rim_|Tire|caliper|disk','wheel'),('chrome|metal_light','chr'),('lambert2|inner_plastic','int'),('Color_M08','-'),('.','det'))),
'creta':dict(cyl=1,yaw=0,len=4.32,W=1.79,py=(.5,.8),tyre='TireBlack',rules=R(('carpaint','paint'),('Windows','glass'),('light_chrome','det'),('GrilleChrome','det'),('^light$|Redglass','rear'),('orange','-'),('Tire|D_Metal|wheel_Emb','wheel'),('Chrome','chr'),('LicensePlate','-'),('leth|interior|Brown|int_|int1|costura|speaker|floor|display|icons|pedal|seatbelt|roof','int'),('.','det'))),
'raptor':dict(drop=[27,28,29,30],red=1,yaw=180,len=5.83,W=2.2,py=(.86,1.0),tyre='^tire$',rules=R(('^acc_','-'),('paint','paint'),('^Window$','glass'),('Light_glass|dummy','-'),('lens_head','front'),('lens_tail','rear'),('^Light$','lamp'),('tire|Breaks|Rim_T|^material$','wheel'),('_Int|INT_|INTcloth|costuras|Cabin|Int_T|Caarb|Dashb|^Raptorgrid_a','int'),('mirror|METAL_ENG','chr'),('ENG_|Exhaust$','det'),('.','det'))),
'amggt':dict(front=1,yaw=0,len=4.55,W=1.94,py=(.42,.62),tyre='tire-low',rules=R(('ML_PAINT','paint'),('Glass_ext','glass'),('glass.headlights|Glass_-_Clear_-_Ridged','-'),('Glass_-_Red','rear'),('Light_Bulb|Clear_-_Bumps|Headlight_Metal','front'),('Alu_ext.003|Brake|tire|Calipers|Rough_0.003|material_0','wheel'),('Chrome$|Alu_ext$','chr'),('int_matt|Leather|Momo|Rough_0.2|Rubber|Alu_int','int'),('.','det'))),
'gt500':dict(yaw=0,len=4.8,W=1.96,py=(.36,.78),tyre='^tire$',rules=R(('carpaint','paint'),('tinted','glass'),('^light$','front'),('rearlight','rear'),('orange','-'),('tire|plate|lambert1|brake','wheel'),('mirror','chr'),('leather|seat|roll','int'),('.','det'))),
'c8':dict(yaw=180,len=4.63,W=1.93,py=(.3,.6),tyre='Tire_',rules=R(('Body_Color','paint'),('Windshield$','glass'),('Other_Gl|Engine_View','glass'),('^Lights$','rear'),('Headlights|Day_L','lamp'),('License','-'),('Tire|Brake|^material$|Misc_2','wheel'),('Chrome|Mirror|^Alumin','chr'),('Interior|Seats|Carpet|Gauges|Badge$|supergt','int'),('.','det'))),
'supra':dict(yaw=0,len=4.51,W=1.81,py=(.42,.66),tyre='TIRE',rules=R(('CAR_PAINT','paint'),('WINDOWS','glass'),('LIGHT_GLASS','-'),('TURNSIGNAL|MAIN_LIGHT|REVERSE|HEADLIGHT_BASE_CHROME','lamp'),('BRAKE_LIGHT','rear'),('TIRE|RIM|BRAKES','wheel'),('CHROME|MIRROR|EMBLEM','chr'),('.','det'))),
'r34':dict(yaw=0,len=4.6,W=1.785,py=(.36,.68),tyre='Material.010',rules=R(('Material.001','paint'),('Material.006','glass'),('Material$','-'),('Material.012|Material.010','wheel'),('Material.009','rear'),('Material.005|Material.011','lamp'),('Material.004|Material.032','chr'),('.','det'))),
'r8':dict(yaw=0,len=4.6,W=2.1,py=(.42,.62),tyre='^tire',rules=R(('^body','paint'),('^glass','glass'),('red_l','rear'),('white_l','front'),('tire|^material$|calipers','wheel'),('chrome','chr'),('license','-'),('.','det'))),
'chall':dict(yaw=0,len=5.02,W=1.96,py=(.5,.84),tyre='^Tire',rules=R(('Carosserie','paint'),('Material.001','glass'),('Glace|Material.015','-'),('visse|plaquette|Material.009|RIMS|Tire|^Material$|Material.012','wheel'),('Material.003|Light_RED','front'),('Material.006|Material.004','rear'),('Miror|Chrom','chr'),('.','det'))),
'sprinter':dict(cyl=1,yaw=0,len=5.9,W=1.99,py=(.62,.9),tyre='^material$',rules=R(('Carrosserie','paint'),('Vitre','glass'),('Phare','front'),('^material$','wheel'),('Interr','int'),('Porte_2','-'),('.','det'))),
}
# the ItaStudio set carries the part in the material name; nose at -x
for _k,_L,_W,_o in [('a7',4.97,1.91,{}),('model3',4.69,1.85,{}),('taycan',4.96,1.97,{}),('eqe',4.96,1.91,{}),('zeekr-7x',4.83,1.93,{}),('zeekr-x',4.45,1.84,{}),('haval-dog',4.70,1.95,{}),('g70',4.69,1.85,{}),('e63-wagon',5.0,1.91,{}),('cayman',4.37,1.8,{}),('s90',4.96,1.88,{}),('db11',4.75,1.95,{}),('mclaren-720s',4.54,1.93,{}),('huracan',4.46,1.92,{}),('amg',4.55,2.0,{}),('evo',4.49,1.77,{}),('rx7',4.29,1.76,dict(tyre='__wheel')),('nsx',4.43,1.81,{}),('celica',4.42,1.75,{}),('legacy-bl',4.70,1.73,{})]:
    if _k in('s90','taycan','haval-dog'):_o['red']=1
    CARS['i_'+_k]=dict(tyre=_o.pop('tyre','^rubber|tyre|TIREEE|toyo|Tyres'),cyl=1,yaw=90,len=_L,W=_W,rules=R(('^paint','paint'),('^glass','glass'),('^lens','-'),('^rear|^red','rear'),('^light','front'),('^rubber|^rim|^brake|__wheel','wheel'),('nterie|seat|leather|dash|steer|siege|cloth|carpet|alcantara|nappa|neishi|INT_|Int[A-Z]|headliner|DoorPanel|salon','int'),('^chrome','chr'),('chepai|plate|plaq','-'),('.','det')),**_o)
CARS.update({
'r_amg_c63':dict(cyl=1,yaw=-90,len=4.73,W=1.8,tyre='^tyre',rules=R(('^paint$|^material_0|matte_colors','paint'),('^Glass','glass'),('tail_lamp|Material.005|Material.007','rear'),('reflector|head_lamp','front'),('tyre|alloy','wheel'),('interior|Material.008|Material.003|Material.012','int'),('chrome','chr'),('.','det'))),
'r_aventador_svj':dict(cyl=1,yaw=-90,len=4.94,W=2.1,tyre='Tyre rubber',rules=R(('CARROSS','paint'),('^GLASS','glass'),('tail_lamp','rear'),('head_lamp|LightEmissive','front'),('GlassWhite|GlassOrange','-'),('Tyre|alloy|barrel|Brake','wheel'),('^int','int'),('Chrome|Aluminum','chr'),('.','det'))),
'r_bmw_m3_e46':dict(cyl=1,yaw=-90,len=4.49,W=1.78,tyre='tire-low',rules=R(('paint_body','paint'),('Glass_ext','glass'),('tail_lamp','rear'),('head_lamp$|Headlamp','front'),('Glass_','-'),('tire|Brake|Calipers|BrushedElongate','wheel'),('Leather|Momo|Black_-_Rough','int'),('Alu_ext|Chrome','chr'),('.','det'))),
'r_hellcat':dict(cyl=1,yaw=-90,len=5.03,W=1.97,tyre='^Tire',rules=R(('^Body','paint'),('^Window','glass'),('^Clear','-'),('tail_lamp|emissionRed','rear'),('head_lamp','front'),('Tire|^Wheel|Material.032|1_car_paint|Material.004|Material.003','wheel'),('Chrome|DODGE','chr'),('.','det'))),
'r_pagani_zonda':dict(cyl=1,yaw=-90,len=4.44,W=1.9,tyre='^Tire',rules=R(('Glossy_Carbon','paint'),('Glossy_Black','glass'),('tail_lamp','rear'),('head_lamp|White','front'),('Tire|Disk|Caliper|Shiny','wheel'),('.','det'))),
'r_lexus_lfa':dict(cyl=1,yaw=-90,len=4.5,W=1.9,tyre='tire_rubber',rules=R(('paint_body','paint'),('window_glass','glass'),('lens_clear|license|mask','-'),('tail_lamp|lens_red|rear_refl','rear'),('head_lamp|headlights_mir','front'),('orange|revers','det'),('tire|rims|brake|logo_wheels','wheel'),('Chrome','chr'),('','det'))),
'r_subaru_sti':dict(cyl=1,yaw=-90,len=4.47,W=1.74,tyre='^Tire',rules=R(('Car_Paint','paint'),('^Window','glass'),('^Clear|Turn','-'),('tail_lamp','rear'),('head_lamp','front'),('Tire|material_20','wheel'),('Chrome|Exhaust','chr'),('.','det'))),
'r_twin_turbo_i6':dict(cyl=1,yaw=-90,len=4.67,W=1.87,tyre='gum_017',rules=R(('paint_body','paint'),('d_glass','glass'),('o_glass|glass_001','-'),('tail_lamp|010.004','rear'),('head_lamp','front'),('gum_001|gum_017|gum_018|gum_019|silver_00[23]|black_m_003|gold','wheel'),('Material.007','chr'),('gum_005|chrome_010$|black_m_005','int'),('.','det'))),
})
CARS.update({
'xc60':dict(gd=1.12,gx=.62,front=1,red=1,cyl=1,yaw=0,len=4.69,W=1.9,py=(.45,.95),tyre='Carro_Pneu',rules=R(('Pintura','paint'),('Vidros2$','glass'),('Metal_Farol|Refletor','lamp'),('Vermelho','rear'),('Pneu|Roda_1|Metal_Preto|Disco','wheel'),('Interno|Painel|Vidros2_1|Carro_Roda$','int'),('Cromado|Espelhos','chr'),('.','det'))),
'innova':dict(gd=1.0,tk=1,front=1,cyl=1,yaw=0,len=4.76,W=1.85,py=(.45,.95),tyre='shader7[12]$',rules=R(('shader53$','paint'),('shader54$','glass'),('shader(63|73)$','lamp'),('shader(65|66|69)$','rear'),('shader(59|70|71|72)$','wheel'),('shader(61|57|75)$','chr'),('shader(76|67)$','-'),('shader(55|60|62|64|7)$','det'),('.','int'))),
'maybach':dict(gd=1.1,wh=(1.818,-1.4985,.367,.69,.94),front=1,red=1,cyl=1,yaw=90,len=5.47,W=1.92,py=(.42,.88),tyre='Car_plastic_dark',rules=R(('With_Flakes','paint'),('^Glass$','glass'),('Red_car|Material.001|Material_2125663089|Material_2125663074','rear'),('Car_Paint.001|Material_2125663076|Material_2125663081','lamp'),('Material_212566309[23]|Material.006','wheel'),('Material.00[45]','-'),('^Car_Paint$|^Car_paint$|Material_2125663085','det'),('chrome','chr'),('.','det'))),
'gle':dict(cyl=1,yaw=90,len=4.94,W=2.0,py=(.5,.72),tyre='^Rubber_Rough$',rules=R(('^BODY','paint'),('glass_base','glass'),('glass_headlight','-'),('^blue|Material_2125793676','front'),('red_plastic','rear'),('Rubber|black222|black.001|Iron|^grey$|black.002','wheel'),('mirror|logo','chr'),('Material_2125771229|Material_2125789570','int'),('.','det'))),
'fh750':dict(whole=1,big=1.35,cyl=0,yaw=0,len=5.95,W=2.3,py=(.62,.62),pz=0,tyre='^tire',rules=R(('Plane.035|matte.001|matte.003','-'),('^paint$','paint'),('^glass','glass'),('^lights','lamp'),('red_glass|matte.002','rear'),('^tire','wheel'),('chrome','chr'),('.','det'))),
'crown':dict(front=1,hub=.6,cyl=1,red=1,yaw=0,len=4.84,W=1.7,py=(.42,.78),tyre='^Wheel$',rules=R(('^Paint$','paint'),('^Windshield','glass'),('^Headlight|Blinker.001|Fog','front'),('Taill|Tailing|StopBack','rear'),('^Blinker$|License','-'),('^Wheel$','wheel'),('Chrome|Mirror|Material.001|Logo','chr'),('Seats|Carpet|Dash|Air|Wood|Steering|^Black$|material_0','int'),('.','det'))),
'lc':dict(front=1,gd=1.2,cyl=1,yaw=0,len=4.99,W=1.98,py=(.55,.86),tyre='^Tire$',rules=R(('Metallic_1','glass'),('Black_plastic_PL|Metal_Black_Dixon','paint'),('HeadlightGlass|Glass.001','-'),('Headlight$|^Signal|^material$','front'),('BrakeLight|RedChrome|RedGlass|Taillight','rear'),('Glass_Without','-'),('Tire|Metallic_0|Brake|Patterned','wheel'),('Interior|Wood|Screen|gem_stone','int'),('Chrome2|^Metallic$|Regular','chr'),('.','det'))),
'ghost':dict(cyl=1,red=0,yaw=0,len=5.55,W=2.15,py=(.4,.78),tyre='caw_tyre',rules=R(('^Car_Paint|car_body333','paint'),('car_glass','glass'),('^light$','lamp'),('caw_tyre|srew|brak|weel_r','wheel'),('interior|seat|stearing|digital|__mir','int'),('Stainless|outterior|mirror_12|logo|grill$','chr'),('.','det'))),
'phantom':dict(gd=1.05,wh=(1.618,-1.255,.303,.52,.755),front=1,cyl=1,yaw=90,len=5.98,W=2.02,py=(.4,.8),tyre='Material.007',rules=R(('Material.002','paint'),('Material.004','chr'),('Material.001','glass'),('Material.005|Material.008|Material.010','lamp'),('.','det'))),
'passat':dict(cyl=1,yaw=0,len=4.7,W=1.75,py=(.42,.8),tyre='^tyre',rules=R(('^paint','paint'),('^glass','glass'),('headlight_cover|^lens','-'),('headlight|relfector','lamp'),('rearlight','rear'),('sidemarker|plate','-'),('^tyre|^material$','wheel'),('interior','int'),('chrome|mirror','chr'),('.','det'))),
'e190':dict(cyl=1,red=1,yaw=0,len=4.54,W=1.7,py=(.4,.66),tyre='^Tyre',rules=R(('Car_body_color','paint'),('Car_Windows_All$|Car_headlight_glass','glass'),('head_light|Car_Windows_All_black','front'),('turn_light|glass_orange','det'),('Car_backlight_glass','rear'),('Tyre|material_43|material_45|rotor|caliper','wheel'),('chrome|metal|emblem|Mirror','chr'),('intl|reflector|cloth|^plastic|leather|badd|tett|INT_|wood|gauge|mottled|^material$|material_33|^badge','int'),('.','det'))),
'octavia':dict(gd=.95,front=1,cyl=1,yaw=0,len=4.57,W=1.77,py=(.42,.8),tyre='^gum3',rules=R(('car_paint','paint'),('^glass','glass'),('r_glass|red_l|7___','rear'),('^gum0','front'),('gum3|silver0','wheel'),('chrome|^logo','chr'),('dash|st_wheel|silver$|gum1|guma','int'),('.','det'))),
'a4':dict(cyl=1,yaw=0,len=4.55,W=1.77,py=(.42,.78),tyre='^tyre',rules=R(('M_01_','paint'),('Black_glass|mrrr','glass'),('rearl','rear'),('turnl|M_04|FrontC','front'),('tyre|body_color','wheel'),('mirror','chr'),('.','det'))),
})
# fourth batch (1.29.0)
_G=dict(cyl=1,front=1,red=1,gd=1.0)
def _a(k,yaw,L,W,tyre,py,*r,**o):CARS[k]=dict(_G,yaw=yaw,len=L,W=W,tyre=tyre,py=py,rules=R(*r,('.','det')),**o)
_a('a4l',0,4.76,1.84,'Car_Wheel03',(.42,.78),('Shadow|itsdiyor','-'),('Car_Paint','paint'),('Glass03','glass'),('Car_Wheel','wheel'),('Leather|Cloth|M_Int|Internal|Stitch','int'),('moshaChrome|caqian','chr'),('Car_Chrome$','lamp'))
_a('accent',0,4.26,1.68,'^material_0$',(.4,.8),('Kuzov','paint'),('Steklo$','glass'),('steklo_fary|Gos_n','-'),('Fara|Hrom_fary|Refl','front'),('Stops','rear'),('Kolpak|Metal','wheel'),('Povor','det'),('Hrom','chr'))
_a('integra',0,4.4,1.7,'^rubber(.00[234])?$',(.4,.66),('^paint|logo_paint','paint'),('^glass$','glass'),('glasslight|num|focus','-'),('chromelight','lamp'),('taillights|Material.01','rear'),('wheel_metal|rubber$|rubber.00[234]|brake','wheel'),('mirror|chrome|logo|exhaust','chr'))
_a('malibu',0,4.93,1.85,'tyre',(.42,.98),('paint','paint'),('glass','glass'),('^material$','front'),('red$|tled','rear'),('tyre|^white$|_rim','wheel'),('leather','int'),('chrome','chr'))
_a('navara',0,5.26,1.85,'^tire',(.62,.95),('carpaint','paint'),('windows_glass','glass'),('clear_glass|plate','-'),('^Light|gloss_light','lamp'),('red_','rear'),('tire|rim_','wheel'),('Material_14','int'),('chrome|silver','chr'),gd=1.15)
_a('swift',0,3.84,1.73,'TYRE',(.42,.85),('Pearl_Ablaze','paint'),('PARTS_GLASS','glass'),('GLASS_MAT|License|STICKER|DEFOG','-'),('HEADLIGHT_BLACK','det'),('TAILLIGHT|BREAKLIGHT','rear'),('LIGHTS_.*ORVM','det'),('LIGHT','front'),('WHEEL','wheel'),('Interior','int'),('CHROME|MIRROR','chr'))
_a('traverse',0,5.2,2.0,'INT_SEATBELTS',(.55,.95),('COLORBODY','paint'),('HEADLIGHT_GLASS','glass'),('HEADLIGHT_CHROME','lamp'),('TAIL|STOPLAMP|RED_REF','rear'),('ORANGE|SIDE_REF|AMBIENT','-'),('INT_SEATBELTS','det'),('CHROME','chr'),('INT_','int'),gd=.98,gx=.6,wh=(1.518,-1.5555,.395,.714,.985))
_a('w211',0,4.82,1.82,'^tyre',(.42,.8),('metallic_silver','paint'),('^glass2|^black3','glass'),('^glass|Glass_2|plate|mirrl','-'),('^paint$|shields1','front'),('rear_light|^stop','rear'),('tyre|rimpaint|Brushed|stainless|Material__13|Material__14|chrom4','wheel'),('Material__275','int'),('chrom|mirror','chr'))
_a('x5m',0,4.94,2.0,'CSB_|^Rims',(.5,.95),('Marina|Color_M08','paint'),('Windows','glass'),('HeadLights_Glass|^material$|^Lights|Color_[IH]','-'),('Color_A0[78]|Color_A05','rear'),('Color_M01','front'),('CSB|Rims|Gainsboro|Charcoal','wheel'),('Interior','int'),('Color_M0|WhiteS','chr'),gd=1.12)
_a('cls',180,4.99,1.89,'tire',(.42,.8),('^body','paint'),('d_glass','glass'),('^glass$|plate|r_glass','-'),('r_lights|^material$','rear'),('^lights','front'),('tire|brakes','wheel'),('interior','int'),('chrome|silver_d','chr'))
_a('count',0,4.14,2.0,'^Tires',(.36,.55),('BodyMetal','paint'),('Windows','glass'),('HeadlightGlass|Undermetal','det'),('Lights$','lamp'),('Tires|WheelMetal','wheel'),('Interior|Seat|Steer|Dash','int'),('Mirrors|Handles|HeadlightMetal','chr'),gd=.0)
_a('fordgt',0,4.76,2.0,'Material_26',(.4,.62),('Material_55','paint'),('Default','glass'),('Material_28','lamp'),('Material_26','wheel'))
_a('gto288',180,4.29,1.91,'steer0111',(.35,.62),('framer0031','paint'),('Glass|windshield|doorglass','glass'),('taillight','rear'),('framer1M|cone0081|doorr0041','-'),('nosecone0071|framer0021','front'),('fenderr1|steer0111','wheel'),('seatl|body0011|steer00','int'),('framer0011','chr'),wh=(28.621,19.7812,1.138,2.517,3.204))
_a('must15',180,4.78,1.92,'^Rubber',(.42,.75),('CARPAINT','paint'),('Window_Glass','glass'),('Front_Glass|Transp','-'),('RedGlass','rear'),('^Light|Indic','lamp'),('Rubber|Metal_Paint|Brushed|Calip','wheel'),('Chrome|Mirror','chr'))
_a('mx5',0,3.95,1.68,'Material.014',(.38,.62),('Material.002','paint'),('Material.010','glass'),('Material.008','-'),('Material.009','front'),('Material.012','lamp'),('Material.01[45]','wheel'),('Material.001','int'),('Material.013','chr'),gd=0)
_a('revuelto',0,4.95,2.03,'^Tire',(.32,.55),('^Body','paint'),('Windows','glass'),('Headlight_glass|glass|Logo|Cluster|Start','-'),('Tail','rear'),('Inside_Head|^Sphere','det'),('Head|^Light|Turning','front'),('Tire|^material$|Brake|Calip','wheel'),('Interior|Steering','int'),('mirror|Exhaust|Metal','chr'))
_a('rx7fc',0,4.31,1.69,'Material.006',(.4,.66),('Material.010','-'),('^Material$','paint'),('Material.002','glass'),('Material.013','-'),('Material.01[24]$','front'),('Material.015','rear'),('Material.00[56]','wheel'),('Material.021','chr'))
_a('s15',0,4.45,1.69,'Color_B01_3',(.38,.7),('^body','paint'),('window','glass'),('f_light0|Color_B05|material_[16]$|Color_B03|Color_B06','-'),('Color_B01$|Color_A08|Color_C03_1','rear'),('Color_C03$','det'),('Color_B01_1','front'),('Color_B01_3|Color_C02','wheel'),('^material$|mirror|Color_B01_2','chr'),sink=('^(black2|material)$',.03))
_a('s800',0,3.35,1.4,'tires',(.38,.6),('EXT_paint','paint'),('windshield','glass'),('headlight_glass|blur|badges_p','-'),('hedlights|reflective_','front'),('tires|RIMS|hubcaps|rim_plastic','wheel'),('INT_|TOP_FABRIC|kchain|STW|image|belts','int'),('chrome|mirrors|badges|exhaust|sidest','chr'),gd=0)
_a('sl300',0,4.52,1.79,'^tire',(.38,.6),('main_color','paint'),('Material.004','glass'),('Material.006|Material.00[12]$','-'),('(?-i:^Material$)','front'),('Material.003|Material.005','det'),('tire|mid-chrome','wheel'),('chrome','chr'),gd=0)
_a('testa',180,4.49,1.98,'blinn11',(.36,.62),('^material$','paint'),('phongE1|lambert9','glass'),('blinn13|blinn14|blinn16','-'),('lambert10','front'),('blinn3|Default','chr'),('blinn11|lambert1$','wheel'),gd=0)
_a('v8wag',0,4.7,1.86,'tyre',(.6,.8),('^paint','paint'),('^Glass','glass'),('headlight_glass','front'),('tail_l','rear'),('tyre|v8wheel','wheel'),('seats|bakelite|textureford|Metallic|mirror','int'),('^material$','chr'))
_a('zproto',0,4.38,1.85,'Material.002',(.4,.66),('Material.001','paint'),('Material.005','glass'),('Material.009|Material.011|4909','-'),('Material.012','rear'),('Material.010','front'),('Material.00[234]$','wheel'),('Material.008','chr'))
_a('nvan',90,5.2,1.88,'Material_35',(.5,.8),('car_body','paint'),('^window','glass'),('clearglass|CARAVAN|glass_W|Material.002$|light-01','-'),('LIGHT-03','lamp'),('Material_3[56]|Material_39','wheel'),('pasted|interior|S.STEEL','int'),('lambert28|sliver|Material_4','chr'),gd=1.0)
_a('camaro',0,4.84,1.92,'Black_Dif',(.42,.85),('Asphalt','-'),('Yellow','paint'),('^Glass','glass'),('White','lamp'),('Grey','wheel'),wh=(1.6934,-1.1436,.3526,.663,.94))
_a('rx8',0,4.43,1.77,'^rubber',(.38,.68),('shadow|glass_clear|12___','-'),('body','paint'),('^glass$','glass'),('glass_red','rear'),('glass_white|chrome_lamps','lamp'),('glass_yellow','-'),('rubber|metal','wheel'),('chrome','chr'))
_a('c7',0,4.5,1.88,'TireMat|^material$',(.38,.6),('Shadow|License|Wipers','-'),('Tail_Lights_White|Blinker|Daylight_C|Headlight_C|Side_Ref|Spoiler_L|Main_Head','-'),('Car_Paint','paint'),('Windows','glass'),('Tail_Lights','rear'),('Reflectors','lamp'),('Tire|^material$|Brake|Lug','wheel'),('Interior','int'),('Chrome|Mirrors|Exhaust$','chr'))
_a('brabus',0,4.87,1.98,'right_wheel_2',(.62,.98),('bodypaint|plastic5_8$','paint'),('IntWindows','glass'),('ExtWindows|tgn','-'),('right_wheel_1$|leather02_weave_18','det'),('right_wheel|plastic5_1[56]|weave_21','wheel'),('leather|plastic5_[1235]?$|interior','int'),('exhausts','chr'))
_a('aventador',0,4.78,2.03,'^Tires',(.32,.5),('^Body','paint'),('Window_Glass','glass'),('Glass_Lights|Lens|Emblem|Orange','-'),('Red_L','rear'),('Front_L','front'),('Tires|Hubcap|Brake|Screw|Dark_M','wheel'),('Chrome|Mirror|Alum|Exh','chr'))
_a('chiron2',-90,4.54,2.04,'^Tire',(.35,.5),('^Body','paint'),('Darker_Parts','paint'),('Windshield','glass'),('glass|Glass|Turning|Reverse','-'),('Tail-light-L|Tail-light-ins|Brake-l','rear'),('Headlights','front'),('Tire|Rims|rotor|Calip','wheel'),('Interior|seats|Speedo|Buttons','int'),('Silver|Steel|Mirror|exhaust','chr'))
_a('m5cs2',0,4.98,1.9,'TEX.038|TEX.020',(.42,.86),('TEX.005','paint'),('TEX.017','glass'),('TEX.014|TEX.016|TEX.021|TEX.027|TEX.015','-'),('TEX.040|TEX.009|TEX.010','rear'),('TEX.013','det'),('TEX.02[56]|^material$','front'),('TEX.0(38|20|22|32|03|23|24|01)$','wheel'),('TEX.007','int'),('TEX.018|TEX.006','chr'))
_a('willys',180,3.33,1.57,'^Tyre',(.66,.7),('^Jeep','paint'),('^Glass|PanelG','-'),('Headl','front'),('Tyre|^Wheel','wheel'),('Seats|Panel','int'),gd=0)
_a('ecolin',0,11.6,2.5,'^hitam$',(.62,.75),('material_2|Metallic_0','paint'),('Metallic|Metallic_1|Metallic_2','glass'),('^bodi','-'),('material_1','lamp'),('hitam','wheel'),('material_0','int'),big=1.4,sp=6.8,whole=1,gd=0,wh=(2.916,-3.129,.49,.8,1.17))
_a('dumpt',0,7.2,2.4,'E_01',(.75,.8),('B_01.1','paint'),('glass','glass'),('E_01','wheel'),big=1.4,sp=4.6,whole=1,gd=0,wh=(1.789,-.712,.424,.55,.875),ax3=-1.885)
_a('garb1',0,8.6,2.5,'llanta',(.7,.9),('^garbage|lgbt|Material_28|Material_26|Material_43','-'),('cab_color|material_9','paint'),('glaseado','glass'),('llanta|rines','wheel'),('cromio','chr'),big=1.4,sp=5.2,whole=1,gd=0,wh=(4.183,.536,.538,.66,1.262),ax3=-.798)
_a('fire',0,8.0,2.45,'Tire',(.62,.7),('Basered','paint'),('^Glass','glass'),('^Material$|Orange|white_gl|Material.00[28]','-'),('Red_Glass','rear'),('material_0','front'),('Tire|Weel','wheel'),('Metall','chr'),big=1.4,sp=4.8,whole=1,gd=0,wh=(3.588,-.053,.428,.7,.965))
_a('evan',0,4.95,1.95,'wheels',(.5,.62),('body_shd','paint'),('glass','glass'),('wheels','wheel'),gd=0)
# fifth batch (1.34.0)
_a('ae86',0,4.2,1.63,'TireMat',(.42,.62),('^Shadow','-'),('Primary|Secondary','paint2'),('Windows','glass'),('LampCovers','-'),('TailightFrame','rear'),('Reflector','lamp'),('Tire|Rim|Brake','wheel'),('Interior|Seat|Steer','int'),('Mirror','chr'))
_a('quattro',0,4.4,1.73,'Tyre_',(.42,.7),('Main_Paint','paint'),('^Glass','glass'),('material_0','-'),('Indicators','lamp'),('Tailights','rear'),('Tyre|Rims|Brakes','wheel'),('Chrome|Mirrors','det'),gd=.9)
_a('lc70',0,4.45,1.75,'^tire',(.6,.8),('carpaint','paint'),('windowglass','glass'),('clearglass|orangeglass|yellow|Material__3','-'),('redglass','rear'),('^tire|^material$','wheel'),('interior','int'),('chrome|mirror','chr'),zup=1,gd=0)
_a('e34',0,4.72,1.75,'^Rubber',(.42,.75),('Red_paint','paint'),('^Glass','glass'),('Cutter','-'),('Headl|Fog','front'),('Tail_l','rear'),('Rubber|Aluminium','wheel'),('Seats|Interior','int'),('Chrom|Reflector','chr'),gd=0,dim=.62,wh=(1.515,-1.245,.325,.63,.84))
_a('e90',0,4.52,1.82,'Material.001',(.42,.8),('material_0','paint'),('^glass','glass'),('Text','-'),('Material.002','lamp'),('velg|Material.001|Material.00[49]','wheel'),('Material.008','det'),('Material.006','chr'),gd=0)
_a('cyber2',-90,5.68,2.03,'TeslaBlack',(.62,.95),('^Base','paint'),('Material.004','glass'),('FrontL','front'),('RearL','rear'),('Material.001','front'),('TeslaBlack','wheel'),gd=0,wh=(.1896,-.1823,.0418,.071,.104))
_a('esteem',0,4.2,1.69,'^tyre',(.42,.75),('^paint','paint'),('^glass_low','glass'),('glass_trim|plastic_trans_low','-'),('trans_refl|plastic_lights','lamp'),('tyre|^disc|brake_disk','wheel'),('interior','int'),('mirror|metal','chr'),gd=0)
_a('modelt',90,3.4,1.68,'huweel',(.62,.7),('body_true','paint'),('aiStandard','glass'),('huweel|^wood','wheel'),('GOLD','chr'),gd=0)
_a('p408',0,4.69,1.85,'^whells',(.42,.62),('^paint$','paint'),('^glas$','glass'),('front_led','front'),('led_red|rear_led','rear'),('plate$','-'),('whells|wheel_|brake|_cd','wheel'),('interitor|plastic_inside','int'),('miror|peugeot','chr'))
# sixth batch (1.36.0); img: the painted part wears a picture of its own (prepared beside the .bin as .webp)
_a('e30',0,4.35,1.68,'_TIRE$',(.42,.72),('_PAINT','paint'),('WINDOWS','glass'),('LENS|Logo_Plane|EMBLEMS','-'),('TAILLIGHT_REF','lamp'),('HEADLIGHT','front'),('_RIM|_TIRE|Brake|Brembo','wheel'),('SIDE_MIRROR|CHROME','chr'))
_a('truck90',-90,6.25,2.26,'^tier',(.52,.72),('bodycolor','paint'),('GLASS_CLEAN','glass'),('BADGES|Numberplates','-'),('headlights','front'),('^tier|wheel_truck','wheel'),('INTERIOR','int'),big=1.0,sp=4.2,gd=0,wh=(77.5,-54.0,14.72,24.5,45.5),drop=[54,14,46],set={2:'front',3:'rear',26:'rear',27:'rear',28:'rear',30:'det'})
_a('citybus',180,12.3,2.5,'BusWheel',(.62,.9),('Mirrors','chr'),('BusWheel','wheel'),('RoAZ_5236$','paint'),('.','-'),big=1.2,sp=6.8,gd=0,img=1,cs=.94,wh=(4.06,-2.57,.575,.66,1.26))
_a('mazda6',90,4.75,1.84,'^Scene',(.42,.76),('^Scene','paint'),gd=0,img=1,wh=(1.43,-1.34,.335,.66,.89),set={1:'wheel',2:'wheel',3:'wheel',4:'wheel'})
_a('logan',0,4.25,1.74,'Kuzov1',(.45,.8),('Kuzov1','paint'),('^glass','glass'),('Salon','int'),gd=0,img=1,wh=(2.695,-2.115,.575,1.2,1.6),drop=[14,15,18,22,40],dark=[41],set={41:'wheel',42:'wheel',16:'wheel'})
_a('frvan',90,4.4,2.0,'^tire',(.5,.75),('Material_362|^void','-'),('^body','paint'),('^glass','glass'),('^light','front'),('chrome','chr'),('rims|tire','wheel'),gd=0,img=1,rw=1,wh=(39.6,-58.5,12.77,28,36.3),drop=[8,9,12,13])
# seventh batch (1.43.0)
_a('030d2d',0,5.09,1.86,'^Tire$',(.42,.8),('^Paint$','paint'),('^Window$|WindowDark','glass'),('^Plate|RearEmboss','-'),('^Lights$','rear'),('^Lens$','-'),('LightInt','front'),('^Tire|^Brakes|^material$','wheel'),('Chrome|Badging','chr'),gd=0)
_a('175ce6',0,5.21,1.99,'^ban_',(.5,.8),('^Body$','paint'),('kaca','glass'),('glassLamp|exhaust','-'),('^lamp','lamp'),('^ban_','wheel'),('chrome','chr'),gd=0,red=0,front=0,hub=.6)
_a('36f95e',0,4.62,1.78,'tyre_side|Material.011',(.42,.78),('main_paint','paint'),('Material.004','glass'),('Material.010|Material.008','-'),('klosz','lens'),('Material.005','rear'),('Material.011|Material.013|tyre','wheel'),('miror','chr'),('fabric|leather|seat|dash|grainy|belts|carpet|Steer|screen','int'),gd=0)
_a('55bd23',-90,4.13,1.62,'KAMA',(.46,.7),('^Material$|^Body$','paint'),('^Glass$','glass'),('F_Glass|Rep_Signal_2|Rear_Refl|Rear_Lig','-'),('F_Reflector|F_Lights','front'),('Rear_Glass','rear'),('KAMA|^Disc|^Brakes|^Lock$','wheel'),('Mirror|Bumper_1|Grill|Logo|Glass_2','chr'),('INTER|Door_P|Material.039|Black_Mat','int'),gd=0)
_a('cd2f6b',0,4.63,1.78,'Carro_Pneu',(.42,.8),('Pintura','paint'),('Vidros$','glass'),('Vidros_Verm|Vermelho','rear'),('Refletor|Laranja','lamp'),('Pneu|Roda|Freio','wheel'),('Interno','int'),('Cromado|Espelho','chr'),gd=1.0)
_a('5405e0',0,4.25,1.72,'RUBBER',(.5,.85),('BLUE_PRIMARY','paint'),('GLASS','glass'),('HEADL','front'),('RED_STOP','rear'),('BADGE','-'),('RUBBER|CAR_AND','wheel'),('MIRRORS|REVERSE','chr'),gd=0,hub=.6)
_a('548f91',0,4.47,1.92,'^Tyre',(.4,.72),('Surface38','paint'),('Wind_Shield','glass'),('Surface35|Surface30','-'),('breakl','rear'),('^Light$|Default_M','front'),('^Disk|^Tyre|^material$','wheel'),('Chrome|Emblem','chr'),gd=0,rw=1)
_a('762b90',0,4.43,1.71,'^Tire',(.42,.8),('^Scene|^HeadLights|Licence','-'),('CarPaint','paint'),('Windows','glass'),('^Light$','front'),('RearL','rear'),('Tire|Seconad|MainC|Textures','wheel'),('Mirror|Exhaust','chr'),gd=0,dim=.62)
_a('91c667',0,4.7,1.87,'^Tyre.001',(.46,.9),('paintBlue','paint'),('GlassClear|winsh','glass'),('license|_paint|paintBlack|^blue','-'),('redLamp','rear'),('^chromeLamp$','det'),('chromeLamp|^material$','front'),('Tyre|Rim','wheel'),('chromeG','chr'),gd=1.12,sink=('^redLamp',-.02))
_a('af5773',0,4.51,1.73,'RubberTire',(.42,.75),('Car_paint','paint'),('^Window','glass'),('LightGlass|Rubber.001|Void','-'),('BackL','rear'),('Light_ME|^Light$','lamp'),('RubberTire|^Wheel|^Metal$|Metal3','wheel'),('MetalLogo|Mirror|Logo','chr'),gd=0)
_a('c6d20c',0,4.88,1.85,'Material.02[78]|Material.031|Material.034',(.4,.72),('^PAINT','paint'),('^GLASS','glass'),('^BRAKE','rear'),('CLEAR|IROCZ|CHEVY|Material.045|Material$|Material.03[67]|Material.04|Material.05|CARB','-'),('METAL','lamp'),('HEADL|Material.003','front'),('Material.02[5-9]|Material.03[014]|Material.00[124]','wheel'),('Material.02','chr'),gd=0,flip=[0,54])
_a('d1496f',0,4.75,1.7,'^Rubber',(.6,.62),('^Main','paint'),('^Glass','glass'),('Front_l|White_l','front'),('Red_l','rear'),('Red_Logo','-'),('Orange','det'),('^Rubber','wheel'),('Metal|Mirror','chr'),vol='^Main',big=1.2,sp=3.6,whole=1,gd=0)
_a('crv',-90,4.6,1.85,'^tyre',(.46,.85),('body_color','paint'),('glass_window','glass'),('glass_lamp2','-'),('red_|rear1','rear'),('light1','front'),('tyre|rims|steel|Color_A07','wheel'),('interior','int'),('chrome2|chrome_sm|alum','chr'),gd=0)
_a('rx7fd',0,4.29,1.76,'Material.011',(.38,.66),('Material.007','paint'),('Material.003','glass'),('Material.008|Material.016|Material.017','-'),('Material.002','front'),('Material.019','rear'),('Material.01[145]','wheel'),('Material.009','chr'),gd=0)
_a('ae92',0,4.27,1.66,'^Tyre',(.4,.72),('^body','paint'),('WindowGlass','glass'),('HeadlightGlass|number|None','-'),('Taill','rear'),('LightR','lamp'),('Tyre|wheel','wheel'),('^int|INT','int'),('mekki|mirror|Ext1','chr'),gd=0)
_a('05f2a2',0,4.61,1.73,'Shader9',(.42,.7),('Shader10','det'),('Shader9','paint'),('Shader11','glass'),('Shader12','front'),gd=0,img=1,pw=1,wh=(30.12,-20.79,5.85,12.0,16.4))
_a('30700a',90,5.0,1.85,'RIMSTOCK',(.45,.6),('Bodycolour','paint'),('GLASS_CLEAN','glass'),('BADGES','-'),('LIGHT_G','lamp'),('RIMSTOCK','wheel'),('interior','int'),gd=0)
_a('9e8f92',90,5.1,1.95,'RIMSTOCK',(.45,.75),('bodycolour','paint'),('GLASS_CLEAN','glass'),('LIGHT_G','lamp'),('RIMSTOCK','wheel'),('interior','int'),gd=0,img=1)
_a('56f462',0,4.74,1.92,'TireMat',(.62,.75),('MatMetal','paint'),('Glass','glass'),('Coffee','-'),('Tire','wheel'),big=1.2,sp=3.6,whole=1,gd=0,img=1)
_a('byd33',0,3.78,1.71,'^black',(.45,.8),('paint','paint'),('glass','glass'),('red','rear'),('lamp','front'),('white','chr'),gd=0,wh=(1.2329,-1.275,.31,.625,.83))
_a('rav23',0,4.6,1.86,'^black',(.5,.85),('paint','paint'),('glass','glass'),('red','rear'),('lamp','front'),('white','chr'),gd=0,wh=(1.3833,-1.3328,.36,.64,.885))
# eighth batch (1.46.0)
_a('c3a458',0,4.05,1.75,'Carro_Pneu',(.42,.85),('Pintura','paint'),('Carro_Vidros','glass'),('Vidro_R','rear'),('Refletor','lamp'),('Pneu|Roda|Freio|Metal_Verm','wheel'),('Interno','int'),('Cromado|Espelhos','chr'),('^plate','-'),gd=.95)
_a('33056a',0,4.47,1.8,'^TYRE',(.42,.75),('^carpaint','paint'),('VIDROS|windows_int','glass'),('FLIGHTS','front'),('REDCLEAR','glass'),('^RED2','rear'),('^TYRE|material_23|RIMLOGO','wheel'),('INTCROM|LETHER|TETO|CARPET|CLUSTER|BELT|BOTOES|ECRAN|PLASTICINT','int'),('CROM|mirrors','chr'),('PLATE','-'),gd=0)
_a('718128',0,4.4,1.82,'_TYRE',(.5,.85),('_BODY','paint'),('CLEAR_GLASS','glass'),('RED_G','rear'),('WHITE_G','front'),('_TYRE|_RIMS|DARK_SILVER','wheel'),('CHROME','chr'),('^plate','-'),gd=1.05)
_a('504ce3',180,4.63,1.87,'wheel_tire',(.42,.8),('body_paint','paint'),('win_glass','glass'),('hl_front|plate','-'),('backglass','rear'),('lamp_ch|lamp_dso|goback','lamp'),('^wheel|^disk','wheel'),('mirror|body_chrome','chr'),gd=0)
_a('ec0529',0,4.24,1.78,'gum',(.36,.72),('^body','paint'),('Glass.002','glass'),('glass.001|red.001|r_glass','rear'),('gum|silver|Material.006','wheel'),('chrome','chr'),gd=0,wh=(7.72,-7.885,1.975,3.97,5.47))
_a('c0a86c',90,4.75,1.92,'^tires',(.45,.85),('^body$','paint'),('glass_body','glass'),('glass_lights|glass_front','-'),('chrome_rear','rear'),('^wheels|^tires|calip|braked','wheel'),('interior','int'),('^chrome$','chr'),gd=0)
_a('2adc47',0,5.7,2.03,'^tyre',(.42,.7),('car_colour','paint'),('^glass','glass'),('trans_glass|logo|plate','-'),('TAILIGHT','rear'),('head_light','front'),('^tyre|TYRE','wheel'),('silver','chr'),gd=0,cyl=1)
_a('e0bbaf',0,5.61,1.94,'^EmblemBlack',(.42,.62),('^Paint','paint'),('^Window','glass'),('Light$|Speedo|Pedal|Plate','-'),('Headlight','front'),('^Brake','rear'),('EmblemBlack|EmblemWhite','wheel'),('Interior|Wood','int'),('Chrome','chr'),gd=0,cyl=1)
_a('0789ab',0,4.42,1.73,'SSR_Tire',(.38,.62),('CarPaint','paint'),('Windows','glass'),('Lens','-'),('Brake_lamp','rear'),('Headlight|Reverse|Turn','lamp'),('SSR|Brakes','wheel'),('Chrome','chr'),gd=0)
_a('7001f7',0,4.27,1.98,'Material.010',(.42,.62),('^Material$','paint'),('Glass','glass'),('Material.009|Material.010|Material.006','wheel'),('Material.008','chr'),gd=0)
_a('740500',0,3.99,1.66,'^tire',(.42,.62),('^paint','paint'),('window','glass'),('lights','lamp'),('^tire','wheel'),('interior|seats','int'),('metal|mirror','chr'),gd=0)
_a('3d6fe0',0,4.7,1.69,'wp_tire|tier',(.5,.62),('^Paint','paint'),('Glass','glass'),('Light','lamp'),('tier|wp_tire','wheel'),('Interior|Seats','int'),('^Metal|Mirror','chr'),('Plate','-'),gd=0,big=1.2,sp=3.6,whole=1)
_a('770615',-90,4.6,1.6,'^M_Tire',(.42,.55),('paint_100','paint'),('glass','glass'),('M_Tire|Black_Roug|paint_2','wheel'),('chrome','chr'),gd=0,cyl=1)
_a('5d32df',0,3.75,1.55,'mat_ruedas',(.42,.6),('^body$','paint'),('mat_glass','glass'),('lights_147','lamp'),('mat_ruedas','wheel'),('mat_chrome','chr'),gd=0)
_a('50cdb3',0,5.6,2.3,'^Tires',(.55,.7),('^Chasis|^Metal_gray|White','paint'),('Window_t','glass'),('Lights_w','front'),('red_l','rear'),('^Tires','wheel'),('^Metal.001','wheel'),gd=0,big=1.3,sp=4.2,whole=1)
_a('5788a2',0,5.93,2.02,'^Tires',(.55,.95),('^CarPaint','paint'),('^Windows|_glass','glass'),('TailLights_G|Plate','-'),('Color_A0','rear'),('Color_M09','front'),('^Tires|Color_M','wheel'),('Interior','int'),('details','chr'),gd=0,big=1.1,sp=4.2)
_a('39f291',26.8,4.76,1.85,'^tire',(.42,.85),('carpaint','paint'),('glass_dark$','glass'),('glass_darkB|glass_clear|glass_lens|glass_bump','-'),('glass_red','rear'),('glass_led','front'),('^tire|rim|brakedisc','wheel'),('interior|leather|plastic_int','int'),('chrome|reflect','chr'),gd=0)
_a('666976',0,4.78,1.71,'black',(.42,.62),('main_body','paint'),('^glass','glass'),('tail_l','rear'),('headl','front'),('yellow|plate','-'),('black|gray','wheel'),('metal','chr'),gd=0,drop=list(range(43,91)),wh=(165,-110.2,33,60,84))
_a('679354',0,4.72,1.95,'Interior',(.5,.62),('Body','paint'),('Glass','glass'),('Interior','wheel'),gd=0,big=.9)
_a('954b66',0,3.95,1.74,'^tire_',(.42,.8),('tail_l|back_glass_red','rear'),('_red_mat|body_blur|top_body|hedlamp_b|grooves','paint'),('headlight_glass|shadow|logo|light_glow','-'),('glass','glass'),('headlamp_led|headlamp_proj|headlight_int_(chrome|silver)','front'),('^tire|wheel','wheel'),('chrome','chr'),gd=0)
_a('b14225',-8.75,4.52,1.85,'^Tire',(.38,.62),('^Blue_Car','paint'),('^Headlight_glass|^GlassM|Number','-'),('windshield|^Glass','glass'),('DRL','front'),('^Tire|Rim|disc|^1_car|chrome.002|null|metal_r','wheel'),('Leather|Velvet|Weave','int'),('Chrome','chr'),gd=0,rw=1,wv=1)
_a('a7e558',-90,4.28,1.72,'Material.005',(.45,.6),('^Material.001|^Material$','paint'),('Material.003','glass'),('Material.00[45]','wheel'),('Material.006','chr'),('Material.008','-'),gd=0,sp=3.2,wh=(2.14,.36,.25,.42,.595))
_a('87edae',0,4.7,1.78,'Borracha',(.42,.62),('Main_Color','paint'),('Glass','glass'),('Luzes_Main','front'),('Luzes_trs','rear'),('Borracha','wheel'),('Chrome','chr'),gd=0,cyl=1)
_a('2429a8',0,5.38,1.99,'wheels_and',(.45,.75),('main_frame','paint'),('glass_window','glass'),('^plate|taxi_sign','-'),('wheels_and','wheel'),('interior2','int'),gd=0,img=1)
_a('cf685e',0,3.64,1.55,'^Wheel',(.42,.62),('Material.004','paint'),('Material.006','glass'),('Material.002','lamp'),('^Wheel','wheel'),gd=0,img=1)
_a('14fe03',-90,11.6,2.5,'^material$|material_4',(.6,.8),('^standard$','paint'),('^glass','glass'),('^1616|standard11$','-'),('^light','int'),('^material$|material_4','wheel'),('seat|wood','int'),('chrome|metall|material_7','chr'),big=1.2,sp=6.4,gd=0,whole=1)
_a('1a2a52',0,4.66,1.8,'Material.007',(.6,.8),('Material.001|Material.002','paint'),('Material.004','glass'),('Material.005','front'),('Material.01[23]','rear'),('Material.014','lamp'),('Material.00[678]','wheel'),gd=0,big=1.0)
_a('f81da3',0,4.07,1.69,'Material.005',(.36,.62),('Car_Paint','paint'),('Window_G','glass'),('lampu','lamp'),('Material.005|velg','wheel'),('^plate','-'),gd=0)
_a('3869c5',0,5.1,1.74,'Material_27$',(.55,.62),('Material_29$|Material_215','paint'),('Material_87','glass'),('Material_168|Material_552','front'),('Material_240','rear'),('Material_27$|Material_26$','wheel'),('Material_227|Material_241','-'),gd=0,big=1.2,sp=3.8,whole=1,wh=(1871,-1187,339,600,850),wv=1)
_a('75d636',0,4.72,1.86,'^Tyre$',(.42,.72),('^Paint$','paint'),('^Glass','glass'),('^Tyre|^Metal|Painted_M|Bolts|Brake','wheel'),gd=0)
_a('d316c7',-90,4.38,1.85,'^Roues',(.4,.6),('Material_0','paint'),('GlassAdd','-'),('Glass','glass'),('GlowAvant','front'),('GlowBack','rear'),('^Roues','wheel'),gd=0,mc=(('^Black',(24,25,27)),('^Grey',(70,72,76)),('^Roues',(30,31,33))),rimr=.7,wv=1)
_a('a1a4bc',180,7.6,2.4,'^rubber',(.6,.8),('^yellow','paint'),('^glass','glass'),('red_lamp','rear'),('^white|^Fire','-'),('^rubber|^metal','wheel'),('^Mater|^mater|ruchki','int'),('^Box','det'),gd=0,big=1.1,sp=4.2,wh=(5.525,-3.655,1.025,1.85,2.82),mc=(('^rubber',(26,27,29)),('^metal',(120,124,128)),('^Mat|^mat',(84,92,110)),('ruchki',(200,160,40)),('^Box',(60,62,66))),wv=1)
_a('a48a8c',0,4.99,1.96,'^rubber',(.42,.72),('^BodyMain','paint'),('HeadlightsGlass|Ground|NumberPlate','-'),('Windows|Binnana','glass'),('BrakeLights|850.001','rear'),('LedLights|ObgonO','front'),('^rubber|^silver|^Disk|BrakeCal|^Material.001','wheel'),('Interior|^int|SeatL','int'),('Chrome|Aluminum','chr'),gd=0)
_a('y_wrangler',0,4.17,1.88,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^Trim_tex_3$|^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_rubicon',0,4.2,1.88,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^Trim_tex_3$|^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_bronco',0,4.81,1.94,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','glass'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_def110',0,4.6,1.8,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_defender',0,5.02,2.0,'^Tyre|^Tread|^Sidewall',(.55,.93),('Trim_tex_16','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_lc200',0,4.95,1.98,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_lc300',0,4.98,1.98,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_lc70',0,3.98,1.69,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_ranger',0,5.36,2.03,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^Trim_0|^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_runner4',0,4.83,1.92,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_runner06',0,4.8,1.91,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('y_tacoma',0,5.39,1.91,'^Tyre|^Tread|^Sidewall',(.55,.93),('^Paint','paint'),('^Glass','glass'),('^Lens_Clear','lamp'),('^LED_Red|^Lens_Red|^Lens_Tail|Indicators','rear'),('^LED','front'),('^Plate','-'),('^Tyre|^Tread|^Sidewall|^Bolt|^Alloy|^Cap|^Disc|^Dark|Trim_Rims|Trim_Hub','wheel'),('^Chrome|^Alu|^Skid','chr'),gd=0,big=1.05,sp=3.2,whole=1,inn=1,bud=dict(det=24000))
_a('p_jeep-cherokee',0,4.8,1.94,'Pneus',(.48,.8),('^Body','paint'),('^Vitre','glass'),('Feux_rouge|Feux_stop|Feux_r','rear'),('Feux_blanc|Phare_LED|Phare_optique','front'),('Phare_vitre|Logo','-'),('Pneus|Jante|Frein|Disk','wheel'),('Interieur','int'),('Chrome|Metal_alu','chr'),gd=0)
_a('p_land-rover-defender-90',0,3.88,1.79,'^rubber',(.55,.8),('Material.002','paint'),('^material$|^GLASS','glass'),('ORANGE.001|Material.005','rear'),('Material.007|ORANGE.002','front'),('^rubber|Material.003|Material.001','wheel'),('^ORANGE$','det'),gd=0,big=1.05,sp=3.2,wh=(1.29,-.65,.32,.45,.71),set={10:'int',13:'det',25:'det'})
_a('w_willy',180,3.36,1.57,'^Tyre',(.5,.72),('^Jeep','paint'),('^Glass|PanelGlass','-'),('^Head|SideHead','front'),('^Wheel|^Tyre','wheel'),('Seats|Panel','int'),gd=0,big=1.0)
_a('w_vehicle',0,3.43,1.64,'zz',(.5,.75),('luaz_diffuse','paint'),('luaz_tr','glass'),gd=0,img=1,wh=(.88,-.977,.33,.48,.80),set={0:'wheel',1:'wheel',2:'wheel',3:'wheel'})
_a('l_tow',0,6.94,2.2,'zz',(.44,.62),('_glass','glass'),('optics','lamp'),('^towtruck$','paint'),('','-'),gd=0,img=1,whole=1,big=1.2,sp=4.4,wh=(3.59,0.,.38,.66,1.0),set={33:'wheel',34:'wheel',35:'wheel',36:'wheel'},drop=[0]+list(range(4,32)))
_a('l_garb',0,7.84,2.5,'zz',(.52,.56),('_glass','glass'),('optics','lamp'),('garbagetruck_tex','paint'),('','-'),gd=0,img=1,whole=1,big=1.3,sp=4.8,wh=(3.975,.535,.465,.78,1.13),ax3=-.535,set={**{i:'wheel' for i in(63,64,65,67,69,71)}},drop=[0]+list(range(3,58)))
_IB={16:'-',19:'-',2:'-',4:'-',3:'paint',17:'paint',5:'det',20:'det',9:'glass',11:'glass',12:'glass',15:'glass',52:'glass',**{i:'wheel' for i in(146,147,148,149,150,152,153,154,155,156)},**{i:'det' for i in range(157,171)},113:'rear',117:'rear',115:'front',119:'front',121:'front',125:'front',123:'rear',127:'rear'}
_a('l_bus',0,12.0,2.55,'zz',(.52,.62),('seat|Color_I03|Color_A051|Color_005$|Color_F06|Color_D041|fkn_|Color_C12|Color_K|Color_G07|Color_00[34]$','int'),('Aluminum|^metal$','chr'),('','det'),gd=0,whole=1,big=1.4,sp=6.8,wh=(6.0,0.,.54,.9,1.2),set=_IB,ix=.95,bud=dict(int=19000,det=16000))
for _k,_v in {'i_a7': (0.42, 0.52), 'i_model3': (0.42, 0.82), 'i_taycan': (0.4, 0.55), 'i_eqe': (0.42, 0.55), 'i_zeekr-7x': (0.5, 0.62), 'i_zeekr-x': (0.48, 0.66), 'i_haval-dog': (0.58, 0.82), 'i_g70': (0.42, 0.62), 'i_e63-wagon': (0.42, 0.72), 'i_cayman': (0.4, 0.52), 'i_s90': (0.42, 0.72), 'i_db11': (0.4, 0.5), 'i_mclaren-720s': (0.32, 0.5), 'i_huracan': (0.32, 0.48), 'i_amg': (0.4, 0.5), 'i_evo': (0.4, 0.72), 'i_rx7': (0.38, 0.5), 'i_nsx': (0.36, 0.5), 'i_celica': (0.4, 0.55), 'i_legacy-bl': (0.4, 0.75), 'r_amg_c63': (0.4, 0.72), 'r_aventador_svj': (0.3, 0.45), 'r_bmw_m3_e46': (0.4, 0.68), 'r_hellcat': (0.45, 0.62), 'r_pagani_zonda': (0.26, 0.42), 'r_lexus_lfa': (0.38, 0.48), 'r_subaru_sti': (0.42, 0.75), 'r_twin_turbo_i6': (0.4, 0.62)}.items():CARS[_k].setdefault('py',_v)
NAME={'l_tow':'towflat','l_garb':'garb2','l_bus':'indbus','y_wrangler':'wrangler','y_rubicon':'rubicon','y_bronco':'bronco','y_def110':'def110','y_defender':'def21','y_lc200':'lc200','y_lc300':'lc300','y_lc70':'lj70','y_ranger':'ranger','y_runner4':'runner4','y_runner06':'runner06','y_tacoma':'tacoma','p_jeep-cherokee':'trackhawk','p_land-rover-defender-90':'def90','w_willy':'willysmb','w_vehicle':'luaz','a48a8c':'etrongt','a1a4bc':'etalon','75d636':'rs5','d316c7':'grsupra','2429a8':'crownvic','cf685e':'uno','14fe03':'townbus','1a2a52':'w461','f81da3':'eg6','3869c5':'bongo','954b66':'a1','b14225':'p992','a7e558':'vwbus','87edae':'gt500e','c3a458':'p208','33056a':'s3','718128':'compass','504ce3':'v60p','ec0529':'gt86','c0a86c':'modely','2adc47':'deville','e0bbaf':'fleet80','0789ab':'z280','7001f7':'delorean','740500':'golf2','3d6fe0':'e2200','770615':'bmw326','5d32df':'fiat147','50cdb3':'stepvan','5788a2':'sprint19','39f291':'v60n','666976':'volvo240','679354':'c10','030d2d':'xj350','175ce6':'odyssey','36f95e':'cor14','55bd23':'lada07','cd2f6b':'corhyb','5405e0':'doblo','548f91':'ftype','762b90':'e36','91c667':'crv25','af5773':'octa1','c6d20c':'iroc','d1496f':'titan','crv':'crv17','rx7fd':'rx7fd','05f2a2':'must65','30700a':'pick78','9e8f92':'taxi58','byd33':'seagull','rav23':'rav4','56f462':'zuk','a4l':'a4n','m5cs2':'m5cs','i_zeekr-7x':'zeekr7x','i_zeekr-x':'zeekrx','i_haval-dog':'haval','i_e63-wagon':'e63','i_mclaren-720s':'mc720','i_amg':'gtr','i_legacy-bl':'legacy','r_amg_c63':'c63','r_aventador_svj':'svj','r_bmw_m3_e46':'m3e46','r_hellcat':'hellcat','r_pagani_zonda':'zonda','r_lexus_lfa':'lfa','r_subaru_sti':'sti','r_twin_turbo_i6':'m4',**{'i_'+q:q for q in('a7','model3','taycan','eqe','g70','cayman','s90','db11','huracan','evo','rx7','nsx','celica')}}
def load(k):
    j=json.load(open(D+k+'/i.json'));o=[]
    for e in j['list']:
        b=lambda q,t:np.fromfile(f'{D}{k}/{e[0]}.{q}',t)
        o.append(dict(i=e[0],path=e[1],m=e[2],v=b('p',np.float32).reshape(-1,3),n=b('n',np.float32).reshape(-1,3),c=b('c',np.uint8).reshape(-1,3),t=b('i',np.uint32).reshape(-1,3).astype(np.int64),u=(b('u',np.float32).reshape(-1,2) if os.path.exists(f'{D}{k}/{e[0]}.u') and os.path.getsize(f'{D}{k}/{e[0]}.u') else None)))
    return o

BUD=dict(paint=26000,glass=2600,det=17000,chr=9000,front=3000,rear=3000,int=9000,wheel=8000,plate=400)
FAR=dict(paint=3400,glass=500,det=1300,chr=600,front=260,rear=260,wheel=700)
def weld(v,t,e):
    k=np.round(v/e).astype(np.int64);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];return v[ix].astype(np.float32).copy(),t.astype(np.int32).copy()
def simp(v,t,target,e=2.5e-4):
    v,t=weld(v,t,e)
    if len(t)==0:return v,t
    s=np.sort(t,1);_,u=np.unique(s,axis=0,return_index=True);t=np.ascontiguousarray(t[np.sort(u)]);v=np.ascontiguousarray(v)
    if len(t)>target:n=L.simplify(v.ctypes.data,len(v),t.ctypes.data,len(t),int(target),.5,None);t=t[:n]
    u,inv=np.unique(t,return_inverse=True);return v[u],inv.reshape(-1,3)
def corner_normals(v,t,cos):
    a=v[t[:,1]]-v[t[:,0]];b=v[t[:,2]]-v[t[:,0]];f=np.cross(a,b);l=np.linalg.norm(f,axis=1,keepdims=True);u=f/np.maximum(l,1e-20)
    C=t.ravel();o=np.argsort(C,kind='stable');cs=C[o];st=np.searchsorted(cs,np.arange(len(v)));cnt=np.bincount(C,minlength=len(v));N=np.zeros((len(C),3))
    m=cnt.max();face=np.arange(len(C))//3
    for k in range(min(m,60)):
        ok=cnt[C]>k;j=o[np.minimum(st[C]+k,len(C)-1)];g=face[j];w=(np.einsum('ij,ij->i',u[face],u[g])>cos)&ok;N+=f[g]*w[:,None]
    l=np.linalg.norm(N,axis=1,keepdims=True);return np.where(l>1e-14,N/np.maximum(l,1e-20),u[face])
def group(P,target,cos=.72,col=True):
    v=np.concatenate([p['v'] for p in P]);c=np.concatenate([p['c'] for p in P]);off=np.cumsum([0]+[len(p['v']) for p in P]);t=np.concatenate([p['t']+o for p,o in zip(P,off)])
    fc=c[t].mean(1);cen=v[t].mean(1)
    vv,tt=simp(v,t,target)
    if len(tt)==0:return None
    n=corner_normals(vv,tt,cos);q=(vv[tt].reshape(-1,3))
    if col:
        T=cKDTree(cen);cc=vv[tt].mean(1);_,i=T.query(cc);C=np.repeat(fc[i],3,axis=0).round().astype(np.uint8)
    else:C=np.full((len(q),3),255,np.uint8)
    key=np.c_[np.round(q*8000).astype(np.int64),np.round(n*40).astype(np.int64),(C//6).astype(np.int64)];_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    return dict(p=q[ix],n=n[ix],c=C[ix],t=inv.reshape(-1,3))
def sheet(P,target,cos=.72):
    # painted parts that wear a picture keep their picture coordinates; corners are welded only where both agree
    v=np.concatenate([p['v'] for p in P]);u=np.concatenate([p['u'] for p in P]);off=np.cumsum([0]+[len(p['v']) for p in P]);t=np.concatenate([p['t']+o for p,o in zip(P,off)])
    _,ix,inv=np.unique(np.c_[np.round(v*4000),np.round(u*8192)].astype(np.int64),axis=0,return_index=True,return_inverse=True);v,u=v[ix],u[ix];t=inv.ravel()[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    if len(t)>target:
        a=np.ascontiguousarray(v);b=np.ascontiguousarray(t.astype(np.int32));n=L.simplify(a.ctypes.data,len(a),b.ctypes.data,len(b),int(target),.5,None);t=b[:n].astype(np.int64)
    _,w=np.unique(np.round(v*4000).astype(np.int64),axis=0,return_inverse=True);w=w.ravel();f=np.zeros(w.max()+1,int);f[w]=np.arange(len(w));n=corner_normals(v[f],w[t],cos);q=v[t].reshape(-1,3);uq=u[t].reshape(-1,2)
    _,ix,inv=np.unique(np.c_[np.round(q*8000),np.round(uq*8192),np.round(n*40)].astype(np.int64),axis=0,return_index=True,return_inverse=True)
    return dict(p=q[ix],n=n[ix],c=np.full((len(ix),3),255,np.uint8),u=uq[ix].astype(np.float32),t=inv.ravel().reshape(-1,3))
def make(k):
    S=CARS[k];O=[o for o in load(k) if o['i'] not in S.get('drop',[])];a=np.radians(S['yaw']);M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    for o in O:
        if o['i'] in S.get('flip',[]):o['t']=o['t'][:,::-1].copy()
        if S.get('vol') and re.search(S['vol'],o['m']):
            q=(o['v']-o['v'].mean(0))[o['t']]
            if np.einsum('ij,ij->',q[:,0],np.cross(q[:,1],q[:,2]))<0:o['t']=o['t'][:,::-1].copy()
        if S.get('zup'):o['v']=(o['v'][:,[0,2,1]]*np.array([1,1,-1],np.float32))
        o['v']=o['v']@M.T
        if S.get('sink') and re.search(S['sink'][0],o['m']):  # an inner shell that touches the painted one
            c=(o['v'].min(0)+o['v'].max(0))/2;o['v']=((o['v']-c)*(1-S['sink'][1])+c).astype(np.float32)
        o['role']=S.get('set',{}).get(o['i']) or next(r for p,r in S['rules'] if p.search(o['m']))
        if S.get('inn') and '/Inside' in o['path'] and o['role'] in('det','chr','wheel','paint'):o['role']='int'
        if o['role']=='paint2':o['role']='paint' if o['m'].startswith('Primary') else 'det'
        for q,c in S.get('mc',()):
            if re.search(q,o['m']):o['c']=np.full_like(o['c'],c)
        if o['i'] in S.get('dark',[]):o['c']=np.minimum(o['c']//2,np.array([40,41,44],np.uint8))
        if o['role']=='lens':o['role']='front';o['c']=np.full_like(o['c'],226)
    paint=np.concatenate([o['v'] for o in O if o['role']=='paint' or S.get('whole') and o['role'] in('paint','det')]);ty=np.concatenate([o['v'] for o in O if re.search(S['tyre'],o['m'])] or [paint if not S.get('set') else np.concatenate([o['v'] for o in O if o['role']=='wheel'])])
    lo,hi=np.percentile(paint,.05,0),np.percentile(paint,99.95,0);sc=S['len']/(hi[2]-lo[2]);mid=(lo+hi)/2
    inside=np.abs(ty[:,0]-mid[0])<(hi[0]-lo[0])*.56;ty=ty[inside];g=np.percentile(ty[:,1],.05)
    for o in O:o['v']=((o['v']-[mid[0],g,mid[2]])*sc).astype(np.float32)
    if S.get('ix'):  # the lining keeps clear of the outer skin
        for o in O:
            if o['role']=='int':o['v'][:,0]*=S['ix']
    ty=(ty-[mid[0],g,mid[2]])*sc;pl,ph=(lo-[mid[0],g,mid[2]])*sc,(hi-[mid[0],g,mid[2]])*sc
    W={}
    for sx in() if S.get('wh') else (-1,1):
        for sz in(-1,1):
            q=ty[(np.sign(ty[:,0])==sx)&(np.sign(ty[:,2])==sz)&(np.abs(ty[:,2])>S['len']*.16)&(ty[:,1]<S.get('big',.95))&(np.abs(ty[:,0])>S['W']*.28)]
            q=q[np.abs(q[:,2]-np.median(q[:,2]))<(.62 if S.get('big') else .5)];b0,b1=np.percentile(q,.3,0),np.percentile(q,99.7,0);W[sx,sz]=((b0+b1)/2,(b1-b0)/2)
    if not S.get('wh'):wr=float(np.mean([w[1][1] for w in W.values()]));zf=float((W[1,1][0][2]+W[-1,1][0][2])/2);zr=float((W[1,-1][0][2]+W[-1,-1][0][2])/2);xo=float(np.mean([abs(w[0][0])+w[1][0] for w in W.values()]));xi=float(np.mean([abs(w[0][0])-w[1][0] for w in W.values()]))
    if S.get('wh'):a=S['wh'];zf,zr=(a[0]-mid[2])*sc,(a[1]-mid[2])*sc;wr,xi,xo=a[2]*sc,a[3]*sc,a[4]*sc;z3=(S.get('ax3',0)-mid[2])*sc
    dx=0 if S.get('wh') else float(np.mean([W[a,-1][0][0]*a+W[a,-1][1][0] for a in(1,-1)])-np.mean([W[a,1][0][0]*a+W[a,1][1][0] for a in(1,-1)]))
    G={}
    for o in O:
        r=o['role']
        if r=='-':continue
        cen=o['v'][o['t']].mean(1);pth='heel' in o['path'].split('/')[-2] if '/' in o['path'] else False
        box=(np.abs(cen[:,0])<ph[0]+.24)&(cen[:,1]<ph[1]+.3)&(cen[:,2]<ph[2]+.16)&(cen[:,2]>pl[2]-.2);wm=np.zeros(len(cen),int)
        if r in('wheel','lamp') or pth or S.get('pw') and r=='paint' or ((S.get('cyl') or S.get('big')) and r in(('chr',) if S.get('big') else ('det','chr','int'))):
            for i,z in enumerate((zf,zr)+((z3,) if S.get('ax3') is not None else ())):
                d=np.hypot(cen[:,1]-wr,cen[:,2]-z)<wr*(1.06 if r=='wheel' or pth else 1.0)
                for s in(1,-1):wm[d&(cen[:,0]*s>xi-(.12 if r=='wheel' or pth else .02))&(cen[:,0]*s<xo+.06)]=(i*2+1)*s
            base='det' if r=='wheel' else r
        else:base=r
        if r=='glass' and S.get('gd'):  # clear covers over the lamps would hide them
            h=S['len']/2;box=box&~((cen[:,1]<S['gd'])&(np.abs(cen[:,2])>h-1.0))
            if S.get('gx'):box=box&~((np.abs(cen[:,0])>S['gx'])&(cen[:,2]<-h+.55))
        for role,m in[('wheel',wm==(3 if S.get('rw') else 1)),(base,(wm==0)&box)]:
            if not m.any():continue
            tt=o['t'][m]
            if role=='lamp':
                z=cen[m][:,2]
                for rr,mm in[('front',z>0),('rear',z<=0)]:
                    if mm.any():G.setdefault(rr,[]).append(dict(v=o['v'],c=o['c'],t=tt[mm]))
            else:G.setdefault(role,[]).append(dict(v=o['v'],c=o['c'],u=o['u'],t=tt,ty=bool(re.search(S['tyre'],o['m']))))
    for p in G['wheel']:p['v']=(p['v']-np.array([(xo+xi)/2,wr,zr if S.get('rw') else zf],np.float32))
    if S.get('wv'):  # each part of the wheel must face outwards
        for p in G['wheel']:
            q=p['v'][p['t']].astype(float);v=np.einsum('ij,ij->i',q[:,0],np.cross(q[:,1],q[:,2]));print('wheel volume',len(p['t']),v.sum().round(4),np.mean(v>0).round(2))
            if v.sum()<0:p['t']=p['t'][:,::-1].copy()
    if k in NAME or S.get('tk'):
        for p in G['wheel']:
            if p['ty']:p['c']=np.minimum(p['c'],np.array([40,41,44],np.uint8))
            elif np.median(p['c'])>190:p['c']=(p['c']*.6).astype(np.uint8)
    if S.get('front'):
        for p in G.get('front',[]):p['c']=np.maximum(p['c'],np.array([176,184,190],np.uint8))
    if S.get('red'):
        for p in G.get('rear',[]):p['c']=np.maximum((p['c']*.4).astype(np.uint8),np.array([190,18,12],np.uint8))
    if S.get('rimr'):  # wheel and tyre share one plain material: the rim is told by its radius
        for p in G['wheel']:p['c']=np.where((np.hypot(p['v'][:,1],p['v'][:,2])<wr*S['rimr'])[:,None],np.array([150,153,158],np.uint8),p['c']).astype(np.uint8)
    if S.get('hub'):  # a wheel that was only a picture: a pressed steel rim with a cap is turned for it
        for p in G['wheel']:p['c']=np.full_like(p['c'],36)
        n=32;x0=(xo-xi)/2;pr=[(0,.026,214),(.15,.026,214),(.17,.014,120),(.2,.012,168),(.36,.02,182),(.42,.018,176),(.53,.012,170),(.59,.016,190),(.65,.022,205),(.665,.003,150)];v=[];c=[];t=[]
        for a,b in zip(pr,pr[1:]):
            for q in range(n):
                A,B=[(q+e)/n*2*np.pi for e in(0,1)];col=30 if .4<a[0]<.5 and q%4<2 else (a[2]+b[2])//2;P=[(x0+r[1],r[0]*wr*np.cos(w),r[0]*wr*np.sin(w)) for r,w in((a,A),(b,A),(b,B),(a,B))];o=len(v);v+=P;c+=[(col,col,col)]*4;t+=[(o,o+1,o+2),(o,o+2,o+3)]
        G['wheel'].append(dict(v=np.array(v,np.float32),c=np.array(c,np.uint8),t=np.array(t),ty=False))
    if S.get('dim'):
        for p in G['wheel']:p['c']=(p['c']*S['dim']).astype(np.uint8)
    PL=None
    if S.get('py'):
        A=np.concatenate([p['v'][p['t']].mean(1) for r in('paint','det','chr') for p in G.get(r,[])]);A=A[np.abs(A[:,0])<.25];PL=[[S['py'][i],round(float(f*np.max(f*A[np.abs(A[:,1]-S['py'][i])<.07][:,2]))+(S.get('pz',0) if i==0 else 0),3)] for i,f in((0,1),(1,-1))]
    out={};stat={}
    for lod,B in(('n',BUD),('f',FAR)):
        B={**B,**(S.get('bud',{}) if lod=='n' else {})}
        for r,P in G.items():
            if r not in B:continue
            if r=='wheel' and 0<sum(p['ty'] for p in P)<len(P):
                a,b=[group([p for p in P if p['ty']==w],B[r]*(.3 if w else .7),.8) for w in(True,False)];q=dict(p=np.concatenate([a['p'],b['p']]),n=np.concatenate([a['n'],b['n']]),c=np.concatenate([a['c'],b['c']]),t=np.concatenate([a['t'],b['t']+len(a['p'])]));out[lod+r]=q;stat[lod+r]=len(q['t']);continue
            q=sheet(P,B[r],S.get('cs',.72)) if r=='paint' and S.get('img') else group(P,B[r],.72 if r in('paint','glass') else .8,r not in('paint','glass'))
            if q is not None:out[lod+r]=q;stat[lod+r]=len(q['t'])
    head=dict(id=k,L=round(float(ph[2]-pl[2]),3),W=round(float(ph[0]-pl[0]),3),roof=round(float(ph[1]),3),wr=round(wr,4),zf=round(zf,3),zr=round(zr,3),wx=round((xo+xi)/2,3),dx=round(dx,3),pl=PL,g={});raw=bytearray();sp=S.get('sp',4.2) if S.get('big') else 3.2
    if S.get('big'):head['s']=sp
    if S.get('img'):head['img']=1
    if S.get('ax3') is not None:head['zr2']=round(z3,3)
    def put(a):
        while len(raw)%4:raw.append(0)
        o=len(raw);raw.extend(a.tobytes());return o
    for r,q in out.items():
        n=len(q['p']);assert np.abs(q['p']).max()<sp,(r,np.abs(q['p']).max(0));i=q['t'].astype(np.uint32 if n>65535 else np.uint16)
        head['g'][r]=[n,int(q['t'].size),put(np.round(q['p']/sp*32767).astype(np.int16)),put(np.round(q['n']*127).astype(np.int8)),put(q['c']),put(i),int(n>65535)]+([put(q['u'])] if 'u' in q else [])
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);os.makedirs('/home/claude/game/src/assets/cars',exist_ok=True);open(f'/home/claude/game/src/assets/cars/{NAME.get(k,k)}.bin','wb').write(struct.pack('<I',len(h))+h+bytes(raw))
    print(k,{a:head[a] for a in('W','wr','wx','dx')},stat,(len(raw)>>10),'KB',flush=True)
if __name__=='__main__':
    for k in sys.argv[1:] or CARS:make(k)
