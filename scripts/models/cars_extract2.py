import ex,sys,time
D='/home/claude/dl/';o=D+'obd-car-models/models/';l=D+'7-letters-racing/cars/';m=D+'ml-prestige/public/models/fleet/'
ex.SRC.update(db11=o+'astonmartin-db11.glb',a5=o+'audi-a5.glb',creta=o+'hyundai-creta.glb',sorento=o+'kia-sorento.glb',carnival=o+'kia-carnival.glb',discovery=o+'landrover-discovery.glb',eclass=o+'mercedes-classe-e.glb',sprinter=o+'mercedes-sprinter.glb',pajero=o+'mitsubishi-pajero.glb',master=o+'renault-master.glb',xc90=o+'volvo-xc90.glb',blazer=o+'gm-blazer.glb',xtrail=l+'rogue.glb',x5=l+'x5.glb',civic=l+'civic.glb',c8=l+'c8.glb',crv=l+'crv21.glb',gt500=l+'gt500.glb',r34=l+'r34.glb',r8=l+'r8.glb',supra=l+'supra.glb',bronco=l+'bronco.glb',chall=l+'chall.glb',modely=l+'modely.glb',rav4=D+'7-letters-racing/traffic/rav4.glb',tahoe=D+'7-letters-racing/traffic/tahoe.glb',amggt=m+'amggt.glb',f8=m+'f8.glb',g63=m+'g63.glb',rs3=m+'rs3.glb',rs6=m+'rs6.glb',urus=m+'urus.glb',m3=D+'3D-Garage/car/bmw_m3_g80_2025.glb')
ex.SRC.update(raptor=D+'oth/2024_ford_f_150_raptor_r/car.glb',model3=D+'blog_site/assets/models/model-3.glb')
if __name__=='__main__':
    for k in sys.argv[1:]:
        t=time.time()
        try:ex.run([k])
        except Exception as e:print('FAIL',k,str(e)[:200])
        print(round(time.time()-t),flush=True)
