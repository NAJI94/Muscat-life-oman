import sys;sys.path.insert(0,'/tmp')
from rd import rd
import numpy as np
d='/mnt/user-data/uploads/'
A=rd(d+'gnm_head.npz');B=rd(d+'gnm_openxr_head.npz')
print(np.abs(A['template_vertex_positions.npy']-B['template_vertex_positions.npy']).max(),np.abs(A['vertex_identity_basis.npy'][:126]-B['vertex_identity_basis.npy']).max())
print(A['identity_names.npy'][[0,125,126,169,170,173,252]],B['identity_names.npy'][-3:])
print(list(B['vertex_group_names.npy']));print((B['vertex_groups.npy']>.5).sum(1))
print(A['template_joint_positions.npy'])
np.savez('/home/claude/gnmh.npz',v=A['template_vertex_positions.npy'],idb=A['vertex_identity_basis.npy'],jv=A['template_joint_positions.npy'],jb=A['joint_identity_basis.npy'],ex=A['expression_basis.npy'],exn=A['expression_names.npy'],idn=A['identity_names.npy'],t=A['triangles.npy'],mir=B['mirror_indices.npy'],g=B['vertex_groups.npy'],gn=B['vertex_group_names.npy'],xr=B['expression_basis.npy'],xrn=B['expression_names.npy'])
