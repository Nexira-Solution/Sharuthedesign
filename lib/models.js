import mongoose from 'mongoose';
const { Schema } = mongoose;
const opts = { timestamps: true };
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

export const Category = model('Category', new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  subtitle: { type: String, default: '' },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  audience: { type: String, enum: ['all', 'men', 'women', 'kids', 'family', 'family-group'], default: 'all', index: true },
  parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
  layoutStyle: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, opts));

export const Product = model('Product', new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  description: { type: String, default: '' },
  audience: { type: String, enum: ['men', 'women', 'kids', 'family', 'family-group'], default: 'men', index: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  subcategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
  layoutType: {
    type: String,
    enum: ['editorial-feature', 'masonry', 'luxury-two-col', 'full-bleed', 'asymmetric-three', ''],
    default: '',
  },
  order: { type: Number, default: 0 },
  images: { type: [String], default: [] },
  fabric: { type: String, default: '' },
  colors: { type: [String], default: [] },
  price: { type: String, default: '' },
  groupMatching: { type: Boolean, default: false, index: true },
  comboPieces: [{
    label: { type: String, default: '' },
    garmentType: { type: String, default: '' },
    audience: { type: String, default: '' },
    image: { type: String, default: '' },
  }],
  hotspots: [{
    x: { type: Number, default: 50 },
    y: { type: Number, default: 50 },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
  }],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  isVisible: { type: Boolean, default: true },
  showInGallery: { type: Boolean, default: false, index: true },
}, opts));

const stepSchema = new Schema({
  name: { type: String, default: '' },
  label: { type: String, required: true },
  instruction: { type: String, default: '' },
  description: { type: String, default: '' },
  tip: { type: String, default: '' },
  image: { type: String, default: '' },
  diagramKey: { type: String, default: '' },
  typicalRange: { type: String, default: '' },
  unit: { type: String, enum: ['cm', 'inches', ''], default: '' },
  isRequired: { type: Boolean, default: true },
  isEnabled: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
  minValue: { type: Number, default: undefined },
  maxValue: { type: Number, default: undefined },
}, { _id: false });

export const Guide = model('Guide', new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  audience: { type: String, enum: ['men', 'women', 'kids', 'family', 'family-group', 'all'], default: 'all', index: true },
  parentCategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
  categorySlug: { type: String, default: '' },
  description: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  unit: { type: String, enum: ['inches', 'cm'], default: 'inches' },
  steps: { type: [stepSchema], default: [] },
  templateVersion: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, opts));

export const Submission = model('Submission', new Schema({
  customerName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, default: '' },
  country: { type: String, default: '' },
  city: { type: String, default: '' },
  audience: { type: String, default: 'men' },
  guide: { type: Schema.Types.ObjectId, ref: 'Guide', default: null },
  parentCategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
  guideTitle: { type: String, default: '' },
  occasion: { type: String, default: '' },
  eventDate: { type: String, default: '' },
  fitPreference: { type: String, default: 'Regular Fit' },
  reference: { type: String, default: '' },
  unit: { type: String, default: 'inches' },
  measurements: [{ _id: false, label: String, value: String, unit: String, stepIndex: Number }],
  members: [{
    _id: false,
    name: { type: String, default: '' },
    relation: { type: String, default: '' },
    garment: { type: String, default: '' },
    measurements: [{ _id: false, label: String, value: String }],
  }],
  notes: { type: String, default: '' },
  tailorNotes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['new', 'verified', 'in-progress', 'cutting', 'stitching', 'ready', 'completed'],
    default: 'new',
    index: true,
  },
}, opts));

export const ContactEnquiry = model('ContactEnquiry', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, default: '', trim: true },
  subject: { type: String, default: '', trim: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ['new', 'replied', 'archived'], default: 'new', index: true },
}, opts));

export const settingFields = [
  // studio details
  'storeName', 'tagline', 'about', 'address', 'phone', 'whatsapp', 'email', 'hours', 'mapUrl', 'instagram', 'facebook',
  // theme
  'colorPrimary', 'colorAccent', 'colorBg', 'colorText', 'colorDark', 'fontDisplay', 'fontBody', 'fontScript', 'heroOverlay',
  // images
  'heroImage', 'aboutImage', 'aboutHeroImage', 'coupleBg', 'contactImage',
  // hero
  'heroTitle', 'heroScript', 'heroSubtitle', 'heroBtn1', 'heroBtn1Href', 'heroBtn2', 'heroBtn2Href',
  // signature collections
  'signatureTitle', 'signatureSubtitle',
  // our creations banner
  'creationsBannerImage', 'creationsEyebrow', 'creationsTitle', 'creationsDescription',
  // creation tiles heading
  'coupleTitle',
  // about
  'aboutEyebrow', 'aboutTitle', 'aboutScript', 'aboutImageAlt', 'aboutBtnText', 'aboutBtnHref',
  'aboutHeroTitle', 'aboutStory', 'aboutCraftsmanshipTitle', 'aboutCraftsmanshipText',
  // contact
  'contactEyebrow', 'contactTitle', 'contactText', 'mapEmbed', 'directionsText', 'whatsappBtnText',
  // CTA band + navbar button
  'ctaTitle', 'ctaSub', 'bookText', 'bookHref', 'measurementOccasions',
  // footer
  'footerAbout', 'footerExploreTitle', 'footerContactTitle', 'footerCredit',
  // legacy / auxiliary fields
  'brideImage', 'groomImage', 'measureBg', 'tape', 'coupleSub', 'brideTitle', 'brideSub', 'brideTile',
  'groomTitle', 'groomSub', 'groomTile', 'measureTitle', 'measureText', 'measureBtn', 'visitTitle', 'waText',
];

export const Setting = model('Setting', new Schema({
  key: { type: String, default: 'main', unique: true },
  aboutActive: { type: Boolean, default: true },
  ...Object.fromEntries(settingFields.map((f) => [f, { type: String, default: '' }])),
  measurementOccasions: { type: [String], default: [] },
  steps: { type: [new Schema({ title: String, text: String }, { _id: false })], default: [] },
  coupleTiles: { type: [new Schema({ image: String, title: String, text: String, linkText: String, href: String, bgColor: String }, { _id: false })], default: [] },
  aboutGallery: {
    type: [new Schema({
      image: String,
      categoryId: String,
      categorySlug: String,
      categoryName: String,
      caption: String,
    }, { _id: false })],
    default: [],
  },
  gallery: { type: [String], default: [] },
  navLinks: { type: [new Schema({ label: String, href: String }, { _id: false })], default: [] },
  footerLinks: { type: [new Schema({ label: String, href: String }, { _id: false })], default: [] },
}, opts));
