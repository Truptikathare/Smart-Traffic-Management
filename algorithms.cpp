#include <bits/stdc++.h>
using namespace std;

struct Road { string a,b; double time; int density; };
struct Edge { int to; double weight; };
vector<string> names={"A","B","C","D","E","F"};
int idx(const string& s){ for(int i=0;i<(int)names.size();i++) if(names[i]==s)return i; return -1; }

vector<Road> readRoads(){
 int n; if(!(cin>>n)) return {};
 vector<Road> roads;
 for(int i=0;i<n;i++){Road r;cin>>r.a>>r.b>>r.time>>r.density;roads.push_back(r);}
 return roads;
}
void dijkstra(const vector<Road>& roads,string source,string dest){
 int s=idx(source),t=idx(dest);if(s<0||t<0){cout<<"ERROR invalid junction";return;}
 vector<vector<Edge>> g(names.size());
 for(auto r:roads){int a=idx(r.a),b=idx(r.b);if(a<0||b<0)continue;
  // Density increases effective travel cost in the simulation.
  double w=r.time*(1.0+r.density/100.0);g[a].push_back({b,w});g[b].push_back({a,w});
 }
 vector<double>d(names.size(),1e18);vector<int>p(names.size(),-1);
 priority_queue<pair<double,int>,vector<pair<double,int>>,greater<pair<double,int>>>q;
 d[s]=0;q.push({0,s});
 while(!q.empty()){auto [du,u]=q.top();q.pop();if(du!=d[u])continue;
  for(auto e:g[u])if(d[u]+e.weight<d[e.to]){d[e.to]=d[u]+e.weight;p[e.to]=u;q.push({d[e.to],e.to});}
 }
 if(d[t]>=1e18){cout<<"ERROR no route";return;}
 vector<int>path;for(int v=t;v!=-1;v=p[v])path.push_back(v);reverse(path.begin(),path.end());
 cout<<fixed<<setprecision(2)<<"{\"path\":[";
 for(int i=0;i<(int)path.size();i++){if(i)cout<<",";cout<<"\""<<names[path[i]]<<"\"";}
 cout<<"],\"cost\":"<<d[t]<<"}";
}
void mergeSort(vector<Road>& a,int l,int r){
 if(l>=r)return;int m=(l+r)/2;mergeSort(a,l,m);mergeSort(a,m+1,r);
 vector<Road> tmp;int i=l,j=m+1;
 while(i<=m&&j<=r){if(a[i].density>=a[j].density)tmp.push_back(a[i++]);else tmp.push_back(a[j++]);}
 while(i<=m)tmp.push_back(a[i++]);while(j<=r)tmp.push_back(a[j++]);
 for(int k=0;k<(int)tmp.size();k++)a[l+k]=tmp[k];
}
vector<vector<int>> phases;
bool backtrack(vector<int>& current,int next,int n){
 if(next==n){phases.push_back(current);return true;}
 // At most two non-adjacent approaches can be green in one phase.
 for(int c=0;c<2;c++){
  if(c==1 && next>0 && current[next-1]==1)continue;
  current[next]=c;backtrack(current,next+1,n);
 }
 return true;
}
int main(int argc,char**argv){
 if(argc<2){cout<<"ERROR missing operation";return 0;}
 string op=argv[1];vector<Road> roads=readRoads();
 if(op=="route"&&argc>=4){dijkstra(roads,argv[2],argv[3]);}
 else if(op=="traffic"){
  mergeSort(roads,0,(int)roads.size()-1);
  cout<<"{\"sorted\":[";
  for(int i=0;i<(int)roads.size();i++){if(i)cout<<",";cout<<"{\"road\":\""<<roads[i].a<<"-"<<roads[i].b<<"\",\"density\":"<<roads[i].density<<"}";}
  cout<<"]}";
 }else if(op=="signals"){
  // Greedy proportional allocation: 120-second cycle, 10-second minimum per approach.
  vector<int>w;for(int i=0;i<min(4,(int)roads.size());i++)w.push_back(max(0,roads[i].density));
  int sum=accumulate(w.begin(),w.end(),0);if(sum==0)sum=1;vector<int>g(w.size(),10);
  for(int i=0;i<(int)w.size();i++)g[i]+=(int)(80.0*w[i]/sum);
  int used=accumulate(g.begin(),g.end(),0);if(!g.empty())g[0]+=120-used;
  cout<<"{\"green\":[";
  for(int i=0;i<(int)g.size();i++){if(i)cout<<",";cout<<g[i];}cout<<"]}";
 }else if(op=="phases"){
  vector<int>cur(4);backtrack(cur,0,4);
  cout<<"{\"phases\":[";
  bool first=true;for(auto p:phases){if(count(p.begin(),p.end(),1)>2)continue;if(!first)cout<<",";first=false;cout<<"[";bool f=true;for(int i=0;i<4;i++)if(p[i]){if(!f)cout<<",";f=false;cout<<"\"Approach "<<i+1<<"\"";}cout<<"]";}
  cout<<"]}";
 }else if(op=="benchmark"){
  auto start=chrono::high_resolution_clock::now();vector<Road> copy=roads;mergeSort(copy,0,(int)copy.size()-1);
  auto end=chrono::high_resolution_clock::now();auto us=chrono::duration_cast<chrono::microseconds>(end-start).count();
  cout<<"[{\"name\":\"Merge Sort\",\"time_us\":"<<us<<",\"complexity\":\"O(E log E)\"},";
  start=chrono::high_resolution_clock::now();vector<double>d(names.size(),1e9);d[0]=0;for(int k=0;k<(int)names.size();k++)for(auto r:roads){int a=idx(r.a),b=idx(r.b);if(a>=0&&b>=0){double w=r.time*(1+r.density/100.0);d[b]=min(d[b],d[a]+w);d[a]=min(d[a],d[b]+w);}}
  end=chrono::high_resolution_clock::now();us=chrono::duration_cast<chrono::microseconds>(end-start).count();
  cout<<"{\"name\":\"Route relaxation benchmark\",\"time_us\":"<<us<<",\"complexity\":\"O(VE) reference\"},";
  start=chrono::high_resolution_clock::now();vector<int>cur(4);phases.clear();backtrack(cur,0,4);end=chrono::high_resolution_clock::now();us=chrono::duration_cast<chrono::microseconds>(end-start).count();
  cout<<"{\"name\":\"Backtracking phases\",\"time_us\":"<<us<<",\"complexity\":\"O(2^n)\"}]";
 }else cout<<"ERROR invalid operation";
}
