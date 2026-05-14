// Convert number to text representation
export function numberToText(num) {
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  if (num === 0) return 'zero';
  if (num < 0) return 'minus ' + numberToText(-num);

  let text = '';
  if (num >= 1000000) {
    text += numberToText(Math.floor(num / 1000000)) + ' million ';
    num %= 1000000;
  }
  if (num >= 1000) {
    text += numberToText(Math.floor(num / 1000)) + ' thousand ';
    num %= 1000;
  }
  if (num >= 100) {
    text += ones[Math.floor(num / 100)] + ' hundred ';
    num %= 100;
  }
  if (num >= 20) {
    text += tens[Math.floor(num / 10)] + ' ';
    num %= 10;
  }
  if (num > 0) {
    text += ones[num] + ' ';
  }
  return text.trim();
}

// Format phone number as text
export function phoneToText(phone) {
  if (!phone) return '';
  const cleaned = phone.toString().replace(/\D/g, '');
  return cleaned.split('').map(d => {
    const digits = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    return digits[parseInt(d)];
  }).join(' ');
}

// Validate phone number
export function validatePhone(phone) {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone.toString().replace(/\s/g, ''));
}

// Format salary as text
export function salaryToText(amount, currency = 'USD') {
  if (!amount) return 'Not specified';
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
  return formatted;
}

// Generate OTP
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Format date
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Format relative time
export function timeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  return `${months}mo ago`;
}

// Truncate text
export function truncateText(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Strip HTML tags
export function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '');
}

// Generate slug
export function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Validate email
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Application status config
export const APPLICATION_STATUSES = {
  pending: { label: 'Pending Review', color: 'yellow', icon: '⏳' },
  reviewing: { label: 'Under Review', color: 'blue', icon: '🔍' },
  shortlisted: { label: 'Shortlisted', color: 'purple', icon: '⭐' },
  interview: { label: 'Interview Scheduled', color: 'indigo', icon: '📅' },
  accepted: { label: 'Accepted', color: 'green', icon: '🎉' },
  rejected: { label: 'Not Selected', color: 'red', icon: '❌' },
};

// Job type options
export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];

// Experience levels
export const EXPERIENCE_LEVELS = ['Entry Level', 'Junior', 'Mid Level', 'Senior', 'Lead', 'Manager', 'Director', 'Executive'];

// Job categories
export const JOB_CATEGORIES = [
  'Technology', 'Design', 'Marketing', 'Sales', 'Finance', 'Healthcare',
  'Education', 'Engineering', 'Legal', 'Human Resources', 'Operations', 'Customer Service',
  'Product Management', 'Data Science', 'Cybersecurity', 'DevOps', 'Other'
];

// Cloudinary upload helper
export async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'hiringcraft_web');
  
  const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_NAME}/auto/upload`, {
    method: 'POST',
    body: formData,
  });
  return res.json();
}
