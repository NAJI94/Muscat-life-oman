import ex,sys,time
D='/home/claude/dl/';o=D+'obd-car-models/models/';l=D+'7-letters-racing/cars/';m=D+'ml-prestige/public/models/fleet/'
ex.SRC.update(db11=o+'astonmartin-db11.glb',a5=o+'audi-a5.glb',creta=o+'hyundai-creta.glb',sorento=o+'kia-sorento.glb',carnival=o+'kia-carnival.glb',discovery=o+'landrover-discovery.glb',eclass=o+'mercedes-classe-e.glb',sprinter=o+'mercedes-sprinter.glb',pajero=o+'mitsubishi-pajero.glb',master=o+'renault-master.glb',xc90=o+'volvo-xc90.glb',blazer=o+'gm-blazer.glb',xtrail=l+'rogue.glb',x5=l+'x5.glb',civic=l+'civic.glb',c8=l+'c8.glb',crv=l+'crv21.glb',gt500=l+'gt500.glb',r34=l+'r34.glb',r8=l+'r8.glb',supra=l+'supra.glb',bronco=l+'bronco.glb',chall=l+'chall.glb',modely=l+'modely.glb',rav4=D+'7-letters-racing/traffic/rav4.glb',tahoe=D+'7-letters-racing/traffic/tahoe.glb',amggt=m+'amggt.glb',f8=m+'f8.glb',g63=m+'g63.glb',rs3=m+'rs3.glb',rs6=m+'rs6.glb',urus=m+'urus.glb',m3=D+'3D-Garage/car/bmw_m3_g80_2025.glb')
m2=D+'mujassamat/data/'
ex.SRC.update(treeA=m2+'realistic-trees/preview.glb',treeB=m2+'tree/preview.glb',treeC=m2+'old-tree/preview.glb',thobe=m2+'man-in-thobe/preview.glb',robes=m2+'woman-in-robes/preview.glb',muslim=m2+'muslim-man-c1/preview.glb',cop=m2+'policeman/preview.glb',raptor=D+'oth/2024_ford_f_150_raptor_r/car.glb',model3=D+'blog_site/assets/models/model-3.glb')
IT=D+'ItaStudio/public/vehicles/'
for q in 'a7 model3 taycan eqe zeekr-7x zeekr-x haval-dog g70 e63-wagon cayman s90 db11 mclaren-720s huracan amg evo rx7 nsx celica legacy-bl'.split():ex.SRC['i_'+q]=IT+q+'.glb'
RV=D+'Revheadz/public/vehicles/'
for q in 'amg_c63 aventador_svj bmw_m3_e46 hellcat pagani_zonda lexus_lfa rotary_twin twin_turbo_i6 twin_turbo_v6 v10_supercar v12_gt subaru_sti superbike_i4 panigale_v4 ninja_h2 vtwin_cruiser'.split():ex.SRC['r_'+q]=RV+q+'/model.glb'
if __name__=='__main__':
    for k in sys.argv[1:]:
        t=time.time()
        try:ex.run([k])
        except Exception as e:print('FAIL',k,str(e)[:200])
        print(round(time.time()-t),flush=True)
