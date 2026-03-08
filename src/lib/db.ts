export interface Specialty {
  id: string;
  name: string;
  showOnHomepage: boolean; // Keep for fallback, but logic will prefer clickCount
  icon: string;
  clickCount: number; // New: Tracks popularity
}

export interface Hospital {
  id: string;
  name: string;
  phone: string;
  address: string;
  generalCapabilityScore: number; // Represents "Big" hospital resource factor (0-100)
  suitabilityScores: Record<string, number>; // specialtyId -> score (0-100)
  isMajorCenter?: boolean; // Flag for "Big" hospitals with extensive resources
}

export const specialties: Specialty[] = [
  { id: 'cardiology', name: 'Cardiology', showOnHomepage: true, icon: 'Heart', clickCount: 150 },
  { id: 'hand-surgery', name: 'Hand Surgery', showOnHomepage: true, icon: 'Activity', clickCount: 120 },
  { id: 'gynecology', name: 'Gynecology', showOnHomepage: true, icon: 'Users', clickCount: 95 },
  { id: 'ophthalmology', name: 'Ophthalmology', showOnHomepage: true, icon: 'Eye', clickCount: 80 },
  { id: 'pediatrics', name: 'Pediatrics', showOnHomepage: false, icon: 'Baby', clickCount: 45 },
  { id: 'emergency', name: 'General Emergency', showOnHomepage: true, icon: 'Stethoscope', clickCount: 200 },
];

export const hospitals: Hospital[] = [
  {
    id: 'fairfield',
    name: 'Fairfield Hospital',
    phone: '02 9616 8111',
    address: 'Corner Polding St & Prairie Vale Rd, Prairiewood NSW 2176',
    generalCapabilityScore: 75,
    suitabilityScores: {
      'hand-surgery': 100, // Top choice for hand surgery
    },
  },
  {
    id: 'auburn',
    name: 'Auburn Hospital',
    phone: '02 8759 3000',
    address: 'Hargrave Rd, Auburn NSW 2144',
    generalCapabilityScore: 70,
    suitabilityScores: {
      'hand-surgery': 90, // Excellent hand surgery unit
    },
  },
  {
    id: 'sydney-eye',
    name: 'Sydney Eye Hospital',
    phone: '02 9382 7111',
    address: '8 Macquarie St, Sydney NSW 2000',
    generalCapabilityScore: 60,
    suitabilityScores: {
      'ophthalmology': 100, // Primary eye specialty center
    },
  },
  {
    id: 'rpa',
    name: 'Royal Prince Alfred (RPA)',
    phone: '02 9515 6111',
    address: '50 Missenden Rd, Camperdown NSW 2050',
    generalCapabilityScore: 98,
    isMajorCenter: true,
    suitabilityScores: {
      'gynecology': 95,
      'cardiology': 95,
      'emergency': 98,
    },
  },
  {
    id: 'westmead',
    name: 'Westmead Hospital',
    phone: '02 8890 5555',
    address: 'Corner Hawkesbury and Darcy Roads, Westmead NSW 2145',
    generalCapabilityScore: 99,
    isMajorCenter: true,
    suitabilityScores: {
      'gynecology': 95,
      'cardiology': 98,
      'emergency': 100,
    },
  },
  {
    id: 'st-vincents',
    name: "St Vincent's Hospital",
    phone: '02 8382 1111',
    address: '390 Victoria St, Darlinghurst NSW 2010',
    generalCapabilityScore: 92,
    isMajorCenter: true,
    suitabilityScores: {
      'cardiology': 99,
      'emergency': 95,
    },
  },
];

export const mockExamplePairs = [
  { hospital: 'Fairfield Hospital', specialty: 'Hand Surgery' },
  { hospital: 'Sydney Eye Hospital', specialty: 'Ophthalmology' },
  { hospital: 'Westmead Hospital', specialty: 'Gynecology' },
  { hospital: 'RPA', specialty: 'Cardiology' },
];
