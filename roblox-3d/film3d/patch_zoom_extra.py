# beyond the edge of the painted map the sea is plain deep blue (its last pixels were smeared into dark streaks)
from lib import rgb
wm=bpy.data.materials['water']; t=NT(wm.node_tree); im=next(x for x in t.n if x.type=='TEX_IMAGE'); to=[l.to_socket for l in im.outputs[0].links]
g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); X,Y=s.outputs[0],s.outputs[1]
def out_of(v,lo,hi): return t.math('SUBTRACT',v,lo) if hi is None else None
e=t.math('MAXIMUM',t.math('MAXIMUM',t.math('DIVIDE',t.math('SUBTRACT',11.0,X),2.4),t.math('DIVIDE',t.math('SUBTRACT',X,62.0),3.0)),t.math('DIVIDE',t.math('SUBTRACT',Y,55.0),2.5)); e=t.math('MINIMUM',t.math('MAXIMUM',e,0.0),1.0)
c=t.mix(e,im.outputs[0],rgb('#12406f'))
for q_ in to: t.link(c,q_)
# seen from high above, the balls lean back and look up at us, so we see faces and not only the tops of the crowns
for n_,am in(('egypt',.50),('persia',.50),('greece',.45)):
    o=bpy.data.objects[n_+'_sq']; v=np.stack([ev(o,'rotation_euler',i) if any(f.data_path=='rotation_euler' and f.array_index==i for f in _bag(o).fcurves) else np.full(N,o.rotation_euler[i]) for i in range(3)],1)
    v[:,0]-=am*W; rebake(o,'rotation_euler',v)
# while Persia crosses the map we look from the south: Greece turns to face us, and turns back before he lands
o=bpy.data.objects['greece']; v=np.stack([ev(o,'rotation_euler',i) if any(f.data_path=='rotation_euler' and f.array_index==i for f in _bag(o).fcurves) else np.full(N,o.rotation_euler[i]) for i in range(3)],1)
v[:,2]-=math.radians(52)*W*(T<14); rebake(o,'rotation_euler',v)
