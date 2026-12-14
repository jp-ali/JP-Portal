export const SAMPLE_CLASSES = ['PG', 'Nursery', 'KG', 'Prep', ...Array.from({ length: 10 }, (_, i) => String(i + 1))];
export const SAMPLE_SUBJECTS = ['English', 'Urdu', 'Mathematics', 'Science', 'General Knowledge', 'Islamiat', 'Social Studies', 'Pakistan Studies', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Arabic'];
export const sampleSelectionText = ({ series, className, subject }) => `${series} · Class ${className} · ${subject}`;
