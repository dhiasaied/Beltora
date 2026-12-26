/**
 * The catalogue. Every product is a fictional, unbranded article made for this store.
 * `id` is also the key of its 3D model in src/models. The first colour is the default.
 * Prices are in euro cents. `kg` drives the delivery price.
 */
const p = (id, dept, name, price, kg, size, material, colours, line, words) =>
  ({ id, dept, name, price, kg, size, material, colours, line, words })

export const PRODUCTS = [
  p('headphones', 'sound', 'Over-ear headphones', 12900, 0.3, '18 × 20 × 8 cm', 'Aluminium, knitted fabric, memory foam',
    [['Bone', '#e9e1d2'], ['Petrol', '#17616b'], ['Tangerine', '#f0752b']],
    'Soft cushions, steel sliders and a headband that stays where you leave it.', 'audio music headset wireless ear'),
  p('camera', 'sound', 'Mirrorless camera', 54900, 0.6, '13 × 9 × 8 cm', 'Magnesium body, textured wrap, glass lens',
    [['Black', '#26282a'], ['Tan', '#a9683c'], ['Forest', '#33513f']],
    'Real dials on top, a fixed 35 mm lens in front and very little else in the way.', 'photo picture lens video'),
  p('radio', 'sound', 'Kitchen radio', 8900, 1.4, '30 × 19 × 12 cm', 'Beech, woven grille, brass',
    [['Marigold', '#efb02e'], ['Sage', '#8fa587'], ['Brick', '#c1492c']],
    'One dial for the station, one for the volume, and a handle to carry it outside.', 'speaker fm audio music portable'),
  p('reader', 'sound', 'Paper-screen reader', 13900, 0.2, '16 × 12 × 1 cm', 'Matt glass, recycled plastic, felt cover',
    [['Slate', '#3d4a52'], ['Clay', '#c9704a'], ['Moss', '#66764a']],
    'A quiet screen that reads like a page. The cover folds back into a stand.', 'ebook ereader tablet book reading'),

  p('moka', 'kitchen', 'Stovetop coffee pot', 3400, 0.7, '10 × 21 × 17 cm', 'Cast aluminium, heatproof handle',
    [['Aluminium', '#c9cdd0'], ['Red', '#c5321f'], ['Ink', '#22333c']],
    'Eight sides, six cups, and the sound that means the coffee is ready.', 'moka espresso coffee maker italian'),
  p('mixer', 'kitchen', 'Stand mixer', 27900, 7.8, '36 × 35 × 22 cm', 'Enamelled die-cast metal, steel bowl',
    [['Mint', '#a5d3c0'], ['Cream', '#efe3c6'], ['Cherry', '#b8232f']],
    'Heavy enough to stay put while it kneads. The 4.5 litre bowl twists off.', 'baking dough cake bread whisk'),
  p('casserole', 'kitchen', 'Enamel casserole', 11900, 5.1, '30 × 17 × 24 cm', 'Enamelled cast iron, brass knob',
    [['Brick', '#c94f2a'], ['Petrol', '#1b6670'], ['Marigold', '#eba92b']],
    'From hob to oven to the middle of the table without changing dishes.', 'pot pan dutch oven cooking stew'),
  p('kettle', 'kitchen', 'Gooseneck kettle', 6900, 0.9, '28 × 20 × 15 cm', 'Steel, walnut handle',
    [['Matt black', '#2b2d2e'], ['Steel', '#c4c8ca'], ['Bone', '#ece4d4']],
    'A narrow spout for a slow pour, whether it is filter coffee or tea.', 'tea water boil pour over'),

  p('books', 'desk', 'Three-novel set', 3900, 1.2, '15 × 11 × 22 cm', 'Clothbound, sewn pages',
    [['Harbour', '#1f5f74'], ['Orchard', '#7a8f3c'], ['Ember', '#c2452a']],
    'Three clothbound stories about a town, a train and a very long winter.', 'book reading fiction library'),
  p('lamp', 'desk', 'Spring-arm desk lamp', 7900, 1.9, '45 × 50 × 18 cm', 'Steel, brass joints',
    [['Tangerine', '#ee7527'], ['Petrol', '#17616b'], ['White', '#f0efe9']],
    'Push it, pull it, let go. The arm holds any position you give it.', 'light lighting office anglepoise'),
  p('typewriter', 'desk', 'Portable typewriter', 18900, 5.4, '33 × 24 × 32 cm', 'Steel shell, rubber platen, resin keys',
    [['Turquoise', '#4fa9a6'], ['Red', '#c43a2b'], ['Cream', '#e8dcc0']],
    'No notifications. It writes a letter, rings a bell and starts a new line.', 'writing letter retro keyboard'),
  p('clock', 'desk', 'Flip clock', 5900, 0.8, '21 × 12 × 9 cm', 'Moulded shell, printed flaps',
    [['Brick', '#cf4b2b'], ['Bone', '#ece4d4'], ['Black', '#2b2d2e']],
    'The minutes fall over with a small click. Runs on one battery.', 'time alarm retro'),

  p('train', 'toys', 'Wooden train', 3200, 0.9, '34 × 14 × 9 cm', 'Beech, water-based paint',
    [['Red', '#cf3a28'], ['Blue', '#2f74b5'], ['Green', '#4b8a4f']],
    'An engine, a wagon and a load of blocks. No batteries, no noise but yours.', 'toy kids child baby railway'),
  p('rings', 'toys', 'Stacking rings', 2400, 0.6, '14 × 22 × 14 cm', 'Beech, water-based paint',
    [['Bright', '#e2502d'], ['Soft', '#e8a798'], ['Sea', '#2b7f95']],
    'Six rings, one post, and a ball to finish. Any order is the right order.', 'toy kids child baby stack'),
  p('robot', 'toys', 'Tin robot', 4500, 0.5, '14 × 24 × 9 cm', 'Printed tin, steel key',
    [['Sky', '#6ba6cf'], ['Tangerine', '#ec7a35'], ['Tin', '#b9bfc2']],
    'Wind the key and he walks, slowly and with great confidence.', 'toy kids child wind up retro'),
  p('cube', 'toys', 'Puzzle cube', 1400, 0.1, '6 × 6 × 6 cm', 'Smooth-turning resin',
    [['Black', '#1f2224'], ['White', '#f1f1ec']],
    'Twenty-six pieces and one answer. It turns without catching.', 'toy game brain solve'),

  p('armchair', 'home', 'Lounge chair', 34900, 14.5, '74 × 80 × 76 cm', 'Oak, wool blend, foam',
    [['Moss', '#66793f'], ['Rust', '#b8542f'], ['Oat', '#d9cdb4']],
    'Low, wide and hard to get out of, which is the idea.', 'seat furniture sofa living room'),
  p('plant', 'home', 'Monstera in a pot', 4900, 4.2, '50 × 85 × 50 cm', 'Living plant, glazed ceramic',
    [['White pot', '#efece3'], ['Terracotta pot', '#c56f48'], ['Petrol pot', '#1b6670']],
    'Bright shade, water once a week, and it will do the rest.', 'green leaf houseplant garden'),
  p('wateringcan', 'home', 'Watering can', 3600, 0.8, '38 × 30 × 17 cm', 'Powder-coated steel, brass rose',
    [['Sage', '#7f9b76'], ['Marigold', '#efb02e'], ['Petrol', '#17616b']],
    'Three litres, well balanced, with a rose that rains instead of pours.', 'garden plants water gardening'),
  p('birdhouse', 'home', 'Nesting box', 2900, 1.3, '17 × 28 × 19 cm', 'Cedar, painted roof',
    [['Brick', '#c1492c'], ['Petrol', '#1b6670'], ['Sage', '#8fa587']],
    'The right size of door for a blue tit. The front opens once a year to clean.', 'garden bird wood outdoor'),

  p('basketball', 'outdoor', 'Basketball', 2900, 0.6, 'Size 7, 24 cm', 'Composite leather',
    [['Orange', '#d9692a'], ['Petrol', '#1b6670'], ['Bone', '#e6d9bf']],
    'Deep seams and a soft grip, for indoor floors and outdoor courts.', 'ball sport game court'),
  p('kettlebell', 'outdoor', 'Kettlebell, 12 kg', 4400, 12, '19 × 26 × 17 cm', 'Cast iron, powder coat',
    [['Yellow band', '#f2b92f'], ['Red band', '#cf3a28'], ['Blue band', '#2f74b5']],
    'One casting, a flat base and a handle wide enough for two hands.', 'weight gym fitness training sport'),
  p('skateboard', 'outdoor', 'Street skateboard', 7900, 2.3, '80 × 13 × 20 cm', 'Seven-ply maple, urethane wheels',
    [['Tangerine', '#ee7527'], ['Mint', '#9fd2bd'], ['Red', '#c9322a']],
    'Assembled and ready to ride. The deck pops, the wheels forgive.', 'skate deck board sport wheels'),
  p('lantern', 'outdoor', 'Camping lantern', 3900, 0.7, '13 × 26 × 13 cm', 'Steel, ribbed glass, LED',
    [['Forest', '#33584a'], ['Red', '#c43a2b'], ['Marigold', '#efb02e']],
    'Warm light for forty hours, and a handle that finds any branch.', 'light camp tent outdoor led')
]

export const productById = Object.fromEntries(PRODUCTS.map((x) => [x.id, x]))
export const productsOf = (dept) => PRODUCTS.filter((x) => x.dept === dept)
export const colourOf = (product, name) => product.colours.find((c) => c[0] === name) ?? product.colours[0]
export const thumb = (id, colour) => {
  const i = Math.max(0, productById[id].colours.findIndex((c) => c[0] === colour))
  return `./products/${id}-${i}.webp`
}
