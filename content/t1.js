import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, range, sgn } from './kit.js';

const d1 = [12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6, 13.1]; // 3/32 inch, printed in the example
const d2 = [12.8, 12.9, 13.1, 13.2, 13.5, 13.7, 13.9, 14.2]; // 1/8 inch, read from Figure 1-3
const xbar1 = S.mean(d1); // 13.0
const eps = d1.map(x => x - xbar1);
const acetone = [88, 89, 93, 90, 92, 93, 96, 90, 90, 93, 91, 90, 95, 89, 91, 98, 91, 87, 90, 94, 84, 86, 87, 82, 85, 83, 86, 90, 81, 86]; // read from Figure 1-12
const wire = [[9.95, 2, 50], [24.45, 8, 110], [31.75, 11, 120], [35.00, 10, 550], [25.02, 8, 295], [16.86, 4, 200], [14.38, 2, 375], [9.60, 2, 52], [24.35, 9, 100], [27.50, 8, 300], [17.08, 4, 412], [37.00, 11, 400], [41.95, 12, 500], [11.66, 2, 360], [21.65, 4, 205], [17.89, 4, 400], [69.00, 20, 600], [10.30, 1, 585], [34.93, 10, 540], [46.59, 15, 250], [44.88, 15, 290], [54.12, 16, 510], [56.63, 17, 590], [22.13, 6, 100], [21.15, 5, 400]];
const pred = (L, H) => 2.26 + 2.74 * L + 0.0125 * H;

export default {
  id: 't1', number: 1, title: 'The role of statistics in engineering', subtitle: 'Variability, data, and models', color: '#0047BA',
  story: 'You are the engineer who has to choose the connector wall thickness. Eight prototypes are on the bench, and they do not agree.',
  intro: [
    'Every measurement an engineer makes varies a little from the one before it. Statistics is the set of methods for describing that variation, finding where it comes from, and making decisions in spite of it.',
    'This topic follows Chapter 1 of Montgomery and Runger. It has few equations. It sets up the ideas the rest of the course builds on: variability, the random variable, how data are collected, and the two kinds of model engineers use.'
  ],
  units: [
    unit('u1', 'Why engineers need statistics', [
      text('What an engineer does', [
        'An engineer solves problems of interest to society by the efficient application of scientific principles.',
        'The work is of two kinds: refining existing products, and designing new products or processes.',
        'Both kinds need measurements. And measurements vary.',
      ]),
      text('The engineering method', [
        'The method has six steps: develop a clear description, identify the important factors, propose or refine a model, manipulate the model, confirm the solution, then draw conclusions and recommendations.',
        'Between "identify the factors" and "propose a model" there is a loop: conduct experiments. That loop is where this course lives.',
        { note: 'Statistics is the discipline of running that loop well: deciding what to measure, how many times, and what the numbers then allow you to conclude.' },
      ]),
      text('What statistics is', [
        'Statistics deals with the collection, presentation, analysis and use of data to make decisions, solve problems, and design products and processes.',
        '**Variability** means that successive observations of a system do not produce exactly the same result.',
        { eg: 'Fill the same cup from the same coffee machine ten mornings in a row and weigh it. You get ten different weights, a few grams apart. Nothing is wrong with the machine: that spread is variability.' },
        'Statistics gives a framework for describing this variability and for learning about its sources.',
      ]),
      text('A nylon connector', [
        'An engineer is designing a nylon connector for an automotive engine. The wall thickness is set at 3/32 inch, and the engineer is unsure how that choice affects the pull-off force. Too low a force and the connector may fail when installed.',
        'Eight prototypes are made and their pull-off forces measured, in pounds: 12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6, 13.1.',
        'Eight values, eight different answers to the same question. That is variability.',
      ]),
      text('The dot diagram', [
        'A dot diagram puts each value as a dot on a number line. It is the right plot for a small body of data, up to about twenty observations.',
        'It shows two things at once: the **location** (where the middle is) and the **scatter** (how spread out the values are).',
        { eg: 'Ten friends\' commute times, one dot each on a line: the dots cluster around 25 minutes (the location) and run from 18 to 40 (the scatter).' },
        'Here the middle is near 13 pounds and the values spread from 12.3 to 13.6 pounds.',
      ], { fig: { dots: d1, xlabel: 'Pull-off force (pounds)', cap: 'Figure 1-2. Dot diagram of the pull-off force for a wall thickness of 3/32 inch.' } }),
      text('Comparing two designs', [
        'The engineer tries a second design with a thicker wall, 1/8 inch, and builds eight more prototypes.',
        'Two dot diagrams on the same axis compare the designs at a glance. The thicker wall sits to the right: its location is higher, with about the same scatter.',
        'This is the first use of statistics in the course: a picture that makes a decision visible.',
        { note: 'The 1/8-inch values here are read from the textbook figure, so they are approximate. The 3/32-inch values are the ones printed in the example.' },
      ], { fig: { dots: d1, dots2: d2, labels: ['3/32 inch', '1/8 inch'], xlabel: 'Pull-off force (pounds)', cap: 'Figure 1-3. Dot diagram of pull-off force for two wall thicknesses.' } }),
      mc('Looking at the two dot diagrams, what did the thicker wall change?', [
        ok('The location moved up; the scatter stayed about the same.', 'The 1/8-inch dots sit to the right of the 3/32-inch dots by roughly half a pound, and both sets spread over about 1.3 pounds.'),
        no('The scatter shrank; the location stayed the same.', 'Both groups spread over a similar range. What moved is the centre.'),
        no('Nothing can be said from eight values.', 'Eight values are few, but a dot diagram still shows location and scatter clearly, and that is exactly what it is for.'),
      ], 'A dot diagram answers two questions: where is the middle, and how spread out are the values. Here only the middle changed.'),
    ]),

    unit('u2', 'The random variable', [
      text('Pull-off force is a random variable', [
        'Because pull-off force varies from one connector to the next, we call it a **random variable**.',
        { eg: 'How many minutes your bus will be late tomorrow. You cannot say the number now, but you know which values are likely. That is a random variable.' },
        'A random variable is a quantity whose value is not known before the measurement is made.',
        'We write it with a capital letter, $X$. A particular measured value is written with a small letter, $x$, for example $x = 12.6$ pounds.',
      ]),
      eq('The simplest model of a measurement', `${sym('X', 'X')} = ${sym('mu', '\\mu')} + ${sym('eps', '\\epsilon')}`, [
        { k: 'X', tex: 'X', name: 'the random variable: the quantity we measure, here pull-off force in pounds' },
        { k: 'mu', tex: '\\mu', name: 'mu, a constant: the fixed part that every connector shares', note: 'Think of it as the value the process is aiming at.' },
        { k: 'eps', tex: '\\epsilon', name: 'epsilon, a random disturbance: the part that changes from one connector to the next', note: 'Sometimes positive, sometimes negative. Its average is zero.' },
      ], 'Read it as: **what we measure** equals **a constant** plus **a random disturbance**. Every statistical model in this course is a version of this line.'),
      worked('Splitting the eight measurements', 'Take the eight 3/32-inch pull-off forces. Estimate the constant part by their average, then see what is left over for the disturbance.',
        [g('x1', 'first value', 12.6, 'lb'), g('x2', 'second', 12.9, 'lb'), g('x3', 'third', 13.4, 'lb'), g('x4', 'fourth', 12.3, 'lb'), g('x5', 'fifth', 13.6, 'lb'), g('x6', 'sixth', 13.5, 'lb'), g('x7', 'seventh', 12.6, 'lb'), g('x8', 'eighth', 13.1, 'lb'), g('n', 'number of values', 8)],
        [
          step('Add the eight values and divide by how many there are. This average estimates the constant $\\mu$.', `\\bar{x} = \\frac{{{x1}} + {{x2}} + {{x3}} + {{x4}} + {{x5}} + {{x6}} + {{x7}} + {{x8}}}{{{n}}} = {{xbar}}`, res('xbar', 'average', xbar1, 'lb', n(xbar1, 1))),
          step('The disturbance of a value is the value minus the average. For the first connector:', `\\epsilon_1 = {{x1}} - {{xbar}} = {{e1}}`, res('e1', 'disturbance 1', eps[0], 'lb', sgn(eps[0]))),
          step('For the fourth connector, the lowest value:', `\\epsilon_4 = {{x4}} - {{xbar}} = {{e4}}`, res('e4', 'disturbance 4', eps[3], 'lb', sgn(eps[3]))),
          step('For the fifth connector, the highest value:', `\\epsilon_5 = {{x5}} - {{xbar}} = {{e5}}`, res('e5', 'disturbance 5', eps[4], 'lb', sgn(eps[4]))),
          step('All eight disturbances add to zero. They must: the average was chosen so that they balance.', `\\sum \\epsilon_i = ${eps.map(e => sgn(e)).join(' ')} = {{se}}`, res('se', 'sum of disturbances', 0, 'lb', '0.0')),
        ],
        '**Meaning:** every connector is $13.0$ pounds plus a small push up or down. The pushes range from $-0.7$ to $+0.6$ pounds. Describing those pushes is the job of the rest of the course.'),
      text('Two kinds of reasoning', [
        'From physical laws we reason **down** to product designs. That is deduction.',
        { eg: 'Knowing a coin is fair, you expect about 50 heads in 100 tosses: reasoning down from the population. Seeing 80 heads in 100, you doubt the coin: reasoning up from the sample.' },
        'From a sample we reason **up** to the population it came from. That is **statistical inference**, and it is the other type of reasoning engineers use.',
        'The eight connectors are the sample. All the connectors the process will ever make are the population.',
      ]),
      text('Enumerative or analytic?', [
        'In an **enumerative study** the population exists now and is well defined: the parts in one shipment, say. The sample tells you about that shipment.',
        { eg: 'Counting how many apples in this crate are bruised is enumerative: the crate is all there is. Asking whether the picking method bruises apples is analytic: it is about every future crate.' },
        'In an **analytic study** the population is a process running over time. The sample tells you about parts that have not been made yet.',
        'Most engineering studies are analytic. The connector example is: the engineer cares about future connectors, not the eight on the bench.',
      ]),
      mc('In $X = \\mu + \\epsilon$, which part would change if the engineer moved to a better machine that made the same average connector with less variation?', [
        ok('Only $\\epsilon$ would change: its typical size would shrink.', 'The average is the same, so $\\mu$ stays. Less variation means smaller disturbances.'),
        no('Only $\\mu$ would change.', 'A change in $\\mu$ would move the average. The question says the average stayed the same.'),
        no('Both would change.', 'The average stayed the same, so $\\mu$ is unchanged. Only the disturbance term shrinks.'),
      ], 'Location lives in $\\mu$. Scatter lives in $\\epsilon$. Keeping them apart is the whole point of the model.'),
    ]),

    unit('u3', 'Collecting engineering data', [
      text('Three ways to get data', [
        'A **retrospective study** uses historical data that already exist, often collected for another purpose.',
        { eg: 'Does coffee keep you awake? Read old diary entries (retrospective), watch friends for a month without changing anything (observational), or assign coffee and no coffee by lot and compare (designed experiment).' },
        'An **observational study** watches the process as it runs, recording what happens without interfering.',
        'A **designed experiment** deliberately changes the inputs, in a planned pattern, and records what the outputs do.',
        { note: 'Only the designed experiment lets you say that a change in an input caused a change in the output. The other two can show association, not cause.' },
      ]),
      text('A designed experiment on a distillation column', [
        'An engineer wants to know how three settings affect a distillation column: the reboil temperature, the condensate temperature, and the reflux rate.',
        'Each setting is tried at two levels, coded $-1$ for low and $+1$ for high.',
        'Every combination of the three settings at two levels is run once. That is $2 \\times 2 \\times 2 = 8$ runs. This pattern is called a $2^3$ **factorial design**.',
        { eg: 'Baking bread with the oven hot or cool and the dough rested long or short. Trying all four combinations, rather than changing one thing at a time, is a factorial design.' },
      ]),
      text('The eight runs', [
        'Picture the three settings as the three axes of a cube. Each corner of the cube is one run.',
        'Run 1 is all three at low. Run 8 is all three at high. The other six corners cover every mix.',
        'With these eight runs the engineer can measure the effect of each setting, and also whether the settings interact.',
      ], { fig: { draw: drawCube, cap: 'Figure 1-6. The $2^3$ factorial design for the distillation column: eight runs at the corners of a cube.' } }),
      mc('A plant has ten years of hourly logs of column temperatures and product purity. An engineer fits a model to these logs to find the best temperature. What kind of study is this?', [
        ok('A retrospective study.', 'The data already existed and were collected for operations, not for this question.'),
        no('A designed experiment.', 'Nobody chose the temperature settings in a plan. The data came from however the plant happened to run.'),
        no('An observational study.', 'An observational study watches the process now. Using old logs is retrospective.'),
      ], 'Historical data are retrospective. It is cheap but the settings were never varied on purpose, so causes are hard to pin down.'),
    ]),

    unit('u4', 'Watching a process over time', [
      text('Plot the data in time order', [
        'Whenever data are collected over time, plot them against time.',
        'A dot diagram shows how much the values vary. It cannot show **when** they varied.',
        { eg: 'Your weight on the bathroom scale every morning. The same numbers in time order show whether you are drifting upward; a sorted list hides that completely.' },
        'The next two figures show the same thirty hourly readings of acetone concentration from a chemical process.',
      ]),
      text('The dot diagram hides the story', [
        'The dots spread from about 81 to about 98. There is variability, but no clue about the cause.',
      ], { fig: { dots: acetone, xlabel: 'Acetone concentration', cap: 'Figure 1-7. Dot diagram of the thirty hourly concentrations.' } }),
      text('The time series plot shows it', [
        'Plotted hour by hour, the readings sit around 91 for the first twenty hours, then drop and stay low.',
        'Something changed in the process around hour 20. The dot diagram could never have told you that.',
        { note: 'The thirty values here are read off the textbook figure, so each is approximate to about one unit. The control limits on the next card are the ones printed in the book.' },
      ], { fig: { spec: { kind: 'curve', curves: [{ x: range(1, 30), y: acetone }], points: acetone.map((y, i) => ({ x: i + 1, y, r: 5 })), xlabel: 'Observation number (hour)', ylabel: 'Acetone concentration', xlim: [0.5, 30.5], ymax: 102 }, cap: 'Figure 1-8. The same readings in time order.' } }),
      text('A control chart', [
        'A **control chart** adds three lines to the time plot: a centre line at the process average, and an upper and a lower control limit.',
        { eg: 'A bakery weighs one loaf every hour. The weights wander inside a band; a loaf far outside the band means something changed, such as a new sack of flour.' },
        'For these data the centre line is at 91.50, the upper limit at 100.5 and the lower limit at 82.54.',
        'Points outside the limits signal that the process has shifted. Two points fall below the lower limit here, confirming what the eye saw.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: range(1, 30), y: acetone }, { x: [0.5, 30.5], y: [100.5, 100.5], alt: true }, { x: [0.5, 30.5], y: [82.54, 82.54], alt: true }, { x: [0.5, 30.5], y: [91.5, 91.5] }], points: acetone.map((y, i) => ({ x: i + 1, y, r: 5, alt: y < 82.54 })), xlabel: 'Observation number (hour)', ylabel: 'Acetone concentration', xlim: [0.5, 30.5], ymax: 104, notes: [{ x: 1, y: 101.8, text: 'UCL 100.5' }, { x: 1, y: 93, text: 'centre 91.50' }, { x: 1, y: 81.4, text: 'LCL 82.54' }] }, cap: 'Figure 1-12. Control chart for the concentration data. Orange markers are points below the lower control limit.' } }),
      text('Do not chase the noise', [
        'Deming dropped marbles through a funnel at a target. When the funnel was moved after every drop to correct the last miss, the marbles scattered **more**, not less.',
        { eg: 'Adjusting the shower tap after every tiny wobble in temperature makes the water swing hot and cold. Reacting to ordinary scatter adds variation instead of removing it.' },
        'Adjusting a process in response to random disturbances increases the deviation from target. The disturbances were random; the adjustments made them systematic.',
        'When a real shift occurs, one adjustment is right. In the textbook example the shift is detected at observation 57 and one decrease of two units brings the process back.',
      ]),
      mc('A control chart shows the last 15 points all within the limits but wandering. The operator adjusts after every point to bring the value back. What does the textbook say about this?', [
        ok('Adjusting for what may be random variation increases the deviations from target.', 'This is Deming\'s funnel. Wait for evidence of a real shift, then make one adjustment.'),
        no('Adjusting after every point keeps the process tightest on target.', 'The opposite. The funnel experiment shows the scatter gets worse when every random miss is "corrected".'),
        no('The control chart should be ignored while the points are within limits.', 'Patterns within the limits can matter, but the answer to them is investigation, not point-by-point tweaking.'),
      ], 'Random variation needs no reaction. A real shift needs one correction. Telling the two apart is what control charts are for.'),
    ]),

    unit('u5', 'Mechanistic and empirical models', [
      text('Two kinds of model', [
        'A **mechanistic model** is built from knowledge of the physical mechanism that relates the variables.',
        { eg: 'Braking distance worked out from the physics of friction is a mechanistic model. Braking distance read from a table of speeds and stopping distances measured in a car park is an empirical model.' },
        'An **empirical model** is built from engineering knowledge of the phenomenon, but not from first principles. Its form is chosen because it fits.',
        'Both kinds end with a disturbance term, because measurements always vary.',
      ]),
      eq('A mechanistic model: Ohm\'s law', `${sym('I', 'I')} = \\frac{${sym('E', 'E')}}{${sym('R', 'R')}} + ${sym('eps', '\\epsilon')}`, [
        { k: 'I', tex: 'I', name: 'current, the quantity we measure' },
        { k: 'E', tex: 'E', name: 'voltage across the resistor' },
        { k: 'R', tex: 'R', name: 'resistance' },
        { k: 'eps', tex: '\\epsilon', name: 'a random disturbance: the measured current is never exactly voltage over resistance', note: 'Meter noise, temperature, contact resistance.' },
      ], 'Read it as: **measured current** equals **voltage over resistance**, the physics, plus a **random disturbance**, the reality of measuring.'),
      text('An empirical model: polymer molecular weight', [
        'The number-average molecular weight $M_n$ of a polymer depends on the viscosity $V$ of the material, the amount of catalyst $C$, and the reactor temperature $T$: $M_n = f(V, C, T)$.',
        'The form of $f$ is unknown. So we try the simplest form, a straight-line combination: $M_n = \\beta_0 + \\beta_1 V + \\beta_2 C + \\beta_3 T + \\epsilon$.',
        'The $\\beta$ (beta) values are unknown constants to be estimated from data. This kind of empirical model is called a **regression model**.',
        { eg: 'House price explained by floor area and distance from the city centre: a line fitted to houses that actually sold is a regression model.' },
      ]),
      eq('A fitted regression model: wire bond pull strength', `\\widehat{${sym('y', '\\text{Pull strength}')}} = ${sym('b0', '2.26')} + ${sym('b1', '2.74')}\\,(${sym('L', '\\text{wire length}')}) + ${sym('b2', '0.0125')}\\,(${sym('H', '\\text{die height}')})`, [
        { k: 'y', tex: '\\widehat{y}', name: 'the predicted pull strength; the hat means "estimated by the model", not measured' },
        { k: 'b0', tex: '2.26', name: 'the intercept: the predicted strength when wire length and die height are both zero', note: 'Estimated from 25 observations. Not a physical quantity on its own.' },
        { k: 'b1', tex: '2.74', name: 'the wire-length coefficient: each extra unit of wire length adds 2.74 to the predicted strength' },
        { k: 'L', tex: '\\text{wire length}', name: 'wire length, an input the engineer controls' },
        { k: 'b2', tex: '0.0125', name: 'the die-height coefficient: each extra unit of die height adds only 0.0125', note: 'Two hundred times smaller than the wire-length coefficient, but die height runs to 600 while wire length runs to 20.' },
        { k: 'H', tex: '\\text{die height}', name: 'die height, the second input' },
      ], 'Read it as: **predicted strength** is a **base of 2.26**, plus **2.74 for every unit of wire length**, plus **0.0125 for every unit of die height**. The numbers were fitted to 25 observations; the next card uses one of them.'),
      worked('Predicting one observation', 'Observation 10 in the data has wire length 8 and die height 300, and its measured pull strength was 27.50. What does the model predict?',
        [g('L', 'wire length', 8), g('H', 'die height', 300), g('b0', 'intercept', 2.26), g('b1', 'wire-length coefficient', 2.74), g('b2', 'die-height coefficient', 0.0125), g('y', 'measured strength', 27.50)],
        [
          step('Put the two inputs into their places.', `\\widehat{y} = {{b0}} + {{b1}}\\,({{L}}) + {{b2}}\\,({{H}})`),
          step('Multiply each coefficient by its input.', `\\widehat{y} = {{b0}} + {{t1}} + {{t2}}`, [res('t1', 'wire-length term', 2.74 * 8, '', n(2.74 * 8, 2)), res('t2', 'die-height term', 0.0125 * 300, '', n(0.0125 * 300, 2))]),
          step('Add the three terms.', `\\widehat{y} = {{b0}} + {{t1}} + {{t2}} = {{yhat}}`, res('yhat', 'predicted strength', pred(8, 300), '', n(pred(8, 300), 2))),
          step('The disturbance for this observation is what the model did not predict.', `\\epsilon = {{y}} - {{yhat}} = {{e}}`, res('e', 'residual', 27.5 - pred(8, 300), '', n(27.5 - pred(8, 300), 2))),
        ],
        '**Meaning:** the model predicted $27.93$ and the real part pulled at $27.50$. The model is off by $0.43$ on this part. Over the 25 observations the misses average out to zero; their typical size is the model\'s error.'),
      explore('Interrogate the fitted model', 'Move the two inputs. Watch which one actually moves the prediction.', [
        { k: 'L', label: 'wire length', min: 0, max: 20, step: 1, value: 8, dp: 0 },
        { k: 'H', label: 'die height', min: 0, max: 600, step: 10, value: 300, dp: 0 },
      ], p => {
        const y = pred(p.L, p.H);
        return {
          plot: { kind: 'curve', curves: [{ x: range(0, 20), y: range(0, 20).map(L => pred(L, p.H)) }], points: [{ x: p.L, y, label: y.toFixed(2) }].concat(wire.map(w => ({ x: w[1], y: w[0], r: 4, alt: true }))), xlabel: 'wire length', ylabel: 'pull strength', xlim: [0, 21], ymax: 75, title: `die height ${p.H}: the line moves up by 0.0125 per unit` },
          readouts: [{ label: 'intercept', value: '2.26' }, { label: `2.74 × ${p.L}`, value: (2.74 * p.L).toFixed(2) }, { label: `0.0125 × ${p.H}`, value: (0.0125 * p.H).toFixed(2) }, { label: 'predicted pull strength', value: y.toFixed(2) }],
          lines: ['The orange markers are the 25 measured bonds. The line is the model at the chosen die height. The blue dot is your prediction.'],
        };
      }, [
        { q: 'Can the prediction be zero?', a: 'No. With both inputs at zero the prediction is the intercept, 2.26. All coefficients are positive, so nothing can pull the prediction below 2.26.', set: { L: 0, H: 0 } },
        { q: 'Which input matters more?', a: 'Going from die height 0 to 600 adds 0.0125 × 600 = 7.5. Going from wire length 0 to 20 adds 2.74 × 20 = 54.8. Wire length dominates, even though its input values are small next to those for die height.', set: { L: 20, H: 600 } },
        { q: 'What does a coefficient tell you?', a: 'The change in the prediction when its input goes up by one unit while the other input is held still. That is why you read one slider at a time.' },
      ]),
      text('Why probability comes next', [
        'Every model so far ends with $\\epsilon$, a disturbance we cannot predict one at a time.',
        'Probability models describe such disturbances as a whole: how large they tend to be, how often they are positive, how rare an extreme value is.',
        'They let us quantify the risk in a decision. The next topic begins there.',
      ]),
      numq('Using the fitted model, what pull strength is predicted for wire length 12 and die height 500? (Observation 13 measured 41.95.)', pred(12, 500), 0.05, '', 'Put 12 and 500 into the fitted line.', ['$\\widehat{y} = 2.26 + 2.74(12) + 0.0125(500)$', '$= 2.26 + 32.88 + 6.25 = 41.39$', 'The measured value was 41.95, so the model is off by 0.56 on this bond.'], { dp: 2 }),
    ]),
  ],
  problems: [
    problem('Dot diagram and the two features', 'Based on the connector example, Section 1-1', 'The eight pull-off forces for the 3/32-inch wall were 12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6, 13.1 pounds.', [
      part('(a) What is the location, estimated by the average?', ['Add: $12.6 + 12.9 + 13.4 + 12.3 + 13.6 + 13.5 + 12.6 + 13.1 = 104.0$', 'Divide by 8: $104.0 / 8 = 13.0$'], '13.0 pounds'),
      part('(b) What is the scatter, measured by the range (largest minus smallest)?', ['Largest 13.6, smallest 12.3', '$13.6 - 12.3 = 1.3$'], '1.3 pounds'),
      part('(c) Write the model for one measurement and identify each part.', ['$X = \\mu + \\epsilon$', '$\\mu$ is estimated by 13.0 pounds; $\\epsilon$ for the 12.3-pound connector is $12.3 - 13.0 = -0.7$ pounds.'], 'Constant part about 13.0 lb; disturbances between −0.7 and +0.6 lb'),
    ]),
    problem('Classifying studies', 'Section 1-2', 'Say which method of data collection each case is, and why.', [
      part('(a) An engineer sets the reflux rate at three chosen values and measures purity at each.', ['The inputs were deliberately changed in a plan.'], 'Designed experiment'),
      part('(b) A technician records the viscosity of every batch as it is produced over a month, changing nothing.', ['The process is watched as it runs, without interference.'], 'Observational study'),
      part('(c) A student downloads five years of plant logs to look for the cause of a purity drop.', ['The data already existed, collected for other reasons.'], 'Retrospective study'),
    ]),
    problem('Regression prediction', 'Table 1-2, wire bond data', 'Use the fitted model $$\\widehat{y} = 2.26 + 2.74\\,(\\text{wire length}) + 0.0125\\,(\\text{die height})$$', [
      part('(a) Predict the pull strength for wire length 20 and die height 600 (observation 17, measured 69.00).', [`$\\widehat{y} = 2.26 + 2.74(20) + 0.0125(600) = 2.26 + 54.80 + 7.50$`], `${pred(20, 600).toFixed(2)}; measured 69.00, so the model is ${(69 - pred(20, 600)).toFixed(2)} low here`),
      part('(b) Predict for wire length 1 and die height 585 (observation 18, measured 10.30).', [`$\\widehat{y} = 2.26 + 2.74(1) + 0.0125(585) = 2.26 + 2.74 + 7.3125$`], `${pred(1, 585).toFixed(2)}; measured 10.30, so the model is ${(pred(1, 585) - 10.3).toFixed(2)} high here`),
      part('(c) By how much does the prediction change when die height goes from 100 to 400 at fixed wire length?', ['Only the die-height term changes: $0.0125 \\times (400 - 100) = 0.0125 \\times 300$'], '3.75'),
    ]),
  ],
};

function drawCube(svg) {
  svg.setAttribute('viewBox', '0 0 640 360');
  const ns = 'http://www.w3.org/2000/svg'; const mk = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  const P = { x0: 170, y0: 250, s: 150, dx: 90, dy: -60 };
  const pt = (a, b, c) => [P.x0 + (a > 0 ? P.s : 0) + (c > 0 ? P.dx : 0), P.y0 - (b > 0 ? P.s : 0) + (c > 0 ? P.dy : 0)];
  const edges = [[[-1, -1, -1], [1, -1, -1]], [[-1, 1, -1], [1, 1, -1]], [[-1, -1, 1], [1, -1, 1]], [[-1, 1, 1], [1, 1, 1]], [[-1, -1, -1], [-1, 1, -1]], [[1, -1, -1], [1, 1, -1]], [[-1, -1, 1], [-1, 1, 1]], [[1, -1, 1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1]], [[1, -1, -1], [1, -1, 1]], [[-1, 1, -1], [-1, 1, 1]], [[1, 1, -1], [1, 1, 1]]];
  const hiddenEdge = (a, b) => (a[0] < 0 && b[0] < 0 && a[2] > 0 && b[2] > 0) || (a[1] < 0 && b[1] < 0 && a[2] > 0 && b[2] > 0) || (a[0] < 0 && a[1] < 0 && b[0] < 0 && b[1] < 0);
  edges.forEach(([a, b]) => { const [x1, y1] = pt(...a), [x2, y2] = pt(...b); mk('line', { x1, y1, x2, y2, stroke: '#0072B2', 'stroke-width': 2.5, 'stroke-dasharray': hiddenEdge(a, b) ? '6 5' : 'none' }); });
  let run = 1; for (const c of [-1, 1]) for (const b of [-1, 1]) for (const a of [-1, 1]) { const [x, y] = pt(a, b, c); mk('circle', { cx: x, cy: y, r: 11, fill: '#fff', stroke: '#D55E00', 'stroke-width': 3 }); const t = mk('text', { x, y: y + 5, 'text-anchor': 'middle', style: 'font:700 13px sans-serif;fill:#15202B' }); t.textContent = run++; }
  const lab = (x, y, s, a = 'middle') => { const t = mk('text', { x, y, 'text-anchor': a, style: 'font:15px sans-serif;fill:#2A3747' }); t.textContent = s; };
  lab(P.x0 + P.s / 2, P.y0 + 40, 'Reboil temperature: −1 → +1'); lab(P.x0 - 18, P.y0 - P.s / 2, 'Reflux rate', 'end'); lab(P.x0 - 18, P.y0 - P.s / 2 + 20, '−1 → +1', 'end'); lab(P.x0 + P.s + P.dx + 16, P.y0 + P.dy / 2 - P.s / 2, 'Condensate', 'start'); lab(P.x0 + P.s + P.dx + 16, P.y0 + P.dy / 2 - P.s / 2 + 20, 'temperature −1 → +1', 'start');
  lab(430, 300, 'Run 1: all low. Run 8: all high.', 'start'); lab(430, 324, 'Each corner is one run of the column.', 'start');
}
