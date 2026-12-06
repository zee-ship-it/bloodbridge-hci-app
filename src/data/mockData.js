export const BLOOD_GROUPS = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'];

export const CITY_ZONES = [
  'Faisalabad (All Zones)',
  'Peoples Colony',
  'Jail Road / Allied Area',
  'Samanabad',
  'D Ground',
  'Madina Town',
  'Jaranwala Road',
];

export const HOSPITALS = [
  'Allied Hospital, Faisalabad',
  'DHQ Hospital, Faisalabad',
  'Faisal Hospital, Faisalabad',
];

export const BLOOD_BANKS = [
  {
    id: 'bb-1',
    name: 'Allied Hospital Blood Bank',
    zone: 'Jail Road / Allied Area',
    city: 'Faisalabad',
    address: 'Jail Road, Faisalabad',
    phone: '041-9210080',
    distance: '2.1 km away',
    updatedLabel: 'Today, 12:45 PM',
    isStale: false,
    stock: { 'B+': 6, 'O+': 8, 'O−': 4, 'A+': 5, 'AB+': 2 },
  },
  {
    id: 'bb-2',
    name: 'DHQ Hospital Blood Bank',
    zone: 'Faisalabad (All Zones)',
    city: 'Faisalabad',
    address: 'Mall Road, Faisalabad',
    phone: '041-9200161',
    distance: '3.4 km away',
    updatedLabel: 'Today, 11:30 AM',
    isStale: false,
    stock: { 'B+': 2, 'O+': 4, 'A+': 3, 'B−': 1 },
  },
  {
    id: 'bb-3',
    name: 'Faisal Hospital Blood Bank',
    zone: 'Peoples Colony',
    city: 'Faisalabad',
    address: 'Peoples Colony No. 1, Faisalabad',
    phone: '041-8541122',
    distance: '2.8 km away',
    updatedLabel: 'Today, 5:10 AM',
    isStale: true,
    stock: { 'B+': 3, 'A+': 2, 'O+': 5 },
  },
];

export const MASKED_DONORS = [
  {
    id: 'Donor #402 (Masked)',
    bloodGroup: 'B+',
    zone: 'Peoples Colony',
    distance: '1.8 km',
    eligible: true,
  },
  {
    id: 'Donor #118 (Masked)',
    bloodGroup: 'B+',
    zone: 'Samanabad',
    distance: '3.2 km',
    eligible: true,
  },
  {
    id: 'Donor #209 (Masked)',
    bloodGroup: 'O−',
    zone: 'D Ground',
    distance: '2.5 km',
    eligible: true,
  },
  {
    id: 'Donor #315 (Masked)',
    bloodGroup: 'A+',
    zone: 'Madina Town',
    distance: '4.1 km',
    eligible: true,
  },
];

export const INITIAL_ALERTS = [
  {
    id: 'req-4821',
    status: 'critical',
    isNew: true,
    bloodGroup: 'B+',
    units: 2,
    hospital: 'Allied Hospital, Jail Road',
    shortHospital: 'Allied Hospital',
    ward: 'Surgical ICU',
    distance: '2.1 km',
    timeAgo: '2 mins ago',
    requesterPhone: '0300-7654321',
  },
  {
    id: 'req-4810',
    status: 'fulfilled',
    isNew: false,
    bloodGroup: 'O+',
    units: 1,
    hospital: 'National Hospital, Faisalabad',
    shortHospital: 'National Hospital',
    ward: 'Emergency Ward',
    distance: '3.6 km',
    timeAgo: 'Yesterday',
    requesterPhone: '0301-0000000',
  },
];

export const TEST_CREDENTIALS = {
  phone: '03001234567',
  validOtp: '123456',
};