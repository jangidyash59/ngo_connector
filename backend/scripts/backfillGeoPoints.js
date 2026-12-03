/**
 * One-time migration: fill location.geoPoint for users and needs that were
 * saved before geoPoint was populated automatically.
 *
 *   cd backend && npm run backfill:geo
 *
 * Safe to run more than once. It only touches documents whose geoPoint is
 * missing, wrong or out of date, and it never deletes documents or indexes.
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User, Need } from '../src/models/index.js';
import { toGeoPoint } from '../src/utils/helpers.js';

dotenv.config();

const sameCoords = (a, b) =>
  Array.isArray(a) && Array.isArray(b) && a.length === 2 && b.length === 2 &&
  a[0] === b[0] && a[1] === b[1];

const backfill = async (Model, label) => {
  let fixed = 0;
  let cleared = 0;

  // .lean() + raw collection updates: skip Mongoose hooks and validation, so
  // old documents with other missing fields are still fixed.
  const cursor = Model.find({}, { location: 1 }).lean().cursor();

  for await (const doc of cursor) {
    const point = toGeoPoint(doc.location?.coordinates);
    const current = doc.location?.geoPoint;

    if (point) {
      if (current?.type !== 'Point' || !sameCoords(current?.coordinates, point.coordinates)) {
        await Model.collection.updateOne(
          { _id: doc._id },
          { $set: { 'location.geoPoint': point } }
        );
        fixed++;
      }
    } else if (current !== undefined) {
      // No valid coordinates: remove the half-empty point so the 2dsphere
      // index doesn't reject future saves of this document.
      await Model.collection.updateOne(
        { _id: doc._id },
        { $unset: { 'location.geoPoint': '' } }
      );
      cleared++;
    }
  }

  console.log(`${label}: set geoPoint on ${fixed}, removed invalid geoPoint from ${cleared}`);
};

const run = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  await backfill(User, 'Users');
  await backfill(Need, 'Needs');

  // Create the 2dsphere indexes defined in the schemas if they don't exist yet.
  await User.createIndexes();
  await Need.createIndexes();

  await mongoose.disconnect();
  console.log('Done.');
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
