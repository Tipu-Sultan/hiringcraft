import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  requirements: { type: String, default: '' },
  responsibilities: { type: String, default: '' },
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  companyLogo: { type: String, default: '' },
  location: { type: String, required: true },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'], required: true },
  category: { type: String, required: true },
  experienceLevel: { type: String, required: true },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  salaryCurrency: { type: String, default: 'USD' },
  salaryPeriod: { type: String, enum: ['hourly', 'monthly', 'yearly'], default: 'yearly' },
  skills: [{ type: String }],
  benefits: [{ type: String }],
  applicationDeadline: { type: Date },
  status: { type: String, enum: ['active', 'closed', 'paused', 'draft'], default: 'active' },
  isBlocked: { type: Boolean, default: false },
  blockReason: { type: String, default: '' },
  views: { type: Number, default: 0 },
  applicationsCount: { type: Number, default: 0 },
  reportCount: { type: Number, default: 0 },
  reports: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String },
    createdAt: { type: Date, default: Date.now },
  }],
  featured: { type: Boolean, default: false },
  urgent: { type: Boolean, default: false },
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', companyName: 'text', skills: 'text' });

export default mongoose.models.Job || mongoose.model('Job', jobSchema);
