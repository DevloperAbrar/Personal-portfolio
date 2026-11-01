const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const opts = { timestamps: true };

const Contact = model(
  'Contact',
  new Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      email: { type: String, required: true, trim: true, maxlength: 150 },
      subject: { type: String, trim: true, maxlength: 150, default: '' },
      message: { type: String, required: true, trim: true, maxlength: 3000 },
      read: { type: Boolean, default: false },
    },
    opts
  )
);

const Achievement = model(
  'Achievement',
  new Schema(
    {
      title: { type: String, required: [true, 'Title is required'], trim: true },
      description: { type: String, default: '' },
      date: { type: String, default: '' },
      category: { type: String, default: 'Achievement' },
      order: { type: Number, default: 0 },
      image: { type: String, default: '' },
    },
    opts
  )
);

const Partner = model(
  'Partner',
  new Schema(
    {
      name: { type: String, required: [true, 'Name is required'], trim: true },
      description: { type: String, default: '' },
      url: { type: String, default: '' },
      kind: { type: String, enum: ['client', 'worked'], default: 'client' },
      sector: { type: String, default: '' },
      order: { type: Number, default: 0 },
      image: { type: String, default: '' },
    },
    opts
  )
);

const Testimonial = model(
  'Testimonial',
  new Schema(
    {
      name: { type: String, required: [true, 'Name is required'], trim: true },
      role: { type: String, default: '' },
      kind: { type: String, enum: ['client', 'mentor', 'industry'], default: 'client' },
      quote: { type: String, required: [true, 'Recommendation text is required'] },
      order: { type: Number, default: 0 },
      image: { type: String, default: '' },
    },
    opts
  )
);

const registry = {
  achievements: { model: Achievement, fields: ['title', 'description', 'date', 'category', 'order'] },
  partners: { model: Partner, fields: ['name', 'description', 'url', 'kind', 'sector', 'order'] },
  testimonials: { model: Testimonial, fields: ['name', 'role', 'quote', 'kind', 'order'] },
};

module.exports = { Contact, registry };