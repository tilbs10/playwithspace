// The five kinds of space, one short scene per sport.
// do: [time, 'run', player, x, y, pace] | [time, 'pass', player] | [time, 'double', defender, onPlayer]
//     [time, 'attack'] sends whoever has the ball at the goal, and they finish when they get there.
// Player numbers are positions in the sport's `att` list. Attackers only: the defence reacts by itself.
(function (root) {
  const five = [[7.5, 10.7], [12.6, 8], [14.3, 2.3], [2.4, 8.1], [0.7, 2.3]];
  root.SpaceScenes = {
    basketball: {
      structural: {
        len: 7.5, ask: 1, att: [[12.6, 8], [11, 6.3], [13.7, 5.4], [10.6, 9.6], [12.9, 10.8]],
        do: [[1, 'run', 1, 14.3, 2.3], [1, 'run', 2, 0.7, 2.3], [1, 'run', 3, 2.4, 8.1], [1, 'run', 4, 7.5, 10.7], [4.6, 'attack']],
      },
      created: {
        len: 6.5, ask: 1, att: five,
        do: [[0.3, 'run', 1, 13.05, 3.3], [2.3, 'run', 2, 11.9, 7.4], [3.1, 'pass', 2], [3.75, 'attack']],
      },
      borrowed: {
        len: 5.5, ask: 1.9, att: five,
        do: [[0.5, 'run', 0, 9.4, 7.4], [1.15, 'attack']],
      },
      temporal: {
        len: 6, ask: 1.9, att: five, ball: 1,
        do: [[1, 'pass', 0], [1.7, 'pass', 3], [2.4, 'pass', 4], [3.1, 'attack']],
      },
      transition: {
        len: 5.5, ask: 0.6, ball: 0, att: [[7.5, 13.2], [13.6, 12.6], [14, 17.5], [1.4, 12.2], [6, 19]],
        def: [[7.5, 5.2], [9.6, 14.6], [12, 17.4], [5.8, 15], [6.6, 17.2]],
        do: [[0, 'run', 0, 7.7, 8.4], [0, 'run', 1, 12, 2.6, 1.2], [0, 'run', 3, 4.4, 2.2, 1.25], [0, 'run', 2, 13.4, 7.6], [0, 'run', 4, 7.5, 10.6], [0.7, 'pass', 3], [1.6, 'attack']],
      },
    },
    soccer: {
      structural: {
        len: 13, ask: 1, att: [[46, 38], [40, 33], [47, 29], [54, 33], [42, 22], [36, 27], [37, 41]],
        do: [[1, 'run', 1, 42, 26], [1, 'run', 2, 24, 27], [1, 'run', 3, 64, 24], [1, 'run', 4, 34, 13], [1, 'run', 5, 4, 20], [1, 'run', 6, 12, 38], [1, 'run', 0, 40, 41], [7, 'pass', 2], [8.2, 'attack']],
      },
      created: {
        len: 7.5, ask: 1, att: [[34, 42], [46, 32], [24, 31], [62, 24], [35, 15], [6, 24], [10, 40]],
        do: [[1, 'run', 4, 29, 30, 1.1], [2.4, 'run', 1, 39, 12, 1.35], [2.95, 'pass', 1], [4.6, 'attack']],
      },
      borrowed: {
        len: 9, ask: 2.2, att: [[38, 42], [48, 32], [27, 29], [62, 26], [36, 14], [8, 20], [14, 40]], ball: 3,
        do: [[0.5, 'run', 3, 58, 23, 0.6], [1, 'double', 1, 3], [3, 'pass', 1], [3.75, 'attack']],
      },
      temporal: {
        len: 10.5, ask: 2.4, att: [[36, 40], [48, 31], [26, 30], [63, 24], [37, 15], [5, 20], [12, 37]], ball: 3,
        do: [[0.6, 'pass', 1], [1.6, 'pass', 0], [2.6, 'pass', 6], [3.9, 'pass', 5], [4.9, 'attack']],
      },
      transition: {
        len: 7, ask: 0.35, ball: 0, att: [[34, 47], [48, 46], [26, 50], [60, 42], [36, 36], [9, 42], [12, 57]],
        def: [[33, 44], [46, 52], [28, 56], [43, 27], [33, 27], [24, 31], [16, 60]],
        do: [[0, 'run', 3, 55, 13, 1.3], [0, 'run', 4, 38, 14], [0, 'run', 5, 17, 14, 1.15], [0, 'run', 1, 46, 28], [0, 'run', 2, 27, 30], [0.45, 'pass', 3], [2.3, 'attack']],
      },
    },
    netball: {
      structural: {
        len: 7.5, ask: 1, att: [[9.6, 11.6], [10.6, 8.6], [11.4, 6.2], [9.6, 4.2]],
        do: [[1, 'run', 1, 13.4, 6.6], [1, 'run', 2, 3.2, 5], [1, 'run', 3, 8, 2], [3.6, 'pass', 1], [5, 'pass', 3], [6.2, 'attack']],
      },
      created: {
        len: 6.5, ask: 1, att: [[7.6, 12], [12.6, 8.4], [4.6, 4.4], [7.8, 3.4]],
        do: [[1, 'run', 2, 2.4, 7.6, 1.1], [2.1, 'run', 3, 3.9, 2.3, 1.1], [2.5, 'pass', 2], [3.25, 'pass', 3], [3.9, 'attack']],
      },
      borrowed: {
        len: 6.5, ask: 2.1, att: [[5.2, 11.6], [12.4, 6.2], [4.5, 2.8], [9.4, 2.4]], ball: 1,
        do: [[0.8, 'double', 2, 3], [2.8, 'pass', 2], [3.75, 'attack']],
      },
      temporal: {
        len: 7.5, ask: 2.3, att: [[7.4, 9.6], [12.8, 8.4], [2.6, 6.2], [8.2, 2.4]], ball: 1,
        do: [[0.8, 'pass', 0], [2, 'pass', 2], [2.3, 'run', 3, 6.2, 1.9], [3.4, 'pass', 3], [4.05, 'attack']],
      },
      transition: {
        len: 5.5, ask: 0.5, ball: 0, att: [[7.4, 14.6], [12.4, 14], [3.2, 13], [8.4, 5.2]],
        def: [[8.2, 16.6], [10.8, 16.4], [5.4, 15], [7.9, 3.8]],
        do: [[0, 'run', 2, 3.8, 4.4, 1.2], [0, 'run', 1, 12.9, 7.2, 1.2], [0, 'run', 3, 9.8, 2.2], [0.9, 'pass', 2], [2.5, 'pass', 3], [3.25, 'attack']],
      },
    },
    // full court, attacking: x is the width, y runs from 28 (our baseline) to 0
    fullcourt: {
      outlet: {
        len: 8, ask: 0.9, ball: 4, att: [[10.6, 23.4], [13.4, 19.6], [1.6, 19.4], [4.6, 24], [7.5, 26]],
        def: [[9.4, 21], [6.5, 26.5], [6.5, 23.8], [7.3, 24.4], [6.4, 24.1]],
        do: [[0, 'run', 0, 13.2, 21.4], [0, 'run', 1, 13.8, 3.4, 1.1], [0, 'run', 2, 1.2, 3.4, 1.1], [1, 'pass', 0], [1.9, 'run', 0, 10.7, 13.1], [1.7, 'run', 3, 4.5, 9], [1.7, 'run', 4, 7.5, 9], [3.2, 'pass', 1], [4.4, 'attack']],
      },
      twoone: {
        len: 6, ask: 1, ball: 0, att: [[6.2, 17], [11.6, 16.4]], def: [[7.5, 5], [9, 21]], roles: ['ball', 'man'],
        do: [[0, 'run', 0, 6.3, 7.4], [0, 'run', 1, 11, 3.2, 1.05], [1.95, 'pass', 1], [2.9, 'attack']],
      },
      threetwo: {
        len: 7, ask: 1.6, ball: 0, att: [[7.5, 17], [13.6, 16.2], [1.4, 16.2]], def: [[7.5, 6.4], [7.5, 2.6], [3, 21]], roles: ['ball', 'basket', 'man'],
        do: [[0, 'run', 0, 7.5, 7.2], [0, 'run', 1, 12.6, 3.4, 1.05], [0, 'run', 2, 2.4, 3.4, 1.05], [2.1, 'pass', 1], [3, 'attack']],
      },
      phasetwo: {
        len: 7, ask: 2.4, ball: 0, att: [[7.5, 16], [13.8, 13], [1.2, 13], [4, 20], [10, 21.5]],
        def: [[7, 7.4], [11.4, 3.6], [2.3, 3], [4.7, 7.3], [8.3, 23]],
        do: [[0, 'run', 0, 7.5, 10.6, 0.97], [0, 'run', 1, 14.2, 4], [0, 'run', 2, 0.8, 4], [0, 'run', 3, 2.4, 9.4], [1.5, 'run', 4, 11.4, 3.4, 1.02], [3, 'pass', 4], [4, 'attack']],
      },
    },
  };

  // Defence. The scene plays to `ask`, then you place the `mover` and the attack decides for itself.
  root.DefenceScenes = {
    basketball: {
      basketside: {
        ask: 0.8, mover: 0, wait: 0.6, answer: [10.3, 4.6], att: [[13, 8.4], [7.5, 10.9], [0.8, 2.4]], def: [[13.1, 8.5], [7.5, 9.4], [3, 2.8]], roles: ['man', 'man', 'man'],
        do: [],
      },
      help: {
        ask: 1, mover: 2, answer: [9.6, 2.6], att: [[13, 8.2], [7.5, 11], [0.9, 6]], def: [[13.9, 8.6], [7.6, 9.6], [4, 3.9]], roles: ['man', 'man', 'man'],
        do: [[0.5, 'attack']],
      },
      helper: {
        ask: 0.7, mover: 1, wait: 0.5, answer: [12.8, 2.6], att: [[5.8, 8.6], [11.6, 9.3], [14, 2.4]], def: [[2.8, 8.4], [12.2, 6.9], [7.1, 3]], roles: ['man', 'man', 'ball'],
        do: [[0.4, 'attack']],
      },
    },
    fullcourt: {
      oneback: {
        ask: 0.8, mover: 0, par: 99, answer: [7.5, 2.4], att: [[5.4, 18.4], [11, 16.8]], def: [[8.7, 12.2], [8.6, 22.5]], roles: ['man', 'man'],
        do: [[0, 'run', 0, 6, 4], [0, 'run', 1, 11, 2.6]],
      },
      twominds: {
        ask: 0.5, mover: 0, wait: 0.3, tricks: true, answer: 'stunt', att: [[5.6, 11.5], [11.4, 10.6]], def: [[7.4, 2.9], [9, 19]], roles: ['man', 'man'],
        do: [[0, 'run', 0, 6, 4], [0, 'run', 1, 11.2, 3]],
      },
      twoback: {
        ask: 0.8, mover: 1, answer: [7.5, 2.4], answerStop: [9.7, 2.5], att: [[7.2, 18.3], [13.9, 16.8], [1.9, 16.4]], def: [[6.4, 8.6], [8.8, 10.4], [2.2, 22.4]], roles: ['ball', 'man', 'man'],
        do: [[0, 'run', 0, 7.5, 5], [0, 'run', 1, 12.4, 2.8], [0, 'run', 2, 2.6, 2.8]],
      },
      sprint: {
        ask: 0.7, mover: 2, answer: [5, 3], att: [[8.5, 19.2], [13, 17.9], [1.9, 16.9]], def: [[8, 13.5], [13.6, 12.3], [7.2, 18.2]], roles: ['ball', 'man', 'man'],
        do: [[0, 'run', 0, 8.6, 6], [0, 'run', 1, 13, 3], [0, 'run', 2, 2.4, 2.8]],
      },
    },
  };
})(typeof window === 'undefined' ? globalThis : window);
