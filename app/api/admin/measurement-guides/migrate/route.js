import dbConnect from '@/lib/mongo';
import { Category, Guide } from '@/lib/models';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const initialFields = {
  men: ['Full Chest', 'Waist', 'Shoulder Width', 'Neck', 'Sleeve Length', 'Bicep', 'Wrist', 'Shirt Length', 'Hip', 'Trouser Waist', 'Trouser Hip', 'Thigh', 'Knee', 'Inseam', 'Outseam', 'Ankle', 'Blazer Length'],
  women: ['Bust', 'Upper Bust', 'Under Bust', 'Waist', 'High Hip', 'Full Hip', 'Shoulder Width', 'Front Neck Depth', 'Back Neck Depth', 'Sleeve Length', 'Upper Arm', 'Armhole', 'Wrist', 'Blouse Length', 'Kurti Length', 'Dress Length', 'Lehenga Waist', 'Lehenga Length', 'Thigh', 'Inseam', 'Outseam'],
  kids: ['Chest', 'Waist', 'Hip', 'Shoulder Width', 'Neck', 'Sleeve Length', 'Armhole', 'Upper Arm', 'Shirt Length', 'Frock Length', 'Pant Length', 'Trouser Waist', 'Thigh', 'Inseam', 'Outseam', 'Height'],
};

const measurementInstructions = {
  'Full Chest': 'Wrap the tape around the fullest part of the chest, under the arms, keeping it level across the back.',
  Bust: 'Measure around the fullest part of the bust with the tape level across the back.',
  'Upper Bust': 'Measure above the bust, just under the arms, keeping the tape level.',
  'Under Bust': 'Measure directly below the bust where the bra band rests.',
  Waist: 'Measure around the natural waist, usually the narrowest point of the torso.',
  'High Hip': 'Measure around the upper hip, about 7–10 cm below the natural waist.',
  'Full Hip': 'Measure around the fullest part of the hips and seat, keeping the tape level.',
  Hip: 'Measure around the fullest part of the hips and seat, keeping the tape level.',
  'Shoulder Width': 'Measure from one shoulder edge to the other across the back.',
  Neck: 'Measure around the base of the neck, leaving enough ease to fit one finger.',
  'Front Neck Depth': 'Measure from the shoulder-neck point down the front to the desired neckline depth.',
  'Back Neck Depth': 'Measure from the shoulder-neck point down the back to the desired neckline depth.',
  'Sleeve Length': 'Measure from the shoulder edge along a slightly bent arm to the wrist bone.',
  Bicep: 'Measure around the fullest part of the upper arm with the arm relaxed.',
  'Upper Arm': 'Measure around the fullest part of the upper arm with the arm relaxed.',
  Armhole: 'Measure around the shoulder and underarm joint without pulling the tape tight.',
  Wrist: 'Measure around the wrist bone, allowing the desired cuff ease.',
  'Shirt Length': 'Measure from the high shoulder point down to the desired shirt hem.',
  'Blouse Length': 'Measure from the high shoulder point down to the desired blouse hem.',
  'Kurti Length': 'Measure from the high shoulder point down to the desired kurti hem.',
  'Dress Length': 'Measure from the high shoulder point down to the desired dress hem.',
  'Frock Length': 'Measure from the high shoulder point down to the desired frock hem.',
  'Pant Length': 'Measure from the waist to the desired pant hem along the outside leg.',
  'Lehenga Length': 'Measure from the waist to the desired lehenga hem.',
  'Blazer Length': 'Measure from the high shoulder point down to the desired blazer hem.',
  'Trouser Waist': 'Measure around the waist where the trousers will sit.',
  'Lehenga Waist': 'Measure around the waist where the lehenga waistband will sit.',
  'Trouser Hip': 'Measure around the fullest part of the hips and seat.',
  Thigh: 'Measure around the fullest part of the upper thigh while standing naturally.',
  Knee: 'Measure around the knee at the point where the trousers will fit.',
  Inseam: 'Measure from the crotch down the inside leg to the desired hem.',
  Outseam: 'Measure from the waist down the outside leg to the desired hem.',
  Ankle: 'Measure around the ankle or desired trouser opening.',
  Height: 'Measure from the top of the head to the floor while standing straight.',
};

export async function POST() {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const categories = await Category.find({ parent: null, active: true }).lean();
    const categoryFor = (audience) => categories.find((item) =>
      [item.audience, item.slug, item.name].some((value) => String(value || '').toLowerCase() === audience)
    );
    const configuredCategories = Object.keys(initialFields).map((audience) => ({
      audience,
      category: categoryFor(audience),
    }));
    const missingCategories = configuredCategories.filter(({ category }) => !category).map(({ audience }) => audience);
    if (missingCategories.length) {
      return json({ error: `Create active Men, Women and Kids parent categories before initializing guides. Missing: ${missingCategories.join(', ')}.` }, 400);
    }
    const results = [];
    for (const { audience, category } of configuredCategories) {
      const labels = initialFields[audience];
      const steps = labels.map((label, displayOrder) => ({
        name: label,
        label,
        instruction: measurementInstructions[label] || `Measure ${label.toLowerCase()} with a soft tape, keeping it level and comfortably fitted without pulling tight.`,
        diagramKey: slugify(label).replace(/-/g, '_'),
        displayOrder,
        isRequired: true,
        isEnabled: true,
      }));
      let guide = await Guide.findOne({ parentCategory: category._id, templateVersion: 1 });
      const wasInitialized = Boolean(guide);
      if (!guide) guide = await Guide.findOne({ parentCategory: category._id }).sort({ active: -1, createdAt: 1 });
      if (!guide) {
        const slugBase = `${slugify(category.slug || category.name)}-full-body-guide`;
        let guideSlug = slugBase;
        let suffix = 1;
        while (await Guide.exists({ slug: guideSlug })) guideSlug = `${slugBase}-${++suffix}`;
        guide = await Guide.create({
          title: `${category.name} Full Body Guide`,
          slug: guideSlug,
          parentCategory: category._id,
          audience,
          unit: 'cm',
          description: `Full-body measurement guide for ${category.name}.`,
          steps,
          templateVersion: 1,
          active: true,
        });
      } else if (!wasInitialized) {
        guide.title = `${category.name} Full Body Guide`;
        guide.audience = audience;
        guide.unit = guide.unit || 'cm';
        guide.description = `Full-body measurement guide for ${category.name}.`;
        guide.steps = steps;
        guide.templateVersion = 1;
        guide.active = true;
        await guide.save();
      } else {
        guide.active = true;
        await guide.save();
      }
      await Guide.updateMany({ parentCategory: category._id, _id: { $ne: guide._id } }, { $set: { active: false } });
      results.push({ category: category.name, guideId: guide._id });
    }
    await Guide.updateMany({ parentCategory: null, audience: { $in: ['men', 'women', 'kids'] } }, { $set: { active: false } });
    return json({ ok: true, migrated: results, message: 'Legacy audience-only guides were deactivated. Customer submissions were not modified.' });
  } catch (e) { return fail(e); }
}
