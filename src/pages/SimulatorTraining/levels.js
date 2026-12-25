// The ten levels of simulator practice, easiest first. `pass` is how a student knows a level is done.
export const LEVELS = {
  first: [
    { id: 'hover', art: 'hover_box', title: 'Hover in the box', say: 'Take off to eye height and stay there. Look at the horizon, not at the drone\'s shadow. Move the sticks as little as you can.', mode: 'Angle mode', pass: 'Stay inside a box as big as a small room for 30 seconds, three times.', tip: 'It keeps drifting? Small push the other way, then back to the middle. Do not hold the stick.' },
    { id: 'square', art: 'track_square', title: 'Fly the square', say: 'Four cones, one side at a time. Fly forward, stop, turn a quarter, fly on. Then do it the other way round.', mode: 'Angle mode', pass: 'Three squares each way without touching the ground.', tip: 'Stop fully at every corner first. Joining the moves comes later.' },
    { id: 'eight', art: 'figure8', title: 'Draw an 8', say: 'Now the turns join up. Go round one cone to the left and the other to the right, without stopping in the middle.', mode: 'Angle mode', pass: 'Five smooth eights at the same height.', tip: 'Lean and turn together: right stick and left stick to the same side.' },
  ],
  acro: [
    { id: 'acro', art: 'angle_acro', title: 'Switch to Acro', say: 'In Acro the drone keeps the lean you give it. Nothing levels it for you. Start high, give a short push, then a short push back.', mode: 'Acro mode', pass: 'Hover for 30 seconds in Acro, then fly level to a tree and back.', tip: 'You will crash many times today. That is the plan, and it is free.' },
    { id: 'slalom', art: 'track_slalom', title: 'Weave through the flags', say: 'Left of one flag, right of the next. Look at the flag after the one you are passing.', mode: 'Acro mode', pass: 'Ten flags in a row, both directions.', tip: 'Too wide? Begin each turn earlier, not harder.' },
    { id: 'gates', art: 'track_gates', title: 'Your first gates', say: 'Three gates, nearly in a line. Come in straight, at the height of the middle, and keep the throttle steady.', mode: 'Acro mode', pass: 'All three gates, ten times without a touch.', tip: 'Look through the gate to where you go next. You fly to where you look.' },
  ],
  race: [
    { id: 'lap', art: 'course', title: 'A whole lap', say: 'Five gates in a loop. Forget the clock. A clean slow lap teaches more than a fast one with two crashes.', mode: 'Acro mode', pass: 'Five laps in a row with no crash.', tip: 'Before you fly, say the order of the gates out loud.' },
    { id: 'tricks', art: 'tricks', title: 'Rolls, flips and the split-S', say: 'Race tracks turn you upside down. Learn each move alone and high up, before you try it near a gate.', mode: 'Acro mode', pass: 'Five of each, ending level and still flying.', tip: 'Cut the throttle while you are upside down, or it pushes you into the ground.' },
    { id: 'track', art: 'track_race', title: 'The race track', say: 'Gates stacked on gates, a tight hairpin, a dive. Raise the camera angle a little and fly it slowly first.', mode: 'Acro mode', pass: 'Three clean laps of a full track.', tip: 'One corner always goes wrong? Fly only that corner twenty times.' },
    { id: 'clock', art: 'sim_view', title: 'Now the clock', say: 'Race your own best lap. Then join an online race, or race a friend on the same track.', mode: 'Acro mode', pass: 'Beat your first clean lap by a tenth of its time, without a crash.', tip: 'Smooth is fast. The big savings are in the corners, not on the straights.' },
  ],
}

export const ALL = Object.values(LEVELS).flat()
