"""
Turn the EgireRobotics Fusion mesh exports (the *_mesh.json files next to each design in
D:\\EgireRobotics_Hardware\\Five_inch_frame_design) into small binary glTF files the website can load.

    python scripts/cad_to_glb.py [path to Five_inch_frame_design]

Writes public/models/egire-2207-motor.glb, nazgul5-quad.glb and prop-5143.glb.
Only numpy is needed. Units stay millimetres and Z stays up, as in Fusion; the web scene turns them.
Every part is one node named after the part, with `extras` (material, mass, group) for the lesson to read.
The name is in `extras.name` too, because a glTF loader may tidy node names (three.js turns spaces into _ and drops : and /).
Nothing in the hardware folder is changed: the JSON files are only read.
"""
import json
import os
import re
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else r'D:\EgireRobotics_Hardware\Five_inch_frame_design'
OUT = os.path.join(HERE, '..', 'public', 'models')

# colour (linear-ish sRGB 0..1), metalness, roughness for each kind of material
LOOK = {
    'anodised': ([0.035, 0.037, 0.042], 0.85, 0.22),  # the motor bell: gunmetal (Fusion render)
    'orange': ([0.95, 0.22, 0.02], 0.55, 0.32),       # the unibell top: orange anodised
    'base': ([0.06, 0.062, 0.07], 0.8, 0.35),         # the base: dark satin anodised
    'blue': ([0.05, 0.25, 0.85], 0.0, 0.5),           # threadlock patch
    'aluminium': ([0.70, 0.72, 0.75], 0.9, 0.35),
    'steel': ([0.55, 0.56, 0.58], 0.95, 0.3),
    'stator': ([0.30, 0.31, 0.33], 0.8, 0.45),
    'copper': ([0.85, 0.45, 0.20], 1.0, 0.3),
    'magnet': ([0.62, 0.64, 0.66], 0.9, 0.25),
    'titanium': ([0.52, 0.50, 0.47], 0.9, 0.35),
    'nylon': ([0.85, 0.82, 0.70], 0.0, 0.6),
    'wire': ([0.12, 0.12, 0.13], 0.0, 0.55),
    'tin': ([0.78, 0.78, 0.80], 1.0, 0.3),
    'carbon': ([0.06, 0.065, 0.07], 0.2, 0.45),
    'black': ([0.05, 0.05, 0.055], 0.1, 0.6),
    'board': ([0.04, 0.22, 0.10], 0.1, 0.55),
    'chip': ([0.08, 0.08, 0.09], 0.2, 0.5),
    'prop': ([0.75, 0.03, 0.03], 0.0, 0.18, 0.82),   # polycarbonate, clear with a translucent red finish (prop handbook)
    'prop_ccw': ([0.75, 0.03, 0.03], 0.0, 0.18, 0.82),
    'battery': ([0.10, 0.12, 0.16], 0.1, 0.6),
    'rubber': ([0.10, 0.10, 0.10], 0.0, 0.9),
    'red': ([0.75, 0.10, 0.08], 0.0, 0.5),
    'yellow': ([0.95, 0.75, 0.10], 0.0, 0.5),
}


class Glb:
    def __init__(self):
        self.bin = bytearray()
        self.views, self.accessors, self.meshes, self.nodes, self.materials = [], [], [], [], []
        self.mat_index = {}
        self.dequant = []  # per mesh: (translation, scale) that turns its 16-bit positions back into millimetres

    def _view(self, data, target, stride=None):
        while len(self.bin) % 4:
            self.bin.append(0)
        view = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data), 'target': target}
        if stride:
            view['byteStride'] = stride
        self.views.append(view)
        self.bin += data
        return len(self.views) - 1

    def material(self, look):
        if look not in self.mat_index:
            rgb, metal, rough, *alpha = LOOK[look] if isinstance(look, str) else look
            a = alpha[0] if alpha else 1.0
            m = {'name': look if isinstance(look, str) else f'mat{len(self.materials)}',
                 'pbrMetallicRoughness': {'baseColorFactor': list(rgb) + [a], 'metallicFactor': metal, 'roughnessFactor': rough}}
            if a < 1:
                m['alphaMode'] = 'BLEND'
            self.materials.append(m)
            self.mat_index[look] = len(self.materials) - 1
        return self.mat_index[look]

    def mesh(self, name, nodes, tris, look):
        p = np.asarray(nodes, np.float32).reshape(-1, 3)
        t = np.asarray(tris, np.int64).reshape(-1, 3)
        # smooth normals inside each face of the solid: Fusion gives every face its own vertices, so edges stay sharp
        n = np.zeros_like(p)
        fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
        for k in range(3):
            np.add.at(n, t[:, k], fn)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        idx = t.astype(np.uint16 if len(p) < 65536 else np.uint32).ravel()
        # KHR_mesh_quantization: positions as 16-bit integers (about 0.005 mm steps here) and normals as 8-bit, padded to 4 bytes.
        # The mesh's own node undoes the scale (see `quantised`), so a viewer that knows the extension draws it at the true size.
        lo, hi = p.min(0), p.max(0)
        step = np.maximum(hi - lo, 1e-6) / 65534.0
        q = np.zeros((len(p), 4), np.int16)
        q[:, :3] = np.round((p - lo) / step - 32767).astype(np.int16)
        nq = np.zeros((len(p), 4), np.int8)
        nq[:, :3] = np.round(n * 127).astype(np.int8)
        pv = self._view(q.tobytes(), 34962, 8)
        nv = self._view(nq.tobytes(), 34962, 4)
        iv = self._view(idx.tobytes(), 34963)
        a = len(self.accessors)
        self.accessors += [
            {'bufferView': pv, 'componentType': 5122, 'count': len(p), 'type': 'VEC3', 'min': [-32767] * 3, 'max': [32767] * 3},
            {'bufferView': nv, 'componentType': 5120, 'normalized': True, 'count': len(p), 'type': 'VEC3'},
            {'bufferView': iv, 'componentType': 5123 if idx.dtype == np.uint16 else 5125, 'count': len(idx), 'type': 'SCALAR'},
        ]
        self.meshes.append({'name': name, 'primitives': [{'attributes': {'POSITION': a, 'NORMAL': a + 1}, 'indices': a + 2, 'material': self.material(look)}]})
        self.dequant.append(((lo + 32767 * step).tolist(), step.tolist()))
        return len(self.meshes) - 1

    def quantised(self, mesh):
        """A node that draws `mesh` at its true size in millimetres."""
        t, sc = self.dequant[mesh]
        return self.node(name=self.meshes[mesh]['name'] + ' (geometry)', mesh=mesh, translation=t, scale=sc)

    def node(self, **kw):
        self.nodes.append({k: v for k, v in kw.items() if v is not None})
        return len(self.nodes) - 1

    def write(self, path, roots):
        while len(self.bin) % 4:
            self.bin.append(0)
        doc = {
            'asset': {'version': '2.0', 'generator': 'EgireRobotics cad_to_glb.py'},
            'scene': 0, 'scenes': [{'nodes': roots}], 'nodes': self.nodes, 'meshes': self.meshes,
            'materials': self.materials, 'accessors': self.accessors, 'bufferViews': self.views,
            'buffers': [{'byteLength': len(self.bin)}],
            'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
        }
        js = json.dumps(doc, separators=(',', ':')).encode()
        js += b' ' * (-len(js) % 4)
        total = 12 + 8 + len(js) + 8 + len(self.bin)
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, total))
            f.write(struct.pack('<II', len(js), 0x4E4F534A) + js)
            f.write(struct.pack('<II', len(self.bin), 0x004E4942) + bytes(self.bin))
        print(f'{os.path.basename(path)}: {total / 1024:.0f} KB, {len(self.nodes)} nodes, {len(self.meshes)} meshes')


def column_major(m):
    """Fusion gives a row-major 4x4; glTF wants column-major."""
    return np.asarray(m, float).reshape(4, 4).T.ravel().tolist()


# ------------------------------------------------------------------ the 2207 motor
MOTOR_LOOK = {
    'Base': 'base', 'Bell': 'anodised', 'Unibell Top': 'orange', 'Shaft 5mm Ti': 'titanium', 'C-Clip': 'steel',
    'Bearing 684ZZ': 'steel', 'Magnet N52': 'magnet', 'Screw M3x6': 'steel',
}
MOTOR_BODY_LOOK = {'Stator core': 'stator', 'Nut steel': 'steel', 'Nylon insert': 'nylon', 'Threadlock patch': 'blue'}


def motor_body_look(comp, body):
    if body in MOTOR_BODY_LOOK:
        return MOTOR_BODY_LOOK[body]
    if body.startswith('Winding'):
        return 'copper'
    if comp == 'Phase Wires':
        return 'tin' if 'tinned' in body else 'wire'
    return MOTOR_LOOK.get(comp, 'steel')


def motor():
    d = json.load(open(os.path.join(SRC, 'Egire_2207_Motor', 'Egire_2207_Motor_mesh.json')))
    g = Glb()
    shared = {}  # one copy of each component's meshes, used by every occurrence (14 magnets, 4 screws, 2 bearings)
    for name, comp in d['components'].items():
        kids = []
        for b in comp['bodies']:
            m = g.mesh(b['name'], b['nodes'], b['tris'], motor_body_look(name, b['name']))
            kids.append((b['name'], m, b['mass_g']))
        shared[name] = (kids, comp['material'])
    roots = []
    for key, occ in d['occurrences'].items():
        kids, material = shared[occ['comp']]
        children = [g.node(name=f'{key} / {bn}', children=[g.quantised(m)], extras={'name': f'{key} / {bn}', 'body': bn, 'mass_g': round(mass, 3)}) for bn, m, mass in kids]
        mass = sum(k[2] for k in kids)
        roots.append(g.node(name=key, matrix=column_major(occ['matrix']), children=children,
                            extras={'name': key, 'component': occ['comp'], 'material': material, 'mass_g': round(mass, 3)}))
    g.write(os.path.join(OUT, 'egire-2207-motor.glb'), roots)


# ------------------------------------------------------------------ the Nazgul5-style quad
def quad_look(occ, body):
    b = body.lower()
    if occ.startswith('Frame'):
        return 'aluminium' if 'standoff' in b else 'carbon'
    if occ.startswith('Motor'):
        return {'motor bell': 'anodised', 'bell cap': 'orange', 'motor base': 'base', 'shaft m5': 'titanium'}.get(b, 'steel')
    if occ.startswith('Prop'):
        return 'prop'
    if occ.startswith('Stack'):
        if 'bolt' in b: return 'steel'
        if 'grommet' in b: return 'rubber'
        if 'board' in b or 'controller' in b: return 'board'
        if 'shield' in b: return 'aluminium'
        if 'usb' in b: return 'steel'
        return 'chip'
    if occ.startswith('Receiver'):
        return 'board'
    if occ.startswith('FPV Camera'):
        return 'black' if 'lens m12' not in b else 'chip'
    if occ.startswith('VTX Antenna'):
        return 'steel' if 'connector' in b else 'black'
    if occ.startswith('Battery'):
        if 'xt60' in b: return 'yellow'
        if 'lipo' in b: return 'battery'
        if 'pad' in b: return 'rubber'
        return 'red'
    return 'steel'


def quad():
    d = json.load(open(os.path.join(SRC, 'Nazgul5_Quad', 'Nazgul5_Quad_mesh.json')))
    bodies = d['bodies']
    # each motor's shaft centre: the spinning parts of that motor and its propeller turn about it
    shafts = {}
    for b in bodies:
        if b['name'] == 'Shaft M5':
            p = np.array(b['nodes']).reshape(-1, 3)
            shafts[b['occ']] = ((p.min(0) + p.max(0)) / 2)[:2]
    g = Glb()
    groups = {}
    for b in bodies:
        occ, name = b['occ'], b['name']
        p = np.array(b['nodes'], float).reshape(-1, 3)
        pivot = np.zeros(3)
        spins = occ.startswith('Prop') or (occ.startswith('Motor') and name != 'Motor base')
        if spins:
            centre = (p.min(0) + p.max(0)) / 2
            motor_occ = occ if occ.startswith('Motor') else min(shafts, key=lambda k: np.linalg.norm(shafts[k] - centre[:2]))
            pivot[:2] = shafts[motor_occ]
            p = p - pivot
        m = g.mesh(name, p.ravel(), b['tris'], quad_look(occ, name))
        motor_no = None
        if spins:
            motor_no = int((occ if occ.startswith('Motor') else motor_occ).split(':')[1])
        n = g.node(name=f'{occ} / {name}', children=[g.quantised(m)], translation=pivot.tolist() if spins else None,
                   extras={'name': f'{occ} / {name}', 'body': name, 'volume_mm3': round(b['volume_mm3'], 1), 'spins': spins, 'motor': motor_no})
        groups.setdefault(occ, []).append(n)
    roots = [g.node(name=occ, children=kids, extras={'name': occ, 'component': occ.split(':')[0]}) for occ, kids in groups.items()]
    g.write(os.path.join(OUT, 'nazgul5-quad.glb'), roots)


# ------------------------------------------------------------------ the 5143 props
def props():
    g = Glb()
    roots = []
    for folder, file, look in (('CW_Prop', 'CW_Propeller_5143_mesh.json', 'prop'), ('CCW_Prop', 'CCW_Propeller_5143_mesh.json', 'prop_ccw')):
        d = json.load(open(os.path.join(SRC, folder, file)))
        m = g.mesh(d['name'], d['nodes'], d['tris'], look)
        roots.append(g.node(name=d['name'], children=[g.quantised(m)], extras={'name': d['name'], 'material': d.get('material', ''), 'mass_g': round(d.get('mass_g', 0), 2)}))
    g.write(os.path.join(OUT, 'prop-5143.glb'), roots)


# ------------------------------------------------------------------ the ER60 ESC and ER-H7 flight controller (KiCad)
HW = os.path.normpath(os.path.join(SRC, '..'))
KICAD_CLI = next((p for p in (
    r'C:\Program Files\KiCad\10.0\bin\kicad-cli.exe',
    os.path.expandvars(r'%LOCALAPPDATA%\Programs\KiCad\10.0\bin\kicad-cli.exe'),
) if os.path.exists(p)), 'kicad-cli')
BOARDS = (
    ('ESC_design', 'hardware/ER60_4IN1.kicad_pcb', 'fab/ER60_4IN1_RevA_BOM.csv', 'er60-esc.glb'),
    ('FC_design', 'hardware/ER_H7_FC.kicad_pcb', 'fab/ER_H7_FC_RevA_BOM.csv', 'er-h7-fc.glb'),
)


def read_glb(path):
    data = open(path, 'rb').read()
    n = struct.unpack('<I', data[12:16])[0]
    doc = json.loads(data[20:20 + n])
    binary = data[20 + n + 8:]
    sizes = {5126: (np.float32, 4), 5125: (np.uint32, 4), 5123: (np.uint16, 2), 5121: (np.uint8, 1)}
    comps = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

    def accessor(i):
        a = doc['accessors'][i]
        v = doc['bufferViews'][a['bufferView']]
        dt, sz = sizes[a['componentType']]
        k = comps[a['type']]
        start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = v.get('byteStride', sz * k)
        raw = np.frombuffer(binary, np.uint8, count=stride * (a['count'] - 1) + sz * k, offset=start)
        if stride == sz * k:
            return np.frombuffer(raw.tobytes(), dt).reshape(a['count'], k) if k > 1 else np.frombuffer(raw.tobytes(), dt)
        rows = np.lib.stride_tricks.as_strided(raw, (a['count'], sz * k), (stride, 1))
        return np.frombuffer(rows.copy().tobytes(), dt).reshape(a['count'], k)
    return doc, accessor


def node_matrix(nd):
    if 'matrix' in nd:
        return np.array(nd['matrix'], float).reshape(4, 4).T
    m = np.eye(4)
    if 'scale' in nd:
        m = np.diag(list(nd['scale']) + [1]) @ m
    if 'rotation' in nd:
        x, y, z, w = nd['rotation']
        r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        rm = np.eye(4)
        rm[:3, :3] = r
        m = rm @ m
    if 'translation' in nd:
        t = np.eye(4)
        t[:3, 3] = nd['translation']
        m = t @ m
    return m


def read_bom(path):
    import csv
    parts = {}
    for row in csv.DictReader(open(path, encoding='utf-8')):
        for ref in row['Designator'].split(','):
            parts[ref.strip()] = {'value': row['Comment'], 'mpn': row['MPN'], 'maker': row['Manufacturer'], 'desc': row['Description']}
    return parts


def mount_centre(pcb):
    text = open(pcb, encoding='utf-8').read()
    pts = re.findall(r'\(footprint "[^"]*Hole[^"]*"[^()]*(?:\([^()]*\)[^()]*)*?\(at ([-\d.]+) ([-\d.]+)', text)
    pts = np.array([[float(x), float(y)] for x, y in pts])
    return pts.mean(0) if len(pts) else None


def layer_name(rgba):
    r, g, b, a = rgba
    if a < 0.95 and r > 0.9:
        return 'Silkscreen'
    if a < 0.95:
        return 'Solder mask'
    if abs(r - 0.5) < 0.02 and abs(g - 0.5) < 0.02 and abs(b - 0.5) < 0.02:
        return 'Pads (gold plated)'  # KiCad draws copper pads plain grey
    return 'Board (FR-4)'


def boards():
    import shutil
    import subprocess
    import tempfile
    for folder, pcb_rel, bom_rel, out in BOARDS:
        pcb = os.path.join(HW, folder, pcb_rel)
        bom = read_bom(os.path.join(HW, folder, bom_rel))
        centre = mount_centre(pcb)  # mm, KiCad page coordinates; the stack holes' centre becomes the origin
        with tempfile.TemporaryDirectory() as tmp:  # KiCad works on a copy, so the hardware folder is never written to
            copy = os.path.join(tmp, os.path.basename(pcb))
            shutil.copy(pcb, copy)
            glb = os.path.join(tmp, 'board.glb')
            subprocess.run([KICAD_CLI, 'pcb', 'export', 'glb', '-f', '--include-soldermask', '--include-silkscreen',
                            '--include-pads', '-o', glb, copy], check=True, capture_output=True)
            doc, accessor = read_glb(glb)
        # KiCad writes metres with Y up (KiCad x -> x, board up -> y, KiCad y -> z). Turn it into millimetres with Z up.
        to_mm = np.array([[1000, 0, 0, -centre[0]], [0, 0, -1000, centre[1]], [0, 1000, 0, 0], [0, 0, 0, 1]], float)
        g = Glb()
        roots = []
        root = doc['nodes'][doc['scenes'][0]['nodes'][0]]
        layers = {}
        shapes = {}  # identical part shapes (110 resistors, 24 MOSFETs...) are stored once and placed many times

        def gather(i, m, groups):
            d = doc['nodes'][i]
            if 'mesh' in d:
                for p in doc['meshes'][d['mesh']]['primitives']:
                    mat = doc['materials'][p['material']]['pbrMetallicRoughness']
                    key = tuple(round(c, 3) for c in mat['baseColorFactor']) + (round(mat.get('metallicFactor', 0), 2), round(mat.get('roughnessFactor', 0.5), 2))
                    pos = accessor(p['attributes']['POSITION']).astype(float)
                    pos = (np.c_[pos, np.ones(len(pos))] @ m.T)[:, :3]
                    idx = accessor(p['indices']).astype(np.int64)
                    bucket = groups.setdefault(key, [[], [], 0])
                    bucket[0].append(pos)
                    bucket[1].append(idx + bucket[2])
                    bucket[2] += len(pos)
            for c in d.get('children', []):
                gather(c, m @ node_matrix(doc['nodes'][c]), groups)

        for top in root['children']:
            nd = doc['nodes'][top]
            name = nd.get('name', '')
            if name.startswith('=>'):
                # the board itself and its layers: flat sheets already in place
                groups = {}
                gather(top, to_mm @ node_matrix(nd), groups)
                for key, (pos, idx, _) in groups.items():
                    rgba, metal, rough = key[:4], key[4], key[5]
                    layer = layer_name(rgba)
                    look = (tuple(rgba[:3]), metal, rough, rgba[3])
                    p, t = np.vstack(pos), np.concatenate(idx).reshape(-1, 3)
                    if layer != 'Board (FR-4)':
                        # flat layers: KiCad repeats a corner for every triangle that uses it, so join the repeats
                        keys = np.round(p * 1000).astype(np.int64)
                        _, first, inverse = np.unique(keys, axis=0, return_index=True, return_inverse=True)
                        p, t = p[first], inverse.reshape(-1)[t]
                        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
                    if layer == 'Pads (gold plated)':
                        # keep only the faces you can see: the top of a top pad and the underside of a bottom pad.
                        # The walls of the plated holes and the faces lying on the board are most of the file.
                        n = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
                        cz = p[t].mean(1)[:, 2]
                        flat = np.abs(n[:, 2]) > 0.9 * np.linalg.norm(n, axis=1) + 1e-12
                        t = t[flat & (((cz > 0.8) & (n[:, 2] > 0)) | ((cz <= 0.8) & (n[:, 2] < 0)))]
                        used, t = np.unique(t, return_inverse=True)
                        p, t = p[used], t.reshape(-1, 3)
                        look = ((0.83, 0.66, 0.26), 1.0, 0.28, 1.0)  # ENIG gold, as ordered (README: surface finish ENIG)
                    if len(t):
                        layers.setdefault(layer, []).append(g.mesh(layer, p.ravel(), t.ravel(), look))
                continue
            # a component: its shape in its own frame, placed by its node's matrix
            groups = {}
            gather(top, np.eye(4), groups)
            place = to_mm @ node_matrix(nd)
            kids = []
            for key, (pos, idx, _) in groups.items():
                rgba, metal, rough = key[:4], key[4], key[5]
                p, t = np.vstack(pos), np.concatenate(idx)
                sig = (key, p.shape, hash(np.round(p, 7).tobytes()), hash(t.tobytes()))
                if sig not in shapes:
                    shapes[sig] = g.mesh(name, (p * 1000).ravel(), t, (tuple(rgba[:3]), metal, rough, rgba[3]))
                kids.append(g.quantised(shapes[sig]))
            centre = place @ np.array([0, 0, 0, 1.0])
            info = bom.get(name, {})
            scale = np.diag([0.001, 0.001, 0.001, 1])  # the shape was stored in millimetres
            roots.append(g.node(name=name, matrix=(place @ scale).T.ravel().tolist(), children=kids,
                                extras={'name': name, 'ref': name, 'side': 'top' if centre[2] > 0.8 else 'bottom', **info}))
        for layer, meshes in layers.items():
            roots.append(g.node(name=layer, children=[g.quantised(m) for m in meshes], extras={'name': layer, 'layer': True}))
        g.write(os.path.join(OUT, out), roots)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    motor()
    quad()
    props()
    boards()
