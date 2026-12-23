// Offline cosine-hemisphere integrator, local to a rigid assembly.
// Reads indexed triangles from stdin, emits RGB indirect-light factors only.
// Directional lighting, visibility of the sun and specular stay live in WebGL.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
using namespace std;
struct V{
  float x,y,z;
  const float& operator[](int i)const{return (&x)[i];}
  float& operator[](int i){return (&x)[i];}
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(float a)const{return {x*a,y*a,z*a};}
  V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-b.y*a.z,a.z*b.x-b.z*a.x,a.x*b.y-b.x*a.y};}
V unit(V a){return a*(1.f/sqrtf(max(1e-15f,dot(a,a))));}
struct Tri {V a,d,e,n,c,mid;};
struct Box{
  V lo{1e20,1e20,1e20},hi{-1e20,-1e20,-1e20};
  void add(V p){for(int j=0;j<3;j++){lo[j]=min(lo[j],p[j]);hi[j]=max(hi[j],p[j]);}}
  bool touches(V p,V inv,float dist)const{
    V a=(lo-p)*inv,b=(hi-p)*inv;
    float t0=max(max(min(a.x,b.x),min(a.y,b.y)),max(.0f,min(a.z,b.z)));
    float t1=min(min(max(a.x,b.x),max(a.y,b.y)),min(dist,max(a.z,b.z)));
    return t1>=t0;
  }
};
struct Node{Box box;int first,end,left=-1,right=-1,axis=0;};
vector<Node> nodes;
vector<Tri> faces;
int build(int i,int j){
  Node n;n.first=i;n.end=j;
  int k=nodes.size();nodes.emplace_back();
  Box centers;
  for(int t=i;t<j;t++){
    auto& f=faces[t];n.box.add(f.a);n.box.add(f.a+f.d);n.box.add(f.a+f.e);centers.add(f.mid);
  }
  if(j-i>6){
    V s=centers.hi-centers.lo;
    int ax=s.y>s.x?1:0; if(s.z>s[ax])ax=2;n.axis=ax;
    int m=(i+j)/2;
    nth_element(faces.begin()+i,faces.begin()+m,faces.begin()+j,[=](const Tri&a,const Tri&b){return a.mid[ax]<b.mid[ax];});
    n.left=build(i,m);n.right=build(m,j);
  }
  nodes[k]=n;return k;
}
int trace(V p,V d,float& dist){
  V inv{1.f/(d.x+1e-16f),1.f/(d.y+1e-16f),1.f/(d.z+1e-16f)};
  int stack[96]={0},top=1,best=-1;
  while(top){
    auto& n=nodes[stack[--top]];
    if(!n.box.touches(p,inv,dist))continue;
    if(n.left>=0){
      bool positive=d[n.axis]>0;stack[top++]=positive?n.right:n.left;stack[top++]=positive?n.left:n.right;
      continue;
    }
    for(int j=n.first;j<n.end;j++){
      auto& f=faces[j];
      V h=cross(d,f.e),delta=p-f.a;float det=dot(f.d,h);
      if(fabsf(det)<1e-10)continue;
      float invdet=1.f/det,u=dot(delta,h)*invdet;if(u<0||u>1)continue;
      V q=cross(delta,f.d);
      float v=dot(d,q)*invdet;if(v<0||u+v>1)continue;
      float t=dot(f.e,q)*invdet;
      if(t>1e-5f&&t<dist){dist=t;best=j;}
    }
  }
  return best;
}
template<class T> vector<T> readArray(size_t n){
  vector<T> a(n); if(fread(a.data(),sizeof(T),n,stdin)!=n)exit(1);return a;
}
int main(int argc,char** argv){
  int N=atoi(argv[1]),K=atoi(argv[2]),samples=atoi(argv[3]);
  float R=atof(argv[4]),epsilon=R*.0012f;
  bool curved=argc>5&&atoi(argv[5]);
  auto pos=readArray<V>(N),normal=readArray<V>(N),color=readArray<V>(N);
  auto index=readArray<int>(K);
  vector<V> center(N);vector<float> count(N);
  for(int i=0;i<K;i+=3){
    int a=index[i],b=index[i+1],c=index[i+2];
    V A=pos[a],B=pos[b],C=pos[c],mid=(A+B+C)*(1.f/3);
    faces.push_back({A,B-A,C-A,unit(cross(B-A,C-A)),(color[a]+color[b]+color[c])*(1.f/3),mid});
    for(int k:{a,b,c}){center[k]=center[k]+mid;count[k]++;}
  }
  build(0,faces.size());
  vector<V> dirs;
  for(int i=0;i<samples;i++){
    float r=sqrtf((i+.5f)/samples),theta=i*2.39996323f;
    dirs.push_back({r*cosf(theta),r*sinf(theta),sqrtf(1.f-r*r)});
  }
  vector<unsigned char> bytes(N*3);
  for(int i=0;i<N;i++){
    V n=unit(normal[i]),A=unit(cross(n,fabsf(n.z)>.8?V{1,0,0}:V{0,0,1})),B=cross(n,A);
    V p=pos[i]+n*epsilon;
    V toCenter=center[i]*(1.f/max(1.f,count[i]))-pos[i];
    float span=sqrtf(dot(toCenter,toCenter));
    // At a long floor plate, a corner can be buried in a perpendicular
    // web. Move into the visible face to sample its interior as well.
    // On a small convex surface the neighbours' centroid can be
    // inside the mesh. Project the sampling step onto the tangent plane.
    if(curved)toCenter=toCenter-n*min(0.f,dot(toCenter,n));
    p=p+toCenter*.16f;
    V energy{};
    for(V w:dirs){
      V d=A*w.x+B*w.y+n*w.z;
      float dist=R;int hit=trace(p,d,dist);
      V illumination{1,1,1};
      if(hit>=0){
        const Tri& f=faces[hit];
        float occlusion=1.f-dist/R;
        float sky=.24f+.76f*max(.0f,f.n.y*.5f+.5f);
        // One diffuse bounce from the hit material. Light leaks through
        // thin plates are suppressed by requiring front-facing hits.
        V incident=f.c*V{1.f,.97f,.91f}*(sky*(dot(d,f.n)<0?.61f:0.f));
        illumination=illumination*(1.f-occlusion)+incident*occlusion;
      }
      energy=energy+illumination;
    }
    for(int j=0;j<3;j++){
      float k=.12f+.88f*powf(energy[j]/samples,1.13f);
      float faceFill=.10f+.56f*clamp((span-.09f)/.8f,0.f,1.f);
      k=k*(1.f-faceFill)+faceFill;
      bytes[3*i+j]=uint8_t(clamp(lroundf(k*255),0l,255l));
    }
  }
  fwrite(bytes.data(),1,bytes.size(),stdout);
}
