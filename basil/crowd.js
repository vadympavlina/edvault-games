// Скелети рухаються незалежно. Однакові деталі малюємо одним викликом WebGL
// для всього залу. Портрет у гардеробі завжди використовує повну геометрію.
const crowdMaterial=new T.MeshStandardMaterial({roughness:.84});
const batches=new Map(),partMatrix=new T.Matrix4(),crowdPoint=v3();
function batchFor(shape,material=crowdMaterial){
 let batch=batches.get(shape);
 if(!batch){
  batch={shape,material,parts:[],mesh:null};
  batches.set(shape,batch)
 }
 return batch
}
function prepareRig(actor){
 const parts=[];
 actor.root.traverse(obj=>{if(obj.isMesh)parts.push(obj)});
 actor.parts=parts.map(m=>{
  const joint=m.parent,shape=m.geometry,p=shape.parameters;
  const visibilityRoot=joint.parent===actor.book?actor.book:joint;
  const material=m.material===blobMat?blobMat:crowdMaterial;
  m.updateMatrix();m.removeFromParent();
  let small=shape;
  // На загальному плані обличчя має лише 12–25 пікселів у ширину.
  if(shape.type==='SphereGeometry'){
   const n=m.scale.x>.17?9:m.scale.x>.06?6:5;
   small=geometry('crowdBall'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.58)))
  }else if(shape.type==='CylinderGeometry'&&p.radialSegments>8){
   small=geometry('crowdTube'+p.radiusBottom,()=>new T.CylinderGeometry(1,p.radiusBottom,1,8))
  }else if(shape.type==='TorusGeometry'){
   small=geometry('crowdRing'+p.tube,()=>new T.TorusGeometry(1,p.tube,4,14))
  }
  return {joint,visibilityRoot,local:m.matrix,color:m.material.color,near:batchFor(shape,material),far:batchFor(small,material)}
 })
}
function fillBatch(batch){
 const {parts,shape,material}=batch;
 let mesh=batch.mesh;
 if(!parts.length){if(mesh)mesh.visible=false;return}
 if(!mesh||mesh.instanceMatrix.count<parts.length){
  if(mesh){mesh.removeFromParent();mesh.dispose()}
  const size=2**Math.ceil(Math.log2(Math.max(4,parts.length)));
  mesh=batch.mesh=new T.InstancedMesh(shape,material,size);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  mesh.receiveShadow=material!==blobMat;
  crowd.add(mesh)
 }
 mesh.visible=true;mesh.count=parts.length;
 for(let i=0;i<parts.length;i++){
  const part=parts[i];
  if(part.joint){
   partMatrix.multiplyMatrices(part.joint.matrixWorld,part.local);
   mesh.setMatrixAt(i,partMatrix);
   if(material!==blobMat)mesh.setColorAt(i,part.color)
  }else mesh.setMatrixAt(i,part.matrixWorld)
 }
 mesh.instanceMatrix.needsUpdate=true;
 if(mesh.instanceColor){
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.instanceColor.needsUpdate=true
 }
 parts.length=0
}
function drawCrowd(){
 cast.updateMatrixWorld();
 const detail=scale3*renderer.getPixelRatio()>(viewVersion===stableView?85:145);
 const right=1+1.6*scale3/W,bottom=1+2.1*scale3/H;
 function submit(a){
  if(!a.root.visible)return;
  crowdPoint.copy(a.root.position);crowdPoint.y+=.55;crowdPoint.project(camera);
  if(Math.abs(crowdPoint.x)>right||Math.abs(crowdPoint.y)>bottom)return;
  for(const part of a.parts){
   if(part.visibilityRoot.visible)(detail?part.near:part.far).parts.push(part)
  }
 }
 for(const a of people.values())submit(a);
 for(const a of walkers)submit(a);
 for(const {g} of meals.values()){
  crowdPoint.setFromMatrixPosition(g.matrixWorld).project(camera);
  if(Math.abs(crowdPoint.x)>right||Math.abs(crowdPoint.y)>bottom)continue;
  const model=g.children[0];
  batchFor(model.geometry,standard).parts.push(model)
 }
 for(const batch of batches.values())fillBatch(batch)
}
