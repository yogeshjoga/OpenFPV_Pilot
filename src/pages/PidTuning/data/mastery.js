// The words of the deeper chapters: the road to mastery, the tuning method, the signs, the helpers and the program.
// Tuning order and slider names follow the tuning notes on betaflight.com, in our own words.

export const ROAD = [
  { id: 'learn', level: 1, title: 'The idea', text: 'What P, I and D do, told with a car on a road.', can: 'say in one sentence what each letter does' },
  { id: 'maths', level: 2, title: 'The sums', text: 'Do the calculation yourself, with small numbers.', can: 'work out one turn of the loop on paper' },
  { id: 'tune', level: 3, title: 'The feel', text: 'Move the sliders and watch the drone react.', can: 'repair a badly tuned drone in the simulation' },
  { id: 'deep', level: 4, title: 'The real world', text: 'Vibration, filters, feedforward and the other helpers. Then the order in which to tune a real drone.', can: 'tune your own drone safely, step by step' },
  { id: 'signs', level: 5, title: 'The detective', text: 'From a shake, a sound or a graph to its cause.', can: 'read a flight log and name the fault' },
  { id: 'master', level: 6, title: 'The master', text: 'Write your own PID, and use it far away from drones.', can: 'build a controller for a machine of your own' },
]

export const METHOD = [
  { id: 'repair', title: 'Repair first', do: 'Change bent or chipped propellers. Tighten every screw. Look for a cracked arm. Turn each motor by hand and feel for grit. Check that no wire or strap touches the flight controller.', look: 'In a hover the drone sounds even and the video is free of ripples.', stop: 'No slider can repair a bent propeller. Go on only when the drone is healthy.' },
  { id: 'filter', title: 'Clean the signal', do: 'Turn on bidirectional DShot and the RPM filter. Set the right number of motor poles, 14 for most 5-inch motors. Leave the other filters at their defaults.', look: 'The Motors tab shows a speed and an error close to 0% for every motor.', stop: 'Fly for half a minute, land and feel the motors. They must be warm at most.' },
  { id: 'start', title: 'Start from the defaults', do: 'Set all tuning sliders to 1.0, or take a preset made for your size of drone. Write down what you start with. Save a "diff all" from the CLI.', look: 'It flies. It does not have to be good yet.', stop: 'You have a safe place to come back to.' },
  { id: 'quiet', title: 'Take the helpers away', do: 'Lower Stick Response (feedforward) so that you feel P and D on their own.', look: 'The drone now follows the stick a little late. That is expected, and it comes back in step 8.', stop: 'Change nothing else.' },
  { id: 'balance', title: 'Find the balance of P and D', do: 'Do quick, short rolls and let the stick go. Change Damping (D) in small steps of about 0.1. Roll first, then pitch.', look: 'Too little D: it wobbles when a roll stops. Enough D: it stops dead.', stop: 'Stop when more D brings no change, or when the motors get hot or sound rough. Then go one step back.' },
  { id: 'master', title: 'Raise everything together', do: 'Raise the Master Multiplier in small steps. It keeps the balance you just found.', look: 'It feels firmer, and prop wash after a dive gets smaller.', stop: 'Stop at the first fast shake, buzz or hot motor. Go back by one or two steps, so that there is room for a cold day or a worn propeller.' },
  { id: 'hold', title: 'Set the hold (I)', do: 'Fly fast and straight, then push and cut the throttle. Fly in some wind. Change the I slider.', look: 'Too little I: the nose wanders. Too much I: a slow swing, or a bounce at the end of a flip.', stop: 'If it holds but bounces after flips, lower the I-term relax cutoff before you take I away.' },
  { id: 'feel', title: 'Bring the feel back', do: 'Raise Stick Response (feedforward) again until the drone starts to turn together with your thumb.', look: 'Too much: it jumps past at the start and the end of a move.', stop: 'This is taste. A racer likes more, a filming pilot likes less.' },
  { id: 'yaw', title: 'Yaw last', do: 'Spin and stop. Yaw needs P and I, and hardly any D.', look: 'It stops where you let go, without a twitch.', stop: 'The default is good for most drones.' },
  { id: 'write', title: 'Write it down', do: 'Save the settings, and note the date, the propellers, the battery and what you changed.', look: 'You can tell a friend why every number is what it is.', stop: 'New motors, propellers or battery size? Begin again at step 1.' },
]

export const SLIDERS = [
  { name: 'Damping', gain: 'D', when: 'It wobbles when a move stops, or in its own prop wash' },
  { name: 'Tracking', gain: 'P and I', when: 'It follows the stick loosely, or wanders' },
  { name: 'Stick Response', gain: 'Feedforward', when: 'It holds well but starts to turn late' },
  { name: 'Drift - Wobble', gain: 'I', when: 'Up when the nose drifts, down when it swings slowly' },
  { name: 'Dynamic Damping', gain: 'D Max', when: 'You want more D in hard moves only' },
  { name: 'Pitch Damping', gain: 'D of pitch against roll', when: 'Pitch wobbles and roll does not. A long, heavy battery makes pitch harder to stop' },
  { name: 'Pitch Tracking', gain: 'P, I and feedforward of pitch against roll', when: 'Pitch feels slower than roll' },
  { name: 'Master Multiplier', gain: 'All of them together', when: 'The balance is right and you want it firmer or softer' },
]

export const BY_SIZE = [
  { size: 'Tiny, 65 to 85 mm', nature: 'Very light. It turns at once, but its small motors have little force.', plan: 'Use the maker’s preset. Higher numbers are normal here, because one step of push does less.' },
  { size: '3-inch', nature: 'Quick and forgiving.', plan: 'The defaults are close. Feel the motors: small ones warm up fast.' },
  { size: '5-inch', nature: 'The size the defaults are made for.', plan: 'Follow the ten steps as they are.' },
  { size: '7-inch and longer', nature: 'Heavy, with long arms. The big propellers take time to change speed.', plan: 'More D compared with P. A lower Master Multiplier. A lower I-term relax cutoff. Loose screws and soft arms show up here first.' },
  { size: 'Heavy lift and cargo', nature: 'Slow and strong. The load changes the balance.', plan: 'Tune it with the load on. Aim for calm, not for quick. Many of these fly ArduPilot or PX4, which can find the numbers in a special test flight (Autotune).' },
]

export const HELPERS = [
  { id: 'dmax', name: 'D Max', problem: 'You want strong brakes in a flip, but cool motors in a calm flight.', how: 'D stays low, and rises only while the drone turns quickly.' },
  { id: 'antigravity', name: 'Anti-gravity', problem: 'The nose dips or rises when you punch the throttle.', how: 'It makes I (and some P) stronger for a moment while the throttle moves.' },
  { id: 'tpa', name: 'TPA', problem: 'It shakes only near full throttle.', how: 'The same command makes more force at high throttle, so TPA lowers D (or P and D) there.' },
  { id: 'thrustlin', name: 'Thrust linear', problem: 'It feels weak at low throttle and sharp at high throttle.', how: 'It bends the motor command, so that one step of command gives a similar step of force everywhere.' },
  { id: 'dynidle', name: 'Dynamic idle', problem: 'It wobbles when the throttle is at zero, upside down or in a dive.', how: 'It never lets a motor turn too slowly, so every motor can still react.' },
  { id: 'vbat', name: 'Voltage sag compensation', problem: 'It flies well on a full battery and feels soft at the end.', how: 'It raises the motor command as the voltage drops.' },
]

// Every sign has a picture made with the real simulation where that is possible (see sections/Signs.jsx)
export const SIGNS = [
  { id: 'soft', name: 'It feels soft and late', hear: 'Like steering a boat. The drone follows, but loosely, and slides past where you wanted to stop.', cause: 'P is too low. Then I does the work that P should do, and I is slow.', fix: 'Raise P, or the Tracking slider. Then check D again.', proof: 'The solid line moves closer to the dashed one.' },
  { id: 'ring', name: 'A quick shake after every move', hear: 'A short “brrr” when a roll stops. It can sound like a buzz.', cause: 'P is too high for the D you have. The drone is pulled back so hard that it passes the target again and again.', fix: 'Raise D if the motors are cool. Lower P if they are warm.', proof: 'One small bump after the move, or none.' },
  { id: 'bounce', name: 'It bounces back at the end of a flip', hear: 'The flip stops, and then the drone rocks back the other way, once and slowly.', cause: 'I kept adding up during the flip, and it needs time to let go. This is called wind-up.', fix: 'Turn I-term relax on, or lower its cutoff. Then try a little more P and D.', proof: 'The line comes back to zero without diving below it.' },
  { id: 'swing', name: 'A slow, lazy swing', hear: 'A few swings in a second. You see it, but you do not hear it.', cause: 'I is too high compared with P.', fix: 'Lower I, or raise P if there is room.', proof: 'The slow wave is gone.' },
  { id: 'wash', name: 'It shivers in its own wind', hear: 'After a dive, or a hard turn, it shakes as you catch it with the throttle.', cause: 'The propellers fly through air they have just stirred up (prop wash). The loop is too late to hold against it.', fix: 'Raise D, and use dynamic idle. With a working RPM filter you can also filter less, so that D acts sooner.', proof: 'The shaking stays small. It never goes away completely.' },
  { id: 'drift', name: 'It leans away in the wind', hear: 'You keep on correcting the same way.', cause: 'I is too low, or the battery sits off the middle.', fix: 'Move the battery first. Then raise I.', proof: 'It comes back by itself and stays there.' },
  { id: 'late', name: 'It holds well but reacts late', hear: 'Firm in the wind, yet the drone is always a little behind your thumb.', cause: 'P and D wait for an error. They cannot act before one exists.', fix: 'Raise feedforward (Stick Response). Do not raise P for this.', proof: 'The solid line starts together with the dashed one.' },
  { id: 'dip', name: 'The nose dips when you punch the throttle', hear: 'You push the throttle, and the camera looks at the ground for a moment.', cause: 'The four motors do not speed up exactly alike, and I is too slow to correct it.', fix: 'Raise I in small steps. Then try anti-gravity.', proof: 'The kick is smaller, and it is over sooner.' },
  { id: 'hot', name: 'Hot motors and a rough sound', hear: 'It flies well enough, but the motors sound like sandpaper and are too hot to hold.', cause: 'D multiplies the vibration, and sends it to the motors.', fix: 'Land now. Look for a bent propeller or a loose screw. Check the RPM filter. Only then lower D.', proof: 'The motor command becomes a smooth line.' },
  { id: 'top', name: 'It shakes only at full throttle', hear: 'Calm in a hover, and a scream on the way up.', cause: 'The same command makes more force when the motors turn fast. Your numbers are too strong up there.', fix: 'Use more TPA, or a slightly lower Master Multiplier.', proof: 'The same calm at every throttle.' },
  { id: 'jello', name: 'Ripples in the video', hear: 'The picture looks like jelly, even in a gentle hover.', cause: 'This is not PID. Something is out of balance: a propeller, a motor bell, a bearing, or a loose camera.', fix: 'Change the propellers, one motor at a time. Tighten the camera.', proof: 'The ripples stop when you change the right part.' },
  { id: 'twitch', name: 'One sudden twitch, or a fall', hear: 'A single hard jerk, or one motor stops for a moment.', cause: 'This is not PID. Think of a cold solder joint, a damaged motor wire, a speed controller that lost its motor (a desync), or a weak radio link.', fix: 'Do not fly on. Check the solder joints and motor wires of that arm first.', proof: 'It passes a gentle pull on each wire, and flies three packs without a twitch.' },
]

export const CODE = {
  arduino: {
    label: 'Arduino (C++)',
    lines: [
      'float Kp = 2.0, Ki = 0.5, Kd = 0.8;   // your three gains',
      'const float LIMIT = 100;              // the most the motor can do',
      'float sum = 0, last = 0;              // what the program remembers',
      '',
      'float pid(float target, float measured, float dt) {',
      '  float error = target - measured;',
      '  float P = Kp * error;',
      '  float D = -Kd * (measured - last) / dt;',
      '  last = measured;',
      '',
      '  float next = sum + error * dt;',
      '  float out  = P + Ki * next + D;',
      '',
      '  if (out >  LIMIT) return  LIMIT;',
      '  if (out < -LIMIT) return -LIMIT;',
      '  sum = next;                         // only while there is room',
      '  return out;',
      '}',
      '',
      'void loop() {',
      '  static unsigned long before = micros();',
      '  unsigned long now = micros();',
      '  if (now - before < 2000) return;    // 500 times a second',
      '  float dt = (now - before) / 1e6;',
      '  before = now;',
      '  setMotor(pid(readTarget(), readSensor(), dt));',
      '}',
    ],
    marks: { error: [5, 5], p: [6, 6], d: [7, 8], i: [10, 11], limit: [13, 15], time: [20, 24] },
  },
  python: {
    label: 'Python',
    lines: [
      'class PID:',
      '    def __init__(self, kp, ki, kd, limit, start=0.0):',
      '        self.kp, self.ki, self.kd = kp, ki, kd',
      '        self.limit = limit      # the most the motor can do',
      '        self.sum = 0.0          # what the program remembers',
      '        self.last = start',
      '',
      '    def step(self, target, measured, dt):',
      '        error = target - measured',
      '        p = self.kp * error',
      '        d = -self.kd * (measured - self.last) / dt',
      '        self.last = measured',
      '',
      '        total = self.sum + error * dt',
      '        out = p + self.ki * total + d',
      '',
      '        if abs(out) > self.limit:',
      '            return self.limit if out > 0 else -self.limit',
      '        self.sum = total        # remember only while there is room',
      '        return out',
    ],
    marks: { error: [8, 8], p: [9, 9], d: [10, 11], i: [13, 14], limit: [16, 18], time: [7, 7] },
  },
}

export const CODE_NOTES = [
  { id: 'error', title: 'The error', text: 'What you want, minus what you have. Everything starts from this one number.' },
  { id: 'p', title: 'P, the present', text: 'One multiplication. This line alone already makes a controller, a springy one.' },
  { id: 'd', title: 'D, the brake', text: 'How far the reading moved since the last turn, divided by the time. It looks at the reading and not at the error, so a jump of the stick does not kick the motor. On a noisy sensor, filter the reading first.' },
  { id: 'i', title: 'I, the memory', text: 'The error times the time, added to everything before.' },
  { id: 'limit', title: 'The limit', text: 'A motor cannot give more than it has. While it is at its limit the memory waits, or it would fill up for nothing (wind-up).' },
  { id: 'time', title: 'The time', text: 'I and D need the time between two turns, dt. Run the loop at a steady pace, or your gains change from one moment to the next.' },
]

export const USES = [
  { name: 'The hot tip of a 3D printer', want: 'Hold 210 °C', reads: 'Temperature', moves: 'Heater power', terms: 'P, I and D. The heat arrives late, so I must be gentle.' },
  { name: 'Cruise control in a car', want: 'Hold 80 km/h', reads: 'Speed', moves: 'Engine power', terms: 'Mostly P and I. On a hill, I finds the extra power.' },
  { name: 'A line-following robot', want: 'Stay on the line', reads: 'Distance from the line', moves: 'Left wheel against right wheel', terms: 'P and D. Add I only when it always runs to one side.' },
  { name: 'A robot that balances on two wheels', want: 'Stay upright', reads: 'Lean angle', moves: 'Both wheels', terms: 'P and D keep it up. A second, slower loop holds the place.' },
  { name: 'A camera gimbal', want: 'Keep the horizon level', reads: 'Angle and turning speed', moves: 'Small motors', terms: 'P, I and D, very quick, because the eye sees every shake.' },
  { name: 'The water level in a tank', want: 'Hold 2 metres', reads: 'Level', moves: 'A valve', terms: 'P and I. It is slow, and the reading ripples, so D would only make trouble.' },
  { name: 'A drone that holds its place', want: 'Stay over one point', reads: 'GPS position', moves: 'The lean angle, which another PID then holds', terms: 'Loops inside loops: position, speed, angle, turning speed.' },
]

export const BEYOND = [
  { name: 'Loops inside loops (cascade)', text: 'One controller gives the target to the next. Every autopilot works like this. Tune the innermost loop first, because the outer ones trust it.' },
  { name: 'Feedforward with a model', text: 'If you know what the machine needs, give it that at once, and leave only the mistakes to PID.' },
  { name: 'LQR', text: 'You say how much an error costs and how much effort costs. Mathematics then finds the best gains for a model of the machine.' },
  { name: 'MPC (model predictive control)', text: 'The computer tries out the next second in its head, many times a second, and picks the best plan. It needs a good model and a fast processor.' },
  { name: 'Learned control', text: 'A neural network practises in a simulator until it can fly. It is strong in research and racing. PID stays easier to understand, to test and to trust.' },
]

export const MATHS_CHECK = [
  { ask: 'The target is 10 and the reading is 7. Kp is 2. What is P?', options: ['3', '6', '14'], right: 1, why: 'The error is 10 − 7 = 3, and 2 × 3 = 6.', hint: 'First find the error: target minus reading.' },
  { ask: 'The drone moves quickly towards the target. Which way does D push?', options: ['Forward, to help', 'Backward, to brake', 'Not at all'], right: 1, why: 'D always works against the movement. That is why it has a minus sign.', hint: 'Think of the car in front of the stop line.' },
  { ask: 'The reading has been exactly on target for a while. Can the push still be more than zero?', options: ['Yes, from I', 'Yes, from P', 'No'], right: 0, why: 'The error is zero, so P is zero. I remembers, and keeps leaning against the wind.', hint: 'Which of the three has a memory?' },
]
export const MATHS_REMEMBER = ['Error = target − reading.', 'P multiplies it, I adds it up over time, and D brakes the movement.', 'The three are added, limited, and sent to the motors.', 'Then it all begins again, thousands of times a second.']

export const DEEP_CHECK = [
  { ask: 'You double the filtering. What does it cost you?', options: ['Battery', 'Time: the signal arrives later', 'Nothing'], right: 1, why: 'Every filter waits a little. D then brakes too late, and the drone can start to ring.', hint: 'Look again at the delay under the filter graph.' },
  { ask: 'The drone holds firmly but follows your thumb late. What do you raise?', options: ['P', 'I', 'Feedforward'], right: 2, why: 'Feedforward acts on the stick itself. It does not wait for an error.', hint: 'P, I and D all need an error, or a movement, before they do anything.' },
  { ask: 'Why is the RPM filter better than one strong low-pass filter?', options: ['It cuts only the motor’s own frequencies, so it adds little delay', 'It is louder', 'It makes P bigger'], right: 0, why: 'It knows how fast each motor turns, and removes just that.', hint: 'A low-pass filter cuts everything above one point.' },
]
export const DEEP_REMEMBER = ['Clean first, then tune.', 'A filter always costs time.', 'Feedforward is for your thumb, P and D are for the wind.', 'I-term relax stops the bounce after a flip.']

export const EXAM = [
  { ask: 'A drone stops a roll and shakes quickly three times. The motors are cool. What do you try first?', options: ['More D', 'More I', 'More filtering'], right: 0, why: 'It passes the target again and again, so it needs brakes. Cool motors leave room for D.', hint: 'Which letter is the brake?' },
  { ask: 'The same drone, but now the motors are too hot to hold. What do you try first?', options: ['More D', 'Look for the vibration, then lower P', 'More feedforward'], right: 1, why: 'More D would heat them more. Find the vibration, and take P down.', hint: 'D multiplies vibration.' },
  { ask: 'You raise P, I and D all by 30%. What stays the same?', options: ['The balance between them', 'The heat of the motors', 'The feel'], right: 0, why: 'This is what the Master Multiplier does. The drone gets firmer, and the balance stays.', hint: 'Think of the slider that moves everything.' },
  { ask: 'After a flip it rocks back slowly, once. What is this?', options: ['Prop wash', 'Wind-up of the I term', 'Too much TPA'], right: 1, why: 'I filled up during the flip. I-term relax is made for this.', hint: 'It is slow, and it comes after a long move.' },
  { ask: 'Your new 7-inch drone flies on the tune of your 5-inch. What will you most likely feel?', options: ['It passes the target and stops late', 'It is too quick', 'No change'], right: 0, why: 'It is heavier and its arms are longer, so it is harder to stop. It wants more D compared with P.', hint: 'Which is easier to stop, a bicycle or a truck?' },
  { ask: 'In which order do you work?', options: ['P, I, D, then filters', 'Repair, filters, P and D, I, feedforward', 'Feedforward, I, D, P'], right: 1, why: 'A clean signal gives room for D, and D gives room for P. The feel comes last.', hint: 'You cannot tune a drone with a bent propeller.' },
  { ask: 'You changed P, D and a filter, and now it flies worse. Which one was it?', options: ['P', 'The filter', 'You cannot know'], right: 2, why: 'Change one thing, fly, write it down. Then you always know.', hint: 'How many things changed?' },
  { ask: 'In a log the gyro line is fuzzy all the time, even in a calm hover. What is it?', options: ['Vibration', 'Too little P', 'Wind'], right: 0, why: 'A fast, steady fuzz comes from the propellers and motors. Look at the parts and the RPM filter.', hint: 'It never stops, and it has nothing to do with the stick.' },
  { ask: 'Your own program works, but the motor jumps each time you move the target. What did you do?', options: ['You took D from the error instead of the reading', 'You forgot I', 'Your loop is too quick'], right: 0, why: 'A jump of the target is a jump of the error, and D answers with a kick. Take D from the reading.', hint: 'Which term looks at sudden changes?' },
  { ask: 'A water tank fills slowly and its level reading ripples. Which controller fits?', options: ['Only D', 'P and I', 'A lot of D'], right: 1, why: 'D would answer every ripple. P and I are calm, and end exactly on the level.', hint: 'What does D do with a rippling signal?' },
]
export const EXAM_REMEMBER = ['Tune a stranger’s drone, and explain every change.', 'Look at a log and name the fault before you touch a slider.', 'Know when it is not PID at all.', 'Write a PID from memory, with a limit and a steady clock.', 'Choose P, PI, PD or PID for a new machine, and say why.']
