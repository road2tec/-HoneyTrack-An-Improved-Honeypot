import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    srcIp: { type: String, required: true, index: true },
    srcPort: { type: Number, default: 0 },
    dstPort: { type: Number, required: true },
    service: { type: String, enum: ['ssh', 'http', 'ftp', 'telnet'], required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    credentials: {
      type: [{ username: String, password: String }],
      default: [],
    },
    commands: { type: [String], default: [] },
    http: {
      type: {
        method: String,
        path: String,
        headers: mongoose.Schema.Types.Mixed,
        body: String,
      },
      default: undefined,
    },
    rules: { type: [String], default: [] },
    factors: {
      F: { type: Number, required: true },
      S: { type: Number, required: true },
      P: { type: Number, required: true },
      B: { type: Number, required: true },
    },
    score: { type: Number, required: true, min: 0, max: 100 },
    severity: { type: String, enum: ['Low', 'Medium', 'High'], required: true, index: true },
    acknowledged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

eventSchema.index({ srcIp: 1, timestamp: -1 });

const alertSchema = new mongoose.Schema(
  {
    srcIp: { type: String, required: true, index: true },
    service: { type: String, required: true },
    score: { type: Number, required: true },
    severity: { type: String, enum: ['High'], default: 'High' },
    rules: { type: [String], default: [] },
    eventIds: { type: [String], default: [] },
    eventCount: { type: Number, default: 1 },
    acknowledged: { type: Boolean, default: false, index: true },
    acknowledgedBy: { type: String, default: null },
    acknowledgedAt: { type: Date, default: null },
    lastTriggeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const attackerSchema = new mongoose.Schema(
  {
    srcIp: { type: String, required: true, unique: true, index: true },
    firstSeen: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now },
    totalEvents: { type: Number, default: 1 },
    highestScore: { type: Number, default: 0 },
    servicesTargeted: { type: [String], default: [] },
    rulesTriggered: { type: [String], default: [] },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'analyst'], default: 'admin' },
  },
  { timestamps: true }
);

export const EventModel = mongoose.models.Event || mongoose.model('Event', eventSchema);
export const AlertModel = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
export const AttackerModel = mongoose.models.Attacker || mongoose.model('Attacker', attackerSchema);
export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
