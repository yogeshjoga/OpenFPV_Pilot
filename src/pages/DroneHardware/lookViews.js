// The pictures of the frame, the battery straps and the goggles. Made by teaching/3d-library/scripts; to: what each arrow points at, in percent.
export const FRAME_VIEWS = [
  {
    id: 'hw_frame5', label: 'Built', alt: 'A finished 5-inch carbon frame with orange posts and soft guards',
    says: 'A finished 5-inch frame, before any electronics go in.',
    labels: [
      { text: 'Top plate: carries the battery', to: [48.4, 18.9], row: 'top' },
      { text: 'Arm: 5 mm carbon fibre', to: [77.9, 43.5], row: 'top' },
      { text: 'Motor mount', to: [46.4, 82.4], row: 'bottom' },
      { text: 'Metal standoffs', to: [51.9, 45.5], row: 'bottom' },
    ],
  },
  {
    id: 'hw_frame5_parts', label: 'Taken apart', alt: 'The same frame taken apart: two thin plates, four arms, posts, camera plates and top plate',
    says: 'The same frame, taken apart. Every carbon part is flat, so it is cut from a sheet.',
    labels: [
      { text: 'Top plate', to: [37.0, 11.7], row: 'top' },
      { text: 'Camera plates', to: [62.3, 48.7], row: 'top' },
      { text: 'Four arms', to: [21.7, 62.7], row: 'bottom' },
      { text: 'Standoffs', to: [40.1, 35.9], row: 'bottom' },
      { text: 'Bottom plate', to: [47.6, 84.1], row: 'bottom' },
      { text: 'Middle plate', to: [57.3, 63.5], row: 'bottom' },
    ],
  },
]

export const STRAP_VIEWS = [
  {
    id: 'hw_battery_strap_part', label: 'The strap itself', alt: 'An open battery strap with a metal buckle, and a second one closed in a loop',
    says: 'The strap goes through the metal buckle and back over itself, then it sticks to its own surface.',
    labels: [
      { text: 'Rubber lines grip the plate', to: [19.3, 73.2], row: 'top' },
      { text: 'Closed round a battery', to: [61.0, 28.4], row: 'top' },
      { text: 'Metal buckle', to: [6.3, 74.3], row: 'bottom' },
      { text: 'Hook and loop end', to: [85.6, 65.2], row: 'bottom' },
    ],
  },
  {
    id: 'hw_battery_strap', label: 'One strap', alt: 'A 6S battery held on a plate by one strap',
    says: 'One strap round the middle, over a rubber pad. Enough for normal flying.',
    labels: [
      { text: 'Metal buckle', to: [71.5, 10.5], row: 'top' },
      { text: 'Strap holds the battery', to: [71.7, 30.4], row: 'top' },
      { text: 'Rubber pad stops sliding', to: [78.3, 49.9], row: 'bottom' },
    ],
  },
  {
    id: 'hw_battery_strap_double', label: 'Two straps', alt: 'A 6S battery held on a plate by two straps',
    says: 'Two straps with a gap between them. Better for heavy batteries, races and hard crashes.',
    labels: [
      { text: 'Two straps share the load', to: [48.0, 15.5], row: 'top' },
      { text: 'If one slips, the other still holds', to: [72.7, 30.3], row: 'top' },
      { text: 'Rubber pad stops sliding', to: [78.2, 50.0], row: 'bottom' },
    ],
  },
]

export const GOGGLES_VIEWS = [
  {
    id: 'hw_goggles_box', label: 'Box goggles, front', alt: 'Box goggles with a round antenna and a flat patch antenna',
    says: 'Box goggles: one large screen for both eyes. Cheap, and many people can wear their glasses inside.',
    labels: [
      { text: 'Round antenna: hears all around', to: [24.8, 20.9], row: 'top' },
      { text: 'Patch antenna: hears far ahead', to: [67.6, 18.9], row: 'top' },
      { text: 'Buttons: channel, record, menu', to: [36.7, 42.8], row: 'bottom' },
      { text: 'Screen is inside, behind the front', to: [56.8, 83.4], row: 'bottom' },
    ],
  },
  {
    id: 'hw_goggles_back', label: 'Box goggles, inside', alt: 'The back of box goggles with face foam and a big lens',
    says: 'What your face meets. The big lens makes the near screen look far away, so your eyes can relax.',
    labels: [
      { text: 'Soft face foam', to: [32.3, 63.2], row: 'top' },
      { text: 'Big lens', to: [54.4, 62.0], row: 'top' },
      { text: 'Space for the nose', to: [50.3, 82.7], row: 'bottom' },
    ],
  },
  {
    id: 'hw_goggles_compact', label: 'Compact goggles', alt: 'Small goggles with fold-out antennas',
    says: 'Compact goggles: one small screen for each eye. Lighter and sharper, and they cost more.',
    labels: [
      { text: 'Soft foam round the eyes', to: [44.5, 38.0], row: 'top' },
      { text: 'Menu stick', to: [60.7, 41.2], row: 'top' },
      { text: 'Fold-out antenna', to: [83.5, 28.3], row: 'top' },
    ],
  },
]

// The analog video transmitter, from vtx_views.py
export const VTX_VIEWS = [
  {
    id: 'hw_vtx_front', label: 'With its wires', alt: 'A black video transmitter with metal fins, six coloured wires in front and a round antenna on a thin cable',
    says: 'Three wires come from the camera, three go to the flight controller. The antenna sits at the end of a thin cable.',
    labels: [
      { text: 'Fins carry the heat away', to: [23.2, 29.0], row: 'top' },
      { text: 'Antenna: on before power', to: [89.6, 39.5], row: 'top' },
      { text: 'From the camera: 5V, GND, VID', to: [14.4, 57.2], row: 'bottom' },
      { text: 'Flight controller: +V, GND, SA', to: [22.2, 61.4], row: 'bottom' },
    ],
  },
  {
    id: 'hw_vtx_side', label: 'Button and lights', alt: 'The video transmitter from above, with six gold pads, a small button on the left and three lights on the right',
    says: 'With the button you can change the channel without a computer. The lights show what is chosen.',
    labels: [
      { text: 'Antenna socket', to: [47.8, 10.8], row: 'top' },
      { text: 'Rubber ring: soft mount', to: [71.4, 21.5], row: 'top' },
      { text: 'Button: channel, band, power', to: [24.8, 60.1], row: 'bottom' },
      { text: 'Six pads for the wires', to: [49.9, 87.0], row: 'bottom' },
      { text: 'Lights show the choice', to: [73.8, 58.5], row: 'bottom' },
    ],
  },
  {
    id: 'hw_vtx_antenna', label: 'Antenna and plugs', alt: 'A round video antenna with a gold SMA plug, a thin black cable and a small gold MMCX plug',
    says: 'Two plugs are common: SMA screws on, MMCX pushes on. Buy the antenna with the plug your VTX or cable has.',
    labels: [
      { text: 'SMA plug: screws on', to: [48.9, 39.6], row: 'top' },
      { text: 'The antenna is in the cap', to: [91.7, 32.7], row: 'top' },
      { text: 'Thin cable: never bend it sharply', to: [5.4, 61.8], row: 'bottom' },
      { text: 'MMCX plug: pushes on', to: [22.2, 71.8], row: 'bottom' },
    ],
  },
]
