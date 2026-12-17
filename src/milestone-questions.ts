import type { Row } from './data'

const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology'] as const

export type MilestoneQuestion = {
  id: string
  topic: string
  prompt: string
  options: [string, string, string]
  correct: number
  explanation: string
}

type Item = [prompt: string, options: [string, string, string], correct: number, explanation: string]

// One short, original check for each weekly refresher topic. Weeks 23–24
// revisit earlier ideas because those programme weeks are exam preparation.
const bank: Record<(typeof subjects)[number], Item[]> = {
  Mathematics: [
    ['What is 3/4 as a percentage?', ['25%', '75%', '80%'], 1, '3 divided by 4 is 0.75, or 75%.'],
    ['What is 2³ × 2²?', ['16', '32', '64'], 1, 'Add the exponents to get 2⁵.'],
    ['Factorise x² − 9.', ['(x − 3)(x + 3)', '(x − 9)(x + 1)', '(x − 3)²'], 0, 'Use the difference of two squares.'],
    ['Solve 2x + 3 = 11.', ['x = 3', 'x = 4', 'x = 7'], 1, 'Subtract 3, then divide by 2.'],
    ['If f(x) = 3x − 1, what is f(2)?', ['4', '5', '6'], 1, 'Substitute x = 2 to obtain 6 − 1.'],
    ['What is the gradient of y = −2x + 5?', ['−2', '2', '5'], 0, 'In y = mx + c, m is the gradient.'],
    ['What is the vertex of y = (x − 2)² + 3?', ['(−2, 3)', '(2, 3)', '(2, −3)'], 1, 'Vertex form y = (x − h)² + k has vertex (h, k).'],
    ['In a right triangle, sin θ equals which ratio?', ['opposite / hypotenuse', 'adjacent / hypotenuse', 'opposite / adjacent'], 0, 'Sine compares the opposite side with the hypotenuse.'],
    ['What is sin 30°?', ['0', '1/2', '1'], 1, 'The unit-circle value is one half.'],
    ['What is the midpoint of (2, 4) and (6, 8)?', ['(4, 6)', '(8, 12)', '(2, 2)'], 0, 'Average the x coordinates and the y coordinates.'],
    ['What is the next term in 3, 7, 11, 15, …?', ['17', '19', '21'], 1, 'Add 4 to the previous term.'],
    ['What is the probability of rolling an even number on a fair die?', ['1/3', '1/2', '2/3'], 1, 'Three of the six outcomes are even.'],
    ['What is the limit of (x² − 1)/(x − 1) as x approaches 1?', ['0', '1', '2'], 2, 'For x ≠ 1, the expression simplifies to x + 1.'],
    ['What is the derivative of x³?', ['x²', '2x', '3x²'], 2, 'Apply the power rule.'],
    ['What is an antiderivative of 2x?', ['x²', '2x²', '2'], 0, 'The derivative of x² is 2x.'],
    ['If f(x) = 2x + 1, which expression is its inverse?', ['(x − 1)/2', '2x − 1', '(x + 1)/2'], 0, 'Swap x and y and solve for y.'],
    ['For f(x) = x², which x gives a stationary point?', ['−1', '0', '1'], 1, 'Set the derivative 2x equal to zero.'],
    ['What is the definite integral of 2x from 0 to 2?', ['2', '4', '8'], 1, 'An antiderivative is x²; evaluate 4 − 0.'],
    ['Solve 2ˣ = 8.', ['x = 2', 'x = 3', 'x = 4'], 1, '8 is 2³.'],
    ['Which function solves dy/dx = 2x?', ['y = x² + C', 'y = 2 + C', 'y = 2x² + C'], 0, 'Integrating 2x gives x² plus a constant.'],
    ['What is the derivative of sin x?', ['cos x', '−sin x', '1/sin x'], 0, 'The derivative of sin x is cos x.'],
    ['What is the mean of 2, 4 and 9?', ['4', '5', '6'], 1, 'Their sum is 15; divide by 3.'],
    ['Solve x² − 5x + 6 = 0.', ['x = 1 or 6', 'x = 2 or 3', 'x = −2 or −3'], 1, 'Factor as (x − 2)(x − 3).'],
    ['If f(x) = x², what is f′(4)?', ['4', '8', '16'], 1, 'f′(x) = 2x, so f′(4) = 8.']
  ],
  Physics: [
    ['Which is the SI base unit of mass?', ['Gram', 'Kilogram', 'Newton'], 1, 'The kilogram is the SI base unit of mass.'],
    ['A walker goes 3 m east then 3 m west. What is the displacement?', ['0 m', '3 m east', '6 m'], 0, 'The final position equals the starting position.'],
    ['Velocity changes from 4 to 10 m/s in 3 s. What is average acceleration?', ['2 m/s²', '3 m/s²', '6 m/s²'], 0, 'Change in velocity divided by time is 6/3.'],
    ['What force accelerates 2 kg at 3 m/s²?', ['1.5 N', '5 N', '6 N'], 2, 'Newton’s second law gives F = ma.'],
    ['What is the weight of a 2 kg mass if g = 10 N/kg?', ['0.2 N', '20 N', '200 N'], 1, 'Weight is mass times gravitational field strength.'],
    ['How much work is done by a 5 N force moving an object 3 m in its direction?', ['8 J', '15 J', '25 J'], 1, 'Work is force times distance along the force.'],
    ['If mechanical energy is conserved, what happens as a falling object loses potential energy?', ['Kinetic energy increases', 'Total energy disappears', 'Mass increases'], 0, 'Potential energy is transferred to kinetic energy.'],
    ['A 2 kg object moves at 3 m/s. What is its momentum?', ['1.5 kg·m/s', '5 kg·m/s', '6 kg·m/s'], 2, 'Momentum p = mv.'],
    ['What happens to two like electric charges?', ['They repel', 'They attract', 'Nothing'], 0, 'Like charges repel.'],
    ['A 6 V source is across 3 Ω. What is the current?', ['0.5 A', '2 A', '18 A'], 1, 'Use I = V/R.'],
    ['A wave has frequency 2 Hz and wavelength 3 m. What is its speed?', ['1.5 m/s', '5 m/s', '6 m/s'], 2, 'Wave speed = frequency × wavelength.'],
    ['Which quantity determines the pitch of a sound?', ['Amplitude', 'Frequency', 'Speed in vacuum'], 1, 'Higher frequency corresponds to higher pitch.'],
    ['Electric field direction is defined by the force on which charge?', ['Positive test charge', 'Negative test charge', 'Neutron'], 0, 'The field points in the direction a positive test charge would be pushed.'],
    ['What change in magnetic flux can induce an emf?', ['No change', 'A changing flux', 'Only a steady current'], 1, 'Faraday’s law relates induced emf to changing magnetic flux.'],
    ['Which electromagnetic wave has a longer wavelength?', ['Radio wave', 'Visible light', 'X-ray'], 0, 'Radio waves have longer wavelengths than visible light or X-rays.'],
    ['What is emitted in alpha decay?', ['A helium nucleus', 'An electron', 'A photon'], 0, 'An alpha particle consists of two protons and two neutrons.'],
    ['A 3 N east vector and 4 N north vector have what resultant magnitude?', ['1 N', '5 N', '7 N'], 1, 'Use the Pythagorean theorem for perpendicular vectors.'],
    ['Ignoring air resistance, which acceleration acts on a projectile?', ['Horizontal only', 'Downward g', 'Upward g'], 1, 'Gravity accelerates the projectile downward.'],
    ['What balances clockwise torque in rotational equilibrium?', ['Equal counterclockwise torque', 'Greater speed', 'Zero mass'], 0, 'Net torque must be zero.'],
    ['What does the photoelectric effect show?', ['Light can transfer energy in quanta', 'Light has no energy', 'Only sound is a wave'], 0, 'Electrons can be ejected by photons above a threshold frequency.'],
    ['If net force is zero, what happens to velocity?', ['It remains constant', 'It must increase', 'It must be zero'], 0, 'Newton’s first law allows constant nonzero velocity.'],
    ['What direction is a magnetic field around a straight current-carrying wire?', ['Circular around the wire', 'Only along the wire', 'Always upward'], 0, 'Magnetic field lines form circles around the wire.'],
    ['A 10 N force acts on 2 kg. What is the acceleration?', ['2 m/s²', '5 m/s²', '20 m/s²'], 1, 'Apply a = F/m.'],
    ['What energy does a 2 kg mass have at 5 m/s?', ['10 J', '25 J', '50 J'], 1, 'Kinetic energy is ½mv² = 25 J.']
  ],
  Chemistry: [
    ['Which is a pure compound?', ['Air', 'Sodium chloride', 'Tap water'], 1, 'Sodium chloride has a fixed chemical composition.'],
    ['Isotopes of one element differ in their number of which particles?', ['Protons', 'Neutrons', 'Electrons only'], 1, 'They share a proton number and differ in neutron number.'],
    ['Which period contains sodium?', ['Period 1', 'Period 2', 'Period 3'], 2, 'Sodium has electrons in three occupied shells.'],
    ['What bond holds oxygen and hydrogen together within water?', ['Covalent', 'Ionic', 'Metallic'], 0, 'The atoms share electron pairs.'],
    ['What is the formula of magnesium chloride?', ['MgCl', 'MgCl₂', 'Mg₂Cl'], 1, 'Mg²⁺ needs two Cl⁻ ions for charge balance.'],
    ['Balance H₂ + O₂ → H₂O. What coefficient goes before H₂O?', ['1', '2', '3'], 1, '2H₂ + O₂ → 2H₂O.'],
    ['What is the molar mass of H₂O using H = 1 and O = 16?', ['17 g/mol', '18 g/mol', '20 g/mol'], 1, 'Add 2 × 1 and 16.'],
    ['How many moles are in 36 g of H₂O if M = 18 g/mol?', ['0.5 mol', '2 mol', '18 mol'], 1, 'n = m/M = 36/18.'],
    ['Which sign commonly indicates gas formation in a reaction?', ['Bubbles appear', 'Only the mass changes', 'A solid always melts'], 0, 'Bubbles can indicate a gaseous product.'],
    ['Which pH is acidic?', ['3', '7', '11'], 0, 'A pH below 7 is acidic under ordinary classroom conditions.'],
    ['What generally happens to reaction rate when temperature rises?', ['It often rises', 'It must become zero', 'It is always unchanged'], 0, 'A larger fraction of collisions has sufficient energy.'],
    ['At dynamic equilibrium, which rates are equal?', ['Forward and reverse', 'Only forward and zero', 'All particle speeds'], 0, 'The forward and reverse reaction rates match.'],
    ['What is oxidation in terms of electrons?', ['Gain of electrons', 'Loss of electrons', 'No electron change'], 1, 'Oxidation is loss of electrons.'],
    ['What is the simplest alkane formula?', ['CH₄', 'C₂H₄', 'C₂H₂'], 0, 'Methane, CH₄, is the simplest alkane.'],
    ['Which functional group identifies an alcohol?', ['−OH', '−COOH', '−NH₂'], 0, 'Alcohols contain a hydroxyl group.'],
    ['What forms when an alcohol reacts with a carboxylic acid?', ['An ester', 'An alkane', 'An ionic salt only'], 0, 'Esterification forms an ester and water.'],
    ['An exothermic reaction does what to its surroundings?', ['Transfers heat to them', 'Always cools them', 'Transfers no energy'], 0, 'Exothermic processes release heat to the surroundings.'],
    ['A catalyst changes reaction rate by doing what?', ['Lowering activation energy', 'Changing equilibrium constant', 'Creating reactants'], 0, 'It provides a pathway with lower activation energy.'],
    ['What does a larger equilibrium constant generally favour?', ['Products', 'Reactants', 'Neither side under any conditions'], 0, 'A large K means the equilibrium mixture is product-favoured.'],
    ['Which biomolecule is built from amino acids?', ['Protein', 'Starch', 'Lipid'], 0, 'Amino acids link to form proteins.'],
    ['Which group makes an organic molecule a carboxylic acid?', ['−COOH', '−OH only', '−CHO'], 0, 'Carboxylic acids contain a carboxyl group.'],
    ['What is the mole ratio of H₂ to H₂O in 2H₂ + O₂ → 2H₂O?', ['1:1', '2:1', '1:2'], 0, 'The coefficients are both 2.'],
    ['Which particles must be conserved in a balanced chemical equation?', ['Atoms of each element', 'Only electrons', 'Only molecules'], 0, 'Each element has the same atom count on both sides.'],
    ['What is the pH of a neutral aqueous solution at 25 °C?', ['0', '7', '14'], 1, 'Neutral water has pH 7 at 25 °C.']
  ],
  Biology: [
    ['Which is a tissue?', ['Heart', 'Muscle tissue', 'Human body'], 1, 'A tissue is a group of similar cells working together.'],
    ['What distinguishes eukaryotic cells from prokaryotic cells?', ['A membrane-bound nucleus', 'DNA', 'A cell membrane'], 0, 'Eukaryotes have a membrane-bound nucleus.'],
    ['Which organelle produces most ATP during aerobic respiration?', ['Mitochondrion', 'Ribosome', 'Golgi apparatus'], 0, 'Mitochondria produce most ATP in aerobic respiration.'],
    ['What moves across a selectively permeable membrane in osmosis?', ['Starch', 'Water', 'Protein'], 1, 'Osmosis is the movement of water.'],
    ['Which biological molecule stores genetic information?', ['DNA', 'Starch', 'Lipid'], 0, 'DNA carries inherited instructions.'],
    ['What is an enzyme?', ['A biological catalyst', 'A membrane', 'An energy store'], 0, 'Enzymes speed reactions without being used up.'],
    ['Which gas do plants take in for photosynthesis?', ['Oxygen', 'Carbon dioxide', 'Nitrogen'], 1, 'Carbon dioxide supplies carbon for glucose synthesis.'],
    ['Which process releases usable energy from glucose in cells?', ['Osmosis', 'Cellular respiration', 'Diffusion'], 1, 'Respiration transfers energy to ATP.'],
    ['What is a gene?', ['A DNA sequence with information for a product', 'A whole organism', 'A type of organelle'], 0, 'Genes are regions of DNA carrying instructions.'],
    ['Which process makes gametes with half the chromosome number?', ['Mitosis', 'Meiosis', 'Binary fission'], 1, 'Meiosis produces haploid cells.'],
    ['If A is dominant and a is recessive, what is the phenotype of Aa?', ['Dominant trait', 'Recessive trait', 'Neither trait'], 0, 'The dominant allele is expressed in a heterozygote.'],
    ['What is natural selection?', ['Differential survival and reproduction of inherited traits', 'Every organism choosing traits', 'Random change within one lifetime'], 0, 'Inherited traits affecting reproduction can become more common.'],
    ['Where does most nutrient absorption occur?', ['Small intestine', 'Stomach', 'Oesophagus'], 0, 'Villi in the small intestine increase absorption area.'],
    ['What is the main function of red blood cells?', ['Carry oxygen', 'Make bile', 'Digest starch'], 0, 'Haemoglobin carries oxygen.'],
    ['Where does gas exchange occur in human lungs?', ['Alveoli', 'Trachea', 'Diaphragm'], 0, 'Alveoli have thin walls for diffusion.'],
    ['Which system sends rapid electrical signals through neurons?', ['Nervous system', 'Digestive system', 'Skeletal system'], 0, 'Neurons conduct electrical impulses.'],
    ['What is the general direction of information flow in gene expression?', ['DNA → RNA → protein', 'Protein → DNA → RNA', 'RNA → protein → DNA'], 0, 'Transcription makes RNA, which can be translated into protein.'],
    ['A mutation is a change in what?', ['DNA sequence', 'Only body temperature', 'Only cell size'], 0, 'Mutations alter a DNA sequence.'],
    ['Which microorganism has no cellular structure?', ['Virus', 'Bacterium', 'Yeast'], 0, 'Viruses are acellular.'],
    ['What is homeostasis?', ['Maintaining internal conditions within limits', 'Stopping all change', 'Producing only antibodies'], 0, 'Feedback systems regulate internal conditions.'],
    ['What controls movement of substances into and out of a cell?', ['Cell membrane', 'Cell wall only', 'Nucleolus'], 0, 'The cell membrane selectively regulates exchange.'],
    ['Which molecule carries coded information from DNA to ribosomes?', ['mRNA', 'Glucose', 'ATP'], 0, 'Messenger RNA carries the code for protein synthesis.'],
    ['Which division produces two genetically similar daughter cells?', ['Mitosis', 'Meiosis', 'Fertilisation'], 0, 'Mitosis produces cells with the same chromosome number.'],
    ['What do antibodies bind to specifically?', ['Antigens', 'Glucose', 'Water'], 0, 'Antibodies recognise specific antigens.']
  ]
}

export function milestoneQuestions(subject: string, endWeek: number, topics: Row[]): MilestoneQuestion[] {
  if (!subjects.some(item => item === subject) || endWeek < 4 || endWeek > 24 || endWeek % 4 !== 0) return []
  const items = bank[subject as (typeof subjects)[number]]
  return topics
    .filter(topic => topic.subject === subject && Number(topic.week) > endWeek - 4 && Number(topic.week) <= endWeek)
    .sort((a, b) => Number(a.week) - Number(b.week))
    .map(topic => {
      const week = Number(topic.week)
      const [prompt, options, correct, explanation] = items[week - 1]
      return { id: `milestone-${subject}-${week}`, topic: topic.id, prompt, options, correct, explanation }
    })
}
