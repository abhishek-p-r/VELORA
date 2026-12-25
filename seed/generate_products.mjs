// Generates 55 realistic Velora water purifier products across all 10 required categories.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const categorySpecs = {
  'RO Water Purifiers': [
    { name: 'Velora AquaShield Pro 12L RO+UV+UF', price: 14999, dealer: 10999, moq: 3, warranty: '2 Years Comprehensive + 1 Year Motor', tank: '12 Litres', stages: '8-Stage RO+UV+UF+TDS+Alkaline', tds: 'Up to 2500 ppm' },
    { name: 'Velora Glacier Edge Copper RO 10L', price: 16499, dealer: 11999, moq: 3, warranty: '2 Years Onsite Warranty', tank: '10 Litres (SS 304)', stages: '7-Stage RO+Copper+Mineral', tds: 'Up to 2000 ppm' },
    { name: 'Velora PureMax Under-Sink RO 8L', price: 18999, dealer: 13800, moq: 2, warranty: '2 Years Onsite Warranty', tank: '8L Hydro-Pneumatic', stages: '6-Stage RO+Post-Carbon', tds: 'Up to 2000 ppm' },
    { name: 'Velora CrystalFlow Alkaline RO 15L', price: 13499, dealer: 9899, moq: 3, warranty: '1 Year Comprehensive', tank: '15 Litres', stages: '7-Stage RO+Alkaline pH 8.5', tds: 'Up to 2200 ppm' },
    { name: 'Velora HydroSmart IoT RO+UV 10L', price: 21999, dealer: 16200, moq: 2, warranty: '3 Years Comprehensive', tank: '10 Litres', stages: '9-Stage Smart TDS + UV-C LED', tds: 'Up to 3000 ppm' },
    { name: 'Velora EcoPure Compact RO 7L', price: 10999, dealer: 7999, moq: 4, warranty: '1 Year Standard', tank: '7 Litres', stages: '5-Stage RO+UF', tds: 'Up to 1800 ppm' },
    { name: 'Velora Titan Commercial 50 LPH RO', price: 34999, dealer: 26500, moq: 1, warranty: '1 Year Commercial Onsite', tank: 'External Tank Compatible', stages: '6-Stage Dual Membrane RO', tds: 'Up to 3000 ppm' },
  ],
  'UV Water Purifiers': [
    { name: 'Velora UltraRay Wall-Mount UV+UF 8L', price: 8499, dealer: 6199, moq: 4, warranty: '1 Year Comprehensive', tank: '8 Litres', stages: '4-Stage Sediment+Carbon+UV+UF', tds: 'Up to 300 ppm' },
    { name: 'Velora Solaris Inline UV Purifier', price: 6999, dealer: 4999, moq: 5, warranty: '1 Year Onsite', tank: 'Flow-Through (No Tank)', stages: '3-Stage Dual Carbon + 11W UV', tds: 'Up to 250 ppm' },
    { name: 'Velora AquaBeam Copper UV+ 10L', price: 9999, dealer: 7299, moq: 4, warranty: '2 Years UV Chamber', tank: '10 Litres', stages: '5-Stage Copper+UV-C', tds: 'Up to 300 ppm' },
    { name: 'Velora PureLite UV LED Countertop', price: 7899, dealer: 5699, moq: 4, warranty: '1 Year Standard', tank: '6 Litres', stages: '4-Stage Carbon+UV-C LED', tds: 'Up to 250 ppm' },
    { name: 'Velora Commercial UV Sterilizer 250 LPH', price: 12499, dealer: 9100, moq: 2, warranty: '1 Year SS Body', tank: 'Inline SS-316 Chamber', stages: '2-Stage Pre-Filter + 36W UV', tds: 'Municipal Water' },
  ],
  'UF Water Purifiers': [
    { name: 'Velora ZeroPower Gravity UF 20L', price: 2999, dealer: 2099, moq: 6, warranty: '1 Year Warranty', tank: '20 Litres', stages: '3-Stage Sediment+Carbon+UF 0.01um', tds: 'Up to 350 ppm' },
    { name: 'Velora EcoDrop Non-Electric UF 14L', price: 3499, dealer: 2450, moq: 6, warranty: '1 Year Warranty', tank: '14 Litres', stages: '4-Stage UF + Mineral Beads', tds: 'Up to 350 ppm' },
    { name: 'Velora WallFlow Inline UF Purifier', price: 4299, dealer: 3099, moq: 5, warranty: '1 Year Standard', tank: 'Continuous Flow', stages: '3-Stage Hollow Fiber UF', tds: 'Up to 300 ppm' },
    { name: 'Velora PureWell Tabletop UF 12L', price: 3899, dealer: 2799, moq: 5, warranty: '1 Year Standard', tank: '12 Litres', stages: '4-Stage Sediment+Activated Carbon+UF', tds: 'Up to 300 ppm' },
    { name: 'Velora TrekSafe Portable UF Kit', price: 1999, dealer: 1399, moq: 10, warranty: '6 Months', tank: '1.5L Squeeze', stages: '2-Stage 0.01 Micron UF', tds: 'Freshwater' },
  ],
  'Water Dispensers': [
    { name: 'Velora ArcticHot Floor Standing Dispenser', price: 11499, dealer: 8499, moq: 2, warranty: '1 Year Compressor', tank: '3.2L Cold / 1.2L Hot', stages: 'Hot, Normal & Cold 3-Tap', tds: 'Compatible w/ 20L Jar' },
    { name: 'Velora FrostCabin Bottom-Load Dispenser', price: 14999, dealer: 11200, moq: 2, warranty: '1 Year Comprehensive', tank: '4L Cold / 1.5L Hot', stages: 'Concealed Bottom Bottle + Child Lock', tds: '20L Jar / Inline' },
    { name: 'Velora MiniChill Table-Top Dispenser', price: 7499, dealer: 5499, moq: 3, warranty: '1 Year Standard', tank: '2L Cold / 1L Hot', stages: 'Compact Dual Tap', tds: '20L Jar' },
    { name: 'Velora OfficePro Built-In RO Dispenser', price: 28999, dealer: 21900, moq: 1, warranty: '2 Years Onsite', tank: '18L SS Storage', stages: '6-Stage RO + Hot/Cold', tds: 'Up to 2000 ppm' },
    { name: 'Velora SteelCool 40L Institutional Cooler', price: 24999, dealer: 18900, moq: 1, warranty: '1 Year Compressor', tank: '40L SS-304', stages: '2-Faucet Heavy Duty Chiller', tds: 'Inline Connect' },
  ],
  'Water Pumps': [
    { name: 'Velora ForceJet 100 GPD RO Booster Pump', price: 2199, dealer: 1499, moq: 6, warranty: '1 Year Replacement', tank: '24V DC Copper Winding', stages: '125 PSI Max Pressure', tds: 'Universal RO' },
    { name: 'Velora TurboFlow 75 GPD Silent Booster Pump', price: 1899, dealer: 1299, moq: 8, warranty: '1 Year Replacement', tank: '24V DC Low Noise', stages: '100 PSI Working Pressure', tds: 'Domestic RO' },
    { name: 'Velora HeavyDuty 300 GPD Commercial Pump', price: 4999, dealer: 3599, moq: 3, warranty: '1 Year Motor', tank: '36V DC Diaphragm', stages: '130 PSI High Flow', tds: '25-50 LPH RO' },
    { name: 'Velora AquaLift 150 GPD Head Pump', price: 2799, dealer: 1999, moq: 5, warranty: '1 Year Warranty', tank: '24V DC Self-Priming', stages: '2.2 LPM Open Flow', tds: 'Domestic & Mini Comm.' },
    { name: 'Velora Submersible Dispenser Lift Pump', price: 899, dealer: 599, moq: 10, warranty: '6 Months', tank: '12V DC Food Grade', stages: 'Bottom-Load Dispenser Pump', tds: 'Pure Water' },
  ],
  'RO Membranes': [
    { name: 'Velora UltraThin 80 GPD High-TDS Membrane', price: 1499, dealer: 950, moq: 10, warranty: '6 Months Performance', tank: '1812 Standard Housing', stages: '97% Salt Rejection (0.0001um)', tds: 'Up to 2500 ppm' },
    { name: 'Velora CryoFlow 100 GPD TFC Membrane', price: 1799, dealer: 1150, moq: 10, warranty: '6 Months Performance', tank: '1812 Dry Packed', stages: '14-Layer Thin Film Composite', tds: 'Up to 3000 ppm' },
    { name: 'Velora PureCore 75 GPD Domestic Membrane', price: 1299, dealer: 820, moq: 12, warranty: '6 Months', tank: '1812 Universal Fit', stages: '96% TDS Rejection', tds: 'Up to 1800 ppm' },
    { name: 'Velora ProScale 400 GPD Commercial Membrane', price: 4499, dealer: 3100, moq: 4, warranty: '6 Months', tank: '3013 Commercial', stages: 'High-Recovery RO Element', tds: 'Up to 3000 ppm' },
    { name: 'Velora LowPressure 50 GPD Eco Membrane', price: 1149, dealer: 740, moq: 12, warranty: '6 Months', tank: '1812 Standard', stages: 'Operates at 50 PSI', tds: 'Up to 1200 ppm' },
  ],
  'Sediment Filters': [
    { name: 'Velora SpunMax 10" 5-Micron PP Sediment', price: 249, dealer: 135, moq: 25, warranty: 'Consumable', tank: '10" Standard Spun', stages: 'Melt-Blown Polypropylene', tds: 'Removes Rust, Sand, Silt' },
    { name: 'Velora Inline Sediment Cartridge (Push-Fit)', price: 399, dealer: 225, moq: 20, warranty: 'Consumable', tank: '10" Sealed Inline', stages: '1/4" Quick Connect', tds: '5 Micron Filtration' },
    { name: 'Velora Pleated Washable 20" Jumbo Sediment', price: 899, dealer: 580, moq: 10, warranty: 'Reusable Washable', tank: '20" Big Blue', stages: 'Pleated Polyester 10um', tds: 'Whole-House Pre-Stage' },
    { name: 'Velora Dual-Density 1-Micron Fine Sediment', price: 329, dealer: 185, moq: 20, warranty: 'Consumable', tank: '10" Standard', stages: 'Gradient Density PP', tds: 'Fine Turbidity Control' },
    { name: 'Velora High-Flow String Wound Cartridge', price: 449, dealer: 270, moq: 15, warranty: 'Consumable', tank: '10" Slim / Standard', stages: 'Heavy Silt & Mud Trap', tds: 'Borewell Water' },
  ],
  'Carbon Filters': [
    { name: 'Velora CocoShell CTO Carbon Block 10"', price: 449, dealer: 265, moq: 20, warranty: 'Consumable', tank: '10" Coconut Shell Carbon', stages: 'Chlorine, VOC & Odor Removal', tds: 'Iodine Value 1100+' },
    { name: 'Velora Inline Granular Activated Carbon (GAC)', price: 499, dealer: 290, moq: 20, warranty: 'Consumable', tank: '10" Inline Push-Fit', stages: 'Acid-Washed Coconut GAC', tds: 'Pre-RO Chlorine Shield' },
    { name: 'Velora Silver-Impregnated Post Carbon Filter', price: 549, dealer: 320, moq: 15, warranty: 'Consumable', tank: '8" Inline Post-RO', stages: 'Taste Enhancer + Bacteriostatic', tds: 'Post-Membrane Polish' },
    { name: 'Velora Alkaline + Mineral + Carbon 3-in-1', price: 799, dealer: 480, moq: 12, warranty: 'Consumable', tank: '10" Inline Cartridge', stages: 'pH Booster + Ca/Mg + Carbon', tds: 'pH 7.8 - 8.8' },
    { name: 'Velora Copper-Boost Active Carbon Cartridge', price: 849, dealer: 510, moq: 12, warranty: 'Consumable', tank: '10" Inline', stages: 'Infuses Pure Copper Ions', tds: 'Post-RO Stage' },
  ],
  'Pre-Filters': [
    { name: 'Velora ClearView 10" Transparent Pre-Filter Kit', price: 799, dealer: 499, moq: 10, warranty: '1 Year Housing', tank: '10" Polycarbonate Bowl', stages: 'Includes PP Spun + Spanner + 2 Elbows', tds: 'Universal External Pre-Filter' },
    { name: 'Velora HeavyGuard Anti-Scalant Pre-Filter', price: 999, dealer: 630, moq: 10, warranty: '1 Year Housing', tank: '10" Blue Housing', stages: 'Siliphos Anti-Scale + 5um Spun', tds: 'Hard Water > 800 ppm' },
    { name: 'Velora Iron-Out Borewell Pre-Filter System', price: 1499, dealer: 980, moq: 6, warranty: '1 Year Housing', tank: '10" Dual O-Ring', stages: 'Manganese Greensand + Sediment', tds: 'High Iron Removal' },
    { name: 'Velora Whole-Home 20" Jumbo Pre-Filter', price: 3299, dealer: 2299, moq: 4, warranty: '2 Years Housing', tank: '20" Big Blue w/ Brass Port', stages: '1" BSP Inlet + Pressure Relief', tds: 'Main Tank Line' },
    { name: 'Velora Spin-Down SS Mesh Pre-Filter 40um', price: 1699, dealer: 1120, moq: 5, warranty: '2 Years Valve', tank: 'SS-316 Reusable Mesh', stages: 'Flushable Drain Valve', tds: 'Zero Cartridge Replacement' },
  ],
  'Spare Parts': [
    { name: 'Velora 24V DC 2.5A SMPS Power Adapter', price: 549, dealer: 330, moq: 15, warranty: '6 Months', tank: 'Short-Circuit Protected', stages: 'Universal 24V RO Power Supply', tds: 'All Domestic RO' },
    { name: 'Velora 24V Brass Solenoid Valve (SV)', price: 399, dealer: 230, moq: 20, warranty: '6 Months', tank: '1/4" Quick Connect', stages: 'Zero-Leakage Auto Shutoff', tds: 'Universal RO' },
    { name: 'Velora Digital TDS + EC Water Tester Meter', price: 499, dealer: 290, moq: 15, warranty: '1 Year', tank: '0 - 9990 ppm Range', stages: 'ATC + Hold Button + Case', tds: 'Diagnostic Tool' },
    { name: 'Velora Food-Grade 1/4" LLDPE RO Pipe (10m)', price: 299, dealer: 160, moq: 25, warranty: 'Consumable', tank: 'NSF Certified Tubing', stages: 'High Burst Pressure 220 PSI', tds: 'Universal Fit' },
    { name: 'Velora UV Choke & 11W Philips-Spec UV Lamp Kit', price: 899, dealer: 560, moq: 10, warranty: '6 Months', tank: '254nm Germicidal UV-C', stages: 'Quartz Sleeve Compatible', tds: 'All UV Purifiers' },
    { name: 'Velora Tank Float Switch + Micro Sensor Kit', price: 279, dealer: 155, moq: 25, warranty: '6 Months', tank: 'Magnetic Reed Switch', stages: 'Auto Tank Full Cutoff', tds: 'Universal RO/UV' },
    { name: 'Velora Flow Restrictor FR-450 + Membrane Housing', price: 449, dealer: 265, moq: 15, warranty: '1 Year Housing', tank: 'Double O-Ring 1812', stages: 'With 3 QC Elbows', tds: 'RO Reject Control' },
    { name: 'Velora Quick-Connect Elbow & Tee Fitting Pack (15 pcs)', price: 349, dealer: 195, moq: 20, warranty: 'Standard', tank: '1/4" Food-Grade POM', stages: '5x Elbow, 5x Tee, 5x Straight', tds: 'Service Kit' },
  ],
};

// Curated reliable water-purifier / clean-water / industrial filtration imagery via Cloudinary-compatible / Unsplash public URLs
const categoryImageUrls = {
  'RO Water Purifiers': [
    'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1564419320461-6870880221ad?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80',
  ],
  'UV Water Purifiers': [
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  ],
  'UF Water Purifiers': [
    'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1564419320461-6870880221ad?auto=format&fit=crop&w=800&q=80',
  ],
  'Water Dispensers': [
    'https://images.unsplash.com/photo-1575485670541-824ff288aaf8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80',
  ],
  'Water Pumps': [
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80',
  ],
  'RO Membranes': [
    'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80',
  ],
  'Sediment Filters': [
    'https://images.unsplash.com/photo-1563906267088-b029e7101114?auto=format&fit=crop&w=800&q=80',
  ],
  'Carbon Filters': [
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80',
  ],
  'Pre-Filters': [
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
  ],
  'Spare Parts': [
    'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80',
  ],
};

const products = [];
let idx = 1;

for (const [category, items] of Object.entries(categorySpecs)) {
  const imgs = categoryImageUrls[category];
  items.forEach((item, i) => {
    const id = `calif-${String(idx).padStart(3, '0')}`;
    const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    products.push({
      id,
      sku: `CF-${catSlug.slice(0, 3).toUpperCase()}-${String(idx).padStart(3, '0')}`,
      name: item.name,
      category,
      description: `${item.name} engineered by Velora for crisp, mineral-balanced, bacteria-free drinking water. Features ${item.stages} architecture (${item.tank}) rated for ${item.tds}.`,
      imageUrl: imgs[i % imgs.length],
      customerPrice: item.price,
      dealerPrice: item.dealer,
      minOrderQty: item.moq,
      stock: 40 + ((idx * 7) % 160),
      warranty: item.warranty,
      featured: idx <= 6 || i === 0,
      isActive: true,
      specs: {
        capacity: item.tank,
        filtration: item.stages,
        tdsSupport: item.tds,
        brand: 'Velora',
        certification: 'ISO 9001 & NSF Grade Components',
      },
    });
    idx += 1;
  });
}

fs.writeFileSync(path.join(__dirname, 'products.json'), JSON.stringify(products, null, 2));
console.log(`Generated ${products.length} Velora products across ${Object.keys(categorySpecs).length} categories.`);

