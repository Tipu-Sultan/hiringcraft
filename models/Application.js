import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  message: { type: String, default: '' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now },
});

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: { type: String, default: '' },
  resume: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'shortlisted', 'interview', 'accepted', 'rejected'],
    default: 'pending'
  },
  timeline: [timelineSchema],
  interviewDate: { type: Date },
  interviewMode: { type: String, enum: ['online', 'offline', 'phone'], default: 'online' },
  interviewLocation: { type: String, default: '' },
  interviewNotes: { type: String, default: '' },
  employerNotes: { type: String, default: '' },
  rating: { type: Number, min: 1, max: 5 },
  isWithdrawn: { type: Boolean, default: false },
}, { timestamps: true });

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model('Application', applicationSchema);
