export const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biotechnology',
  'Mathematics',
  'Physics',
  'Economics',
  'Business Administration',
];

export const STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended'];

export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];

export const YEAR_LEVELS = [
  { value: 1, label: 'Year 1 (Freshman)' },
  { value: 2, label: 'Year 2 (Sophomore)' },
  { value: 3, label: 'Year 3 (Junior)' },
  { value: 4, label: 'Year 4 (Senior)' },
];

export const EMPTY_STUDENT = {
  student_code: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: 'Prefer not to say',
  department: 'Computer Science',
  year_level: 1,
  gpa: '',
  status: 'Active',
  enrollment_date: new Date().toISOString().slice(0, 10),
  address: '',
};
