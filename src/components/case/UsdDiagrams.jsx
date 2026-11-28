// Diagrams for the USD structure write-up (Painted Ladies + synthetic data pages).
import { useState } from 'react'

// ---------------------------------------------------------------- pipeline: SOPs -> Solaris -> outputs
const FLOW = [
  {
    title: 'Geometry (SOPs)',
    steps: [
      ['victorian_house ×7', 'every face labelled as it is built: what it is, which object, its parent'],
      ['street_build', 'the street, plus one point per foliage blob and per lamp post'],
      ['blob / lamp copies', '8 blob shapes and 1 lamp asset, copied onto those points as packed instances'],
      ['usd_structure', 'a USD path per object, from its labels: house_0/door_300'],
    ],
  },
  {
    title: 'USD stage (Solaris)',
    steps: [
      ['SOP Import', 'materials become subsets inside each mesh; foliage becomes one PointInstancer'],
      ['lamp import', 'lamp posts become native instances of one shared asset'],
      ['sfh_semantics', 'class labels Isaac Sim / Replicator can read, ids, model kinds'],
      ['materials, looks, lights', 'MaterialX bound per subset, then Karma'],
    ],
  },
  {
    title: 'Outputs',
    steps: [
      ['renders', 'beauty frames in four lighting looks'],
      ['synth_render', 'label passes and a COCO dataset per seed and camera'],
      ['usd_publish', 'a payload package: one file per house, 16 MB'],
    ],
  },
]

export function UsdPipeline() {
  return (
    <figure className="media-block usd-flow" aria-label="Pipeline from Houdini geometry to the USD stage to renders, datasets and a USD package">
      <div className="usd-cols">
        {FLOW.map((col) => (
          <div className="usd-col" key={col.title}>
            <h4>{col.title}</h4>
            {col.steps.map(([name, what]) => (
              <div className="usd-step" key={name}>
                <code>{name}</code>
                <span>{what}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </figure>
  )
}

// ---------------------------------------------------------------- prim tree: before / after
// rows: [depth, name, type, label (semantic class), note]
const BEFORE = [
  [0, '/house', 'Xform'],
  [1, 'siding', 'Mesh', null, 'the siding of all seven houses, one mesh'],
  [1, 'trim', 'Mesh', null, '85,495 faces of trim from every house'],
  [1, 'door', 'Mesh', null, 'every door on the street together'],
  [1, 'glass, sash, roof, room …', 'Mesh', null, '11 more, one per material'],
  [0, '/street', 'Xform'],
  [1, 'leaf', 'Mesh', null, '168,802 faces: every tree, hedge and shrub'],
  [1, 'metal / metal_0', 'Mesh', null, 'two prims, because wires and meshes clashed on one name'],
  [1, 'asphalt, sidewalk, bark …', 'Mesh', null, '17 more'],
]
const AFTER = [
  [0, '/World', 'assembly'],
  [1, 'houses', 'group'],
  [2, 'house_0', 'component', 'house'],
  [3, 'door_300', 'Xform', 'door', 'instance 1300'],
  [4, 'geo', 'Mesh', null, 'subsets: door, trim, glass_dark → MaterialX'],
  [4, 'doorbell_350', 'Xform', 'doorbell', 'parent: the door'],
  [3, 'bay_100', 'Xform', 'bay'],
  [4, 'window_200, window_201', 'Xform', 'window', 'parent: the bay'],
  [3, 'window_011', 'Xform', 'window'],
  [4, 'ornament', 'Xform', 'ornament', 'its hood scroll'],
  [3, 'stairs_500, porch_400, roof_600, wall_700 …', 'Xform', '…'],
  [2, 'house_1 … house_6', 'component', 'house'],
  [1, 'street', 'group'],
  [2, 'vegetation/leaf/foliage', 'PointInstancer', 'vegetation', '3,045 instances of 8 blob shapes'],
  [2, 'street_furniture/lamp_post_00 … 15', 'instance', 'street_furniture', '16 instances of one lamp asset'],
  [2, 'road, sidewalk', 'Xform', '…'],
  [1, 'backdrop', 'component', 'distant_building'],
]

function Tree({ rows }) {
  return (
    <div className="usd-tree" role="list">
      {rows.map(([d, name, type, label, note], i) => (
        <div className="usd-row" role="listitem" key={i} style={{ '--d': d }}>
          <span className="usd-name">{name}</span>
          <span className={'usd-type t-' + type.toLowerCase()}>{type}</span>
          {label && <span className="usd-label">{label === '…' ? 'labelled' : 'class: ' + label}</span>}
          {note && <span className="usd-note">{note}</span>}
        </div>
      ))}
    </div>
  )
}

export function UsdTree() {
  const [after, setAfter] = useState(true)
  return (
    <figure className="media-block">
      <div className="switch-tabs" role="group" aria-label="USD prim hierarchy">
        <button type="button" className="chip" aria-pressed={!after} onClick={() => setAfter(false)}>Before: by material</button>
        <button type="button" className="chip" aria-pressed={after} onClick={() => setAfter(true)}>After: by object</button>
      </div>
      <Tree rows={after ? AFTER : BEFORE} />
      <figcaption>
        {after
          ? '175 meshes, each one object, labelled on the prim. Materials live inside each mesh as subsets.'
          : '35 meshes, one per material. What each face was only lived in per-face attributes.'}
      </figcaption>
    </figure>
  )
}
