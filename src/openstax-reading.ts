import type { TextbookSection } from './textbook-match'

// Section names checked against the bookmarks in the user's OpenStax PDFs.
// Each entry is a narrow reading for one part of the week's topic, not a claim
// that a whole chapter covers every concept in a combined curriculum title.
export const openStaxFiles = new Set([
  'algebra-1_-_WEB.pdf', 'high-school-statistics_-_WEB.pdf', 'intermediate-algebra-2e_-_WEB.pdf',
  'contemporary-mathematics_-_WEB.pdf', 'college-algebra-2e_-_WEB.pdf',
  'calculus-volume-1_-_WEB.pdf', 'calculus-volume-2_-_WEB.pdf', 'calculus-volume-3_-_WEB.pdf',
  'algebra-and-trigonometry-2e_-_WEB.pdf', 'college-physics-ap-courses-2e_-_WEB.pdf',
  'university-physics-volume-1_-_WEB.pdf', 'university-physics-volume-2_-_WEB.pdf',
  'university-physics-volume-3_-_WEB.pdf', 'college-physics-2e_-_WEB.pdf', 'Physics_-_WEB.pdf',
  'organic-chemistry_-_WEB.pdf', 'chemistry-atoms-first-2e_-_WEB.pdf', 'chemistry-2e_-_WEB.pdf',
  'Concepts-Biology_-_WEB.pdf', 'BiologyforAPCourses2e_-_WEB.pdf',
  'Biology-AP-Courses_-_WEB.pdf', 'Biology-2e_-_WEB.pdf'
])

// Keys are the refresher curriculum's stable topic IDs. Exact section names
// prevent shared words in unrelated chapters from becoming recommendations.
export const openStaxReadings: Record<string, string[]> = {
  w1s0: ['Fractions', 'Decimals', 'Understanding Percent', 'Real Number Systems and Number Theory'],
  w1s1: ['The Language of Physics: Physical Quantities and Units', 'Physical Quantities and Units', 'Units and Standards'],
  w1s2: ['Phases and Classification of Matter'],
  w1s3: ['Themes and Concepts of Biology'],
  w2s0: ['Exponents and Scientific Notation', 'Properties of Exponents and Scientific Notation', 'Simplify Expressions with Roots', 'Exponents'],
  w2s1: ['Relative Motion, Distance, and Displacement', 'Speed and Velocity', 'Time, Velocity, and Speed', 'Position, Displacement, and Average Velocity'],
  w2s2: ['Atomic Structure and Symbolism', 'Atomic Structure: The Nucleus'],
  w2s3: ['Comparing Prokaryotic and Eukaryotic Cells', 'Prokaryotic Cells', 'Eukaryotic Cells'],
  w3s0: ['Algebraic Expressions', 'Use the Language of Algebra', 'Factoring Polynomials', 'Greatest Common Factor and Factor by Grouping'],
  w3s1: ['Representing Acceleration with Equations and Graphs', 'Motion with Constant Acceleration', 'Motion Equations for Constant Acceleration in One Dimension'],
  w3s2: ['The Periodic Table', 'Electronic Structure of Atoms (Electron Configurations)'],
  w3s3: ['Eukaryotic Cells', 'The Endomembrane System and Proteins', 'The Cytoskeleton'],
  w4s0: ['Use a General Strategy to Solve Linear Equations', 'Solve Linear Inequalities', 'Solve Systems of Linear Equations with Two Variables', 'Solving Systems of Linear Equations in Two Variables'],
  w4s1: ["Newton's First Law of Motion: Inertia", "Newton's Second Law of Motion", "Newton's Third Law of Motion", "Newton's Laws of Motion"],
  w4s2: ['Ionic Bonding', 'Covalent Bonding', 'Chemical Bonding and Molecular Geometry', 'Development of Chemical Bonding Theory'],
  w4s3: ['The Cell Membrane', 'Passive Transport', 'Components and Structure'],
  w5s0: ['Domain and Range', 'Relations and Functions', 'Functions and Function Notation'],
  w5s1: ['Mass and Weight', 'Normal, Tension, and Other Examples of Forces', 'Friction'],
  w5s2: ['Chemical Formulas', 'Chemical Nomenclature'],
  w5s3: ['Biological Molecules', 'Carbohydrates', 'Lipids', 'Proteins'],
  w6s0: ['Graph Linear Equations in Two Variables', 'Linear Functions', 'Graphs of Functions'],
  w6s1: ['Work, Power, and the Work–Energy Theorem', 'Work and Kinetic Energy', 'Power'],
  w6s2: ['Writing and Balancing Chemical Equations'],
  w6s3: ['Enzymes'],
  w7s0: ['Quadratic Functions', 'Graph Quadratic Functions Using Properties'],
  w7s1: ['Mechanical Energy and Conservation of Energy', 'Conservation of Energy', 'Potential Energy and Conservation of Energy'],
  w7s2: ['Formula Mass and the Mole Concept'],
  w7s3: ['Overview of Photosynthesis'],
  w8s0: ['Right Triangle Trigonometry'],
  w8s1: ['Linear Momentum, Force, and Impulse', 'Impulse and Collisions'],
  w8s2: ['Reaction Stoichiometry'],
  w8s3: ['Energy in Living Systems', 'Glycolysis'],
  w9s0: ['The Other Trigonometric Functions', 'Trigonometric Functions'],
  w9s1: ['Static Electricity and Charge: Conservation of Charge', 'Electric Charges and Fields', 'Electric Charge and Electric Field'],
  w9s2: ['Classifying Chemical Reactions'],
  w9s3: ['The Structure of DNA', 'DNA Structure and Sequencing', 'The Genetic Code'],
  w10s0: ['The Rectangular Coordinate Systems and Graphs', 'Graph Linear Equations in Two Variables'],
  w10s1: ["Ohm's law", "Ohm's Law", 'Electric Current, Resistance, and Ohm\'s Law'],
  w10s2: ['Brønsted-Lowry Acids and Bases', 'Relative Strengths of Acids and Bases', 'Acids and Bases: The Brønsted–Lowry Definition'],
  w10s3: ['The Cell Cycle', 'Meiosis', 'The Process of Meiosis'],
  w11s0: ['Sequences', 'Arithmetic Sequences', 'Geometric Sequences'],
  w11s1: ['Wave Properties: Speed, Amplitude, Frequency, and Period', 'Speed of Sound, Frequency, and Wavelength'],
  w11s2: ['Chemical Reaction Rates', 'Collision Theory'],
  w11s3: ["Mendel's Experiments", 'Laws of Inheritance'],
  w12s0: ['Definitions of Statistics, Probability, and Key Terms', 'Probability', 'Sampling and Data'],
  w12s1: ['Sound', 'The Nature of Light'],
  w12s2: ['Chemical Equilibria', 'Equilibrium Constants'],
  w12s3: ['Understanding Evolution', 'Adaptive Evolution'],
  w13s0: ['The Limit of a Function', 'Derivatives as Rates of Change'],
  w13s1: ['Electric Field', 'Electric Potential and Potential Difference'],
  w13s2: ['Review of Redox Chemistry', 'Oxidation and Reduction in Organic Chemistry'],
  w13s3: ['Digestive System', 'Digestive Systems'],
  w14s0: ['Defining the Derivative', 'The Derivative as a Function'],
  w14s1: ['Electromagnetic Induction'],
  w14s2: ['Hydrocarbons', 'Organic Chemistry'],
  w14s3: ['Overview of the Circulatory System', 'Circulatory and Respiratory Systems'],
  w15s0: ['Approximating Areas', 'The Definite Integral', 'Antiderivatives'],
  w15s1: ['Electromagnetic Waves'],
  w15s2: ['Functional Groups', 'An Overview of Organic Reactions'],
  w15s3: ['Gas Exchange across Respiratory Surfaces', 'Circulatory and Respiratory Systems'],
  w16s0: ['Transformation of Functions', 'Modeling with Linear Functions', 'Models and Applications'],
  w16s1: ['The Atom', 'Nuclear Physics', 'Atomic Physics'],
  w16s2: ['Organic Chemistry', 'An Overview of Organic Reactions'],
  w16s3: ['The Central Nervous System', 'Endocrine System'],
  w17s0: ['Maxima and Minima', 'Applied Optimization Problems', 'Related Rates'],
  w17s1: ['Vector Addition and Subtraction: Graphical Methods', 'Motion in Two and Three Dimensions'],
  w17s2: ['Energy Basics', 'Calorimetry', 'Enthalpy'],
  w17s3: ['DNA Structure and Sequencing', 'The Genetic Code', 'Prokaryotic Transcription'],
  w18s0: ['Areas between Curves', 'Applications of Integration'],
  w18s1: ['Projectile Motion'],
  w18s2: ['Chemical Reaction Rates', 'Reaction Mechanisms', 'Collision Theory'],
  w18s3: ['Regulation of Gene Expression', 'The Genetic Code'],
  w19s0: ['Exponential and Logarithmic Functions'],
  w19s1: ['Rotational Motion', 'Conditions for Static Equilibrium'],
  w19s2: ['Equilibrium Constants', 'Shifting Equilibria: Le Châtelier’s Principle'],
  w19s3: ['Prokaryotic Diversity', 'Prokaryotic Cells', 'Viral Evolution, Morphology, and Classification'],
  w20s0: ['Introduction to Differential Equations', 'Separable Equations'],
  w20s1: ['Relativity', 'Quantum Physics', 'The Atom'],
  w20s2: ['An Overview of Metabolism and Biochemical Energy', 'Biomolecules: Amino Acids, Peptides, and Proteins'],
  w20s3: ['Homeostasis and Osmoregulation', 'Innate Immune Response', 'Adaptive Immune Response'],
  w21s0: ['Applied Optimization Problems', 'Applications of Integration'],
  w21s1: ['Work and Kinetic Energy', 'Linear Momentum, Force, and Impulse'],
  w21s2: ['Organic Chemistry', 'An Overview of Organic Reactions'],
  w21s3: ['Cell Structure and Function', 'The Cell Membrane'],
  w22s0: ['Definitions of Statistics, Probability, and Key Terms', 'Probability'],
  w22s1: ['Electrical Circuits', 'Magnetism and Its Historical Discoveries'],
  w22s2: ['Quantitative Chemical Analysis', 'Reaction Stoichiometry'],
  w22s3: ['Regulation of Gene Expression', 'The Genetic Code']
}

function key(value: string): string {
  return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
    .replace(/^(?:chapter|unit|lesson)\s+\d+(?:\.\d+)*\s*|^\d+(?:\.\d+)*\s*/, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function curatedOpenStaxSections(filename: string | undefined, topicId: string, sections: TextbookSection[]): TextbookSection[] | null {
  if (!filename || !openStaxFiles.has(filename) || !/^w\d+s[0-3]$/.test(topicId)) return null
  const wanted = new Set((openStaxReadings[topicId] || []).map(key))
  if (!wanted.size) return []
  return sections.filter(section => wanted.has(key(section.title)))
}

export function openStaxSectionOrder(topicId: string, title: string): number {
  return (openStaxReadings[topicId] || []).findIndex(candidate => key(candidate) === key(title))
}

export function openStaxBookRank(filename: string, week: number): number {
  const mathsEarly = ['intermediate-algebra-2e_-_WEB.pdf', 'contemporary-mathematics_-_WEB.pdf', 'algebra-1_-_WEB.pdf', 'high-school-statistics_-_WEB.pdf', 'college-algebra-2e_-_WEB.pdf', 'algebra-and-trigonometry-2e_-_WEB.pdf', 'calculus-volume-1_-_WEB.pdf', 'calculus-volume-2_-_WEB.pdf', 'calculus-volume-3_-_WEB.pdf']
  const mathsLater = ['calculus-volume-1_-_WEB.pdf', 'calculus-volume-2_-_WEB.pdf', 'high-school-statistics_-_WEB.pdf', 'college-algebra-2e_-_WEB.pdf', 'algebra-and-trigonometry-2e_-_WEB.pdf', 'intermediate-algebra-2e_-_WEB.pdf', 'contemporary-mathematics_-_WEB.pdf', 'calculus-volume-3_-_WEB.pdf', 'algebra-1_-_WEB.pdf']
  const physics = ['Physics_-_WEB.pdf', 'college-physics-2e_-_WEB.pdf', 'college-physics-ap-courses-2e_-_WEB.pdf', 'university-physics-volume-1_-_WEB.pdf', 'university-physics-volume-2_-_WEB.pdf', 'university-physics-volume-3_-_WEB.pdf']
  const chemistry = week >= 14 ? ['organic-chemistry_-_WEB.pdf', 'chemistry-2e_-_WEB.pdf', 'chemistry-atoms-first-2e_-_WEB.pdf'] : ['chemistry-2e_-_WEB.pdf', 'chemistry-atoms-first-2e_-_WEB.pdf', 'organic-chemistry_-_WEB.pdf']
  const biology = ['Concepts-Biology_-_WEB.pdf', 'Biology-2e_-_WEB.pdf', 'BiologyforAPCourses2e_-_WEB.pdf', 'Biology-AP-Courses_-_WEB.pdf']
  for (const order of [week <= 12 ? mathsEarly : mathsLater, physics, chemistry, biology]) {
    const rank = order.indexOf(filename)
    if (rank >= 0) return rank
  }
  return 20
}
