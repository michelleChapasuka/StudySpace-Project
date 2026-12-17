import type { MilestoneQuestion } from './milestone-questions'

type Item = [string, [string, string, string], number, string]

// Six additional checks per weekly topic for the first four-week exam.
const bank: Record<string, Item[][]> = {
  Mathematics: [
    [
      ['What is 0.6 as a fraction in simplest form?', ['3/5', '6/100', '2/3'], 0, '0.6 = 6/10 = 3/5.'],
      ['What is 20% of 150?', ['20', '30', '50'], 1, '0.20 × 150 = 30.'],
      ['Which decimal equals 1/8?', ['0.125', '0.25', '0.8'], 0, 'Divide 1 by 8.'],
      ['What is 3/4 + 1/8?', ['4/12', '7/8', '1/2'], 1, '3/4 = 6/8; add 1/8.'],
      ['Which integer is less than −2?', ['−1', '0', '−5'], 2, '−5 lies to the left of −2.'],
      ['A price of 80 increases by 25%. What is the new price?', ['90', '100', '105'], 1, '25% of 80 is 20; add it to 80.']
    ],
    [
      ['What is √81?', ['8', '9', '18'], 1, '9 squared is 81.'],
      ['What is 5⁰?', ['0', '1', '5'], 1, 'Any nonzero number to the power zero is 1.'],
      ['Simplify 3⁴ ÷ 3².', ['3²', '3⁶', '1'], 0, 'Subtract exponents with a common base.'],
      ['Write 0.00042 in scientific notation.', ['4.2 × 10⁻⁴', '4.2 × 10⁴', '42 × 10⁻⁴'], 0, 'Move the decimal four places to the right.'],
      ['What is 2⁻³?', ['−8', '1/8', '8'], 1, 'A negative exponent gives a reciprocal.'],
      ['Which number equals 6 × 10³?', ['600', '6000', '60 000'], 1, '10³ = 1000.']
    ],
    [
      ['Simplify 3x + 2x − x.', ['4x', '5x', '4x²'], 0, 'Combine like terms: 3 + 2 − 1 = 4.'],
      ['Expand 2(x + 3).', ['2x + 3', '2x + 6', 'x + 6'], 1, 'Multiply both terms by 2.'],
      ['Factorise 6x + 9.', ['3(2x + 3)', '3(2x + 9)', '6(x + 9)'], 0, 'Take out the common factor 3.'],
      ['What is x(x + 4)?', ['x² + 4x', '2x + 4', 'x² + 4'], 0, 'Distribute x to both terms.'],
      ['If x = 2, what is x² + 3x?', ['7', '10', '14'], 1, '4 + 6 = 10.'],
      ['Which expression equals (x + 2)(x − 2)?', ['x² − 4', 'x² + 4', 'x² − 2'], 0, 'Use the difference of two squares.']
    ],
    [
      ['Solve 3x = 18.', ['x = 6', 'x = 15', 'x = 54'], 0, 'Divide both sides by 3.'],
      ['Solve x − 7 = 4.', ['x = −3', 'x = 11', 'x = 28'], 1, 'Add 7 to both sides.'],
      ['Solve 2x < 10.', ['x < 5', 'x > 5', 'x < 10'], 0, 'Divide both sides by positive 2.'],
      ['Solve −x > 3.', ['x > −3', 'x < −3', 'x < 3'], 1, 'Multiplying by −1 reverses the inequality.'],
      ['If x + y = 7 and x − y = 1, what is x?', ['3', '4', '6'], 1, 'Add the equations: 2x = 8.'],
      ['Solve 5x + 2 = 17.', ['x = 2', 'x = 3', 'x = 5'], 1, 'Subtract 2, then divide by 5.']
    ]
  ],
  Physics: [
    [
      ['Which is the SI unit of time?', ['Hour', 'Second', 'Minute'], 1, 'The second is the SI base unit of time.'],
      ['How many metres are in 2 km?', ['200', '2000', '20 000'], 1, '1 km = 1000 m.'],
      ['What is 3 × 10²?', ['30', '300', '3000'], 1, '10² = 100.'],
      ['Which instrument measures electric current?', ['Ammeter', 'Thermometer', 'Ruler'], 0, 'Current is measured with an ammeter.'],
      ['Which is an SI unit of energy?', ['Newton', 'Joule', 'Watt'], 1, 'Energy is measured in joules.'],
      ['How many seconds are in 2 minutes?', ['60', '120', '200'], 1, 'Each minute has 60 seconds.']
    ],
    [
      ['A cyclist covers 100 m in 20 s. What is average speed?', ['2 m/s', '5 m/s', '20 m/s'], 1, 'Speed = distance/time.'],
      ['Which quantity includes direction?', ['Distance', 'Speed', 'Velocity'], 2, 'Velocity is a vector.'],
      ['A runner travels 10 m east then 4 m west. What is displacement?', ['6 m east', '14 m east', '6 m west'], 0, 'Net change in position is 10 − 4 m east.'],
      ['If speed is 4 m/s for 5 s, what distance is travelled?', ['1.25 m', '9 m', '20 m'], 2, 'Distance = speed × time.'],
      ['What does the gradient of a distance–time graph represent?', ['Speed', 'Force', 'Mass'], 0, 'Gradient is distance change divided by time change.'],
      ['A car travels 60 km in 2 h. What is average speed?', ['30 km/h', '60 km/h', '120 km/h'], 0, 'Divide 60 km by 2 h.']
    ],
    [
      ['Velocity changes from 0 to 12 m/s in 4 s. What is acceleration?', ['3 m/s²', '4 m/s²', '12 m/s²'], 0, 'Acceleration is velocity change divided by time.'],
      ['A flat line on a velocity–time graph means what?', ['Constant velocity', 'Increasing acceleration', 'Increasing velocity'], 0, 'The velocity stays the same.'],
      ['What does the gradient of a velocity–time graph measure?', ['Displacement', 'Acceleration', 'Force'], 1, 'Gradient is change in velocity over time.'],
      ['What does area under a velocity–time graph give?', ['Displacement', 'Mass', 'Power'], 0, 'Velocity multiplied by time gives displacement.'],
      ['A body slows from 10 to 4 m/s in 3 s. What is acceleration?', ['−2 m/s²', '2 m/s²', '−6 m/s²'], 0, 'The velocity change is −6 m/s; divide by 3 s.'],
      ['Which graph shows constant positive acceleration?', ['A rising straight line on velocity–time axes', 'A flat velocity–time line', 'A vertical distance–time line'], 0, 'Velocity increases by equal amounts each second.']
    ],
    [
      ['What is the unit of force?', ['Kilogram', 'Newton', 'Joule'], 1, 'Force is measured in newtons.'],
      ['A 4 kg mass accelerates at 2 m/s². What is net force?', ['2 N', '6 N', '8 N'], 2, 'F = ma = 4 × 2 N.'],
      ['What happens if net force on a moving body is zero?', ['Velocity stays constant', 'Speed must rise', 'It must stop'], 0, 'Newton’s first law allows constant velocity.'],
      ['Two equal opposite forces act on a box. What is the resultant?', ['Zero', 'Twice either force', 'One force only'], 0, 'Equal opposite forces cancel.'],
      ['Which describes a Newton’s third-law pair?', ['Equal and opposite forces on different bodies', 'Two forces on one body', 'Force and mass'], 0, 'Action and reaction act on different objects.'],
      ['A 10 N force acts right and a 3 N force left. What is the net force?', ['7 N right', '13 N right', '7 N left'], 0, 'Subtract opposing forces.']
    ]
  ],
  Chemistry: [
    [
      ['Which is an element?', ['Copper', 'Water', 'Air'], 0, 'Copper contains one type of atom.'],
      ['Which is a mixture?', ['Pure oxygen', 'Air', 'Pure sodium chloride'], 1, 'Air contains several gases.'],
      ['Which change is physical?', ['Melting ice', 'Burning wood', 'Rusting iron'], 0, 'Melting changes state, not chemical identity.'],
      ['What is a compound?', ['Substances chemically bonded in fixed ratios', 'Any blended materials', 'One atom only'], 0, 'Compounds contain different elements chemically combined.'],
      ['Which state has a fixed volume but changes shape to fit a container?', ['Solid', 'Liquid', 'Gas'], 1, 'A liquid flows while retaining its volume.'],
      ['Can a mixture usually be separated by physical methods?', ['Yes', 'Never', 'Only by nuclear reactions'], 0, 'Its components are not chemically bonded into one substance.']
    ],
    [
      ['What is the atomic number?', ['Number of protons', 'Number of neutrons', 'Total nucleons'], 0, 'Atomic number identifies the element by its protons.'],
      ['Carbon-12 has 6 protons. How many neutrons?', ['6', '12', '18'], 0, 'Mass number minus proton number is 12 − 6.'],
      ['Which particle is negatively charged?', ['Proton', 'Neutron', 'Electron'], 2, 'Electrons carry negative charge.'],
      ['A neutral atom has 8 protons. How many electrons?', ['4', '8', '16'], 1, 'A neutral atom has equal protons and electrons.'],
      ['Isotopes of one element have the same number of what?', ['Protons', 'Neutrons', 'Nucleons'], 0, 'Proton number defines the element.'],
      ['What is the mass number?', ['Protons + neutrons', 'Electrons only', 'Protons − neutrons'], 0, 'Nucleons are protons and neutrons.']
    ],
    [
      ['Which group contains the noble gases?', ['Group 1', 'Group 2', 'Group 18'], 2, 'Noble gases occupy group 18.'],
      ['How many valence electrons does sodium have?', ['1', '2', '8'], 0, 'Sodium is in group 1.'],
      ['Which period contains an atom with three occupied electron shells?', ['Period 1', 'Period 2', 'Period 3'], 2, 'Period number matches occupied shells for these elements.'],
      ['Which particle arrangement gives neon a full outer shell?', ['2,8', '2,7', '2,8,1'], 0, 'Neon has 10 electrons arranged 2,8.'],
      ['Which group contains the halogens?', ['Group 1', 'Group 17', 'Group 18'], 1, 'Halogens occupy group 17.'],
      ['What does a period in the periodic table run across?', ['A row', 'A column', 'A single atom'], 0, 'Periods are horizontal rows.']
    ],
    [
      ['What is ionic bonding?', ['Electrostatic attraction between oppositely charged ions', 'Sharing electrons between atoms', 'Mixing elements without reaction'], 0, 'Electron transfer can create ions that attract.'],
      ['What is covalent bonding?', ['Sharing electron pairs', 'Attraction of ions only', 'A physical mixture'], 0, 'Atoms share electron pairs.'],
      ['Which pair most commonly forms an ionic compound?', ['Sodium and chlorine', 'Carbon and oxygen', 'Hydrogen and oxygen'], 0, 'A metal and nonmetal commonly form ions.'],
      ['What charge does a chloride ion have?', ['+1', '−1', '0'], 1, 'Chlorine gains one electron to form Cl⁻.'],
      ['What is the formula of calcium chloride?', ['CaCl', 'CaCl₂', 'Ca₂Cl'], 1, 'Ca²⁺ balances two Cl⁻ ions.'],
      ['Which substance contains covalent molecules?', ['Water', 'Sodium chloride', 'Magnesium oxide'], 0, 'Water molecules contain shared electron pairs.']
    ]
  ],
  Biology: [
    [
      ['What is the smallest living unit?', ['Cell', 'Organ', 'Tissue'], 0, 'Cells are the basic units of life.'],
      ['Which level is made of several tissues working together?', ['Cell', 'Organ', 'Organism'], 1, 'An organ contains different tissues.'],
      ['Which process obtains usable energy from food?', ['Respiration', 'Osmosis', 'Diffusion'], 0, 'Respiration transfers energy from nutrients.'],
      ['Which is a response to a stimulus?', ['A pupil constricts in bright light', 'A rock falls', 'Water boils'], 0, 'Living systems detect and respond to changes.'],
      ['Which sequence shows increasing organisation?', ['Cell → tissue → organ', 'Organ → cell → tissue', 'Tissue → organ → cell'], 0, 'Cells form tissues, which form organs.'],
      ['What does reproduction produce?', ['New organisms', 'Only nutrients', 'Only waste'], 0, 'Reproduction creates offspring.']
    ],
    [
      ['Which structure surrounds all cells?', ['Cell membrane', 'Nucleus', 'Chloroplast'], 0, 'Every cell has a plasma membrane.'],
      ['Which cell type lacks a membrane-bound nucleus?', ['Prokaryotic cell', 'Typical animal cell', 'Typical plant cell'], 0, 'Prokaryotes have no membrane-bound nucleus.'],
      ['Where is DNA found in a typical eukaryotic cell?', ['Mostly in the nucleus', 'Only outside the cell', 'Only in a cell wall'], 0, 'Most eukaryotic DNA is in the nucleus.'],
      ['Which statement is part of cell theory?', ['All cells arise from pre-existing cells', 'Cells appear from nonliving matter every day', 'Only animals contain cells'], 0, 'Cells come from existing cells.'],
      ['Are bacteria prokaryotic or eukaryotic?', ['Prokaryotic', 'Eukaryotic', 'Neither cellular'], 0, 'Bacteria lack a membrane-bound nucleus.'],
      ['Which structure occurs in both prokaryotes and eukaryotes?', ['Ribosomes', 'Nucleus', 'Mitochondria'], 0, 'Both have ribosomes for protein synthesis.']
    ],
    [
      ['Which organelle makes proteins?', ['Ribosome', 'Golgi apparatus', 'Lysosome'], 0, 'Ribosomes build polypeptides.'],
      ['Which organelle carries out photosynthesis in plant cells?', ['Chloroplast', 'Nucleus', 'Mitochondrion'], 0, 'Chloroplasts contain the photosynthetic machinery.'],
      ['What is the main role of the nucleus?', ['Store most DNA and regulate gene expression', 'Make all ATP', 'Digest all food'], 0, 'The nucleus contains chromosomes.'],
      ['Which organelle modifies and packages proteins?', ['Golgi apparatus', 'Cell wall', 'Cytoskeleton'], 0, 'The Golgi processes and sorts cell products.'],
      ['What does the central vacuole help maintain in plant cells?', ['Turgor pressure', 'Chromosome number', 'Nerve impulses'], 0, 'Water in the vacuole helps keep the cell firm.'],
      ['What is the main job of mitochondria in aerobic cells?', ['ATP production', 'DNA transcription only', 'Light absorption'], 0, 'Mitochondria carry out most aerobic ATP production.']
    ],
    [
      ['In diffusion, particles move overall from where to where?', ['High to low concentration', 'Low to high concentration without energy', 'Only into a nucleus'], 0, 'Net diffusion follows a concentration gradient.'],
      ['What is osmosis?', ['Movement of water across a selectively permeable membrane', 'Movement of all solutes into a cell', 'Production of ATP'], 0, 'Osmosis concerns water movement.'],
      ['What does a selectively permeable membrane do?', ['Controls which substances cross', 'Allows everything through equally', 'Makes all proteins'], 0, 'It limits movement based on substance and transport route.'],
      ['What happens to an animal cell in a very hypotonic solution?', ['It may swell', 'It always shrinks', 'It becomes a bacterium'], 0, 'Water tends to enter by osmosis.'],
      ['Which transport process can move a solute against its gradient?', ['Active transport', 'Simple diffusion', 'Osmosis'], 0, 'Active transport uses energy to move against a gradient.'],
      ['What happens to a cell in a hypertonic solution?', ['It loses water', 'It gains water', 'Water cannot move'], 0, 'Water tends to leave toward the higher solute concentration.']
    ]
  ]
}

export function weekFourExtra(subject: string, topicIds: string[]): MilestoneQuestion[] {
  const groups = bank[subject]
  if (!groups || topicIds.length !== 4) return []
  return groups.flatMap((items, group) => items.map(([prompt, options, correct, explanation], index) => ({
    id: `milestone-${subject}-${group + 1}-extra-${index + 1}`,
    topic: topicIds[group], prompt, options, correct, explanation
  })))
}
