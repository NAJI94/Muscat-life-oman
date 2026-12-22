// quadric edge-collapse: stdin-free lib. simplify(V float[nv*3], nv, T int[nt*3], nt, target, border) in place; returns nt
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{double a[10];}Q;typedef struct{double c;int a,b,va,vb;}H;
static Q*q;static float*V;static int*T;static char*dead;static int*ver;static int**adj;static int*na,*ca;static H*hp;static int hn,hc;
static void push(H h){if(hn==hc){hc=hc?hc*2:1024;hp=realloc(hp,hc*sizeof(H));}int i=hn++;while(i){int p=(i-1)/2;if(hp[p].c<=h.c)break;hp[i]=hp[p];i=p;}hp[i]=h;}
static H pop(){H r=hp[0],h=hp[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].c<hp[c].c)c++;if(hp[c].c>=h.c)break;hp[i]=hp[c];i=c;}hp[i]=h;return r;}
static void pl(Q*o,double a,double b,double c,double d,double w){double k[10]={a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d};for(int i=0;i<10;i++)o->a[i]+=k[i]*w;}
static double ev(Q*o,double x,double y,double z){double*a=o->a;return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}
static void nrm(float*a,float*b,float*c,double*n){double u[3],v[3];for(int i=0;i<3;i++){u[i]=b[i]-a[i];v[i]=c[i]-a[i];}n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];}
static double best(int a,int b,float*p){Q s;for(int i=0;i<10;i++)s.a[i]=q[a].a[i]+q[b].a[i];double m=1e30;for(int k=0;k<5;k++){float t=k/4.f,x[3];for(int i=0;i<3;i++)x[i]=V[a*3+i]*(1-t)+V[b*3+i]*t;double e=ev(&s,x[0],x[1],x[2]);if(e<m){m=e;memcpy(p,x,12);}}double l=0;for(int i=0;i<3;i++){double d=V[a*3+i]-V[b*3+i];l+=d*d;}return m+l*1e-7;}
static void add(int v,int t){if(na[v]==ca[v]){ca[v]=ca[v]?ca[v]*2:8;adj[v]=realloc(adj[v],ca[v]*4);}adj[v][na[v]++]=t;}
static void cand(int a,int b){float p[3];H h={best(a,b,p),a,b,ver[a],ver[b]};push(h);}
int simplify(float*v,int nv,int*t,int nt,int target,double bw,char*lock){V=v;T=t;q=calloc(nv,sizeof(Q));dead=calloc(nt,1);ver=calloc(nv,4);adj=calloc(nv,sizeof(int*));na=calloc(nv,4);ca=calloc(nv,4);hn=0;
 for(int i=0;i<nt;i++){double n[3];nrm(v+t[i*3]*3,v+t[i*3+1]*3,v+t[i*3+2]*3,n);double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l<1e-14)l=1e-14;for(int k=0;k<3;k++)n[k]/=l;float*p=v+t[i*3]*3;for(int k=0;k<3;k++){pl(q+t[i*3+k],n[0],n[1],n[2],-(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]),l*.5+1e-9);add(t[i*3+k],i);}}
 for(int i=0;i<nt;i++)for(int k=0;k<3;k++){int a=t[i*3+k],b=t[i*3+(k+1)%3],c=0;for(int j=0;j<na[a];j++){int f=adj[a][j];for(int m=0;m<3;m++)if(t[f*3+m]==b)c++;}if(c==1){double n[3],e[3],d[3];nrm(v+t[i*3]*3,v+t[i*3+1]*3,v+t[i*3+2]*3,n);for(int m=0;m<3;m++)e[m]=v[b*3+m]-v[a*3+m];d[0]=e[1]*n[2]-e[2]*n[1];d[1]=e[2]*n[0]-e[0]*n[2];d[2]=e[0]*n[1]-e[1]*n[0];double l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-14,L2=e[0]*e[0]+e[1]*e[1]+e[2]*e[2];for(int m=0;m<3;m++)d[m]/=l;double w=-(d[0]*v[a*3]+d[1]*v[a*3+1]+d[2]*v[a*3+2]);pl(q+a,d[0],d[1],d[2],w,L2*bw);pl(q+b,d[0],d[1],d[2],w,L2*bw);}if(a<b||c==1)cand(a,b);}
 int live=nt;while(live>target&&hn){H h=pop();if(ver[h.a]!=h.va||ver[h.b]!=h.vb)continue;int a=h.a,b=h.b;if(lock&&(lock[a]||lock[b]))continue;float p[3];best(a,b,p);int bad=0;
  for(int s=0;s<2&&!bad;s++){int x=s?b:a,y=s?a:b;for(int j=0;j<na[x]&&!bad;j++){int f=adj[x][j];if(dead[f])continue;int*g=t+f*3;if(g[0]==y||g[1]==y||g[2]==y)continue;double n0[3],n1[3];float*c[3];for(int m=0;m<3;m++)c[m]=v+g[m]*3;nrm(c[0],c[1],c[2],n0);for(int m=0;m<3;m++)if(g[m]==x)c[m]=p;nrm(c[0],c[1],c[2],n1);double d=n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2],l0=sqrt(n0[0]*n0[0]+n0[1]*n0[1]+n0[2]*n0[2]),l1=sqrt(n1[0]*n1[0]+n1[1]*n1[1]+n1[2]*n1[2]);if(d<.25*l0*l1)bad=1;}}
  if(bad)continue;memcpy(v+a*3,p,12);for(int i=0;i<10;i++)q[a].a[i]+=q[b].a[i];ver[a]++;ver[b]++;
  for(int j=0;j<na[b];j++){int f=adj[b][j];if(dead[f])continue;int*g=t+f*3;int has=g[0]==a||g[1]==a||g[2]==a;for(int m=0;m<3;m++)if(g[m]==b)g[m]=a;if(has){dead[f]=1;live--;}else add(a,f);}na[b]=0;
  int k=0;for(int j=0;j<na[a];j++)if(!dead[adj[a][j]])adj[a][k++]=adj[a][j];na[a]=k;for(int j=0;j<k;j++)for(int m=0;m<3;m++){int o=t[adj[a][j]*3+m];if(o!=a)cand(a,o);}}
 int k=0;for(int i=0;i<nt;i++)if(!dead[i]){memmove(t+k*3,t+i*3,12);k++;}for(int i=0;i<nv;i++)free(adj[i]);free(adj);free(na);free(ca);free(q);free(dead);free(ver);free(hp);hp=0;hc=0;return k;}
