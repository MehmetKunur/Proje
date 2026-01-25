import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const sampleDevices = [
  {
    name: 'ECG Monitor Pro-3000',
    modelNumber: 'ECG-3000-PRO',
    category: 'Monitoring',
    manufacturer: 'Medtronic',
    manufacturerCountry: 'USA',
    manufacturerWebsite: 'https://www.medtronic.com',
    description: 'Advanced ECG monitoring system for continuous cardiac monitoring in hospitals and clinics.',
    technicalSpecs: JSON.stringify({
      'Display': '12-inch color LCD',
      'Leads': '12-lead ECG',
      'Sampling Rate': '500 Hz',
      'Battery Life': '8 hours',
      'Weight': '5 kg',
      'Dimensions': '40cm x 30cm x 15cm'
    }),
    usageAreas: JSON.stringify([
      'Hospital ICU and cardiac care units',
      'Emergency departments',
      'Cardiac rehabilitation centers',
      'Ambulatory care facilities'
    ]),
    userProfiles: JSON.stringify(['Cardiologist', 'Nurse', 'Technician', 'Emergency Physician']),
    maintenanceIntervals: JSON.stringify({
      'Daily': 'Check display and leads for damage',
      'Weekly': 'Clean exterior surfaces',
      'Monthly': 'Calibration check',
      'Annually': 'Full service and certification'
    }),
    calibrationRequirements: JSON.stringify({
      'Frequency': 'Monthly',
      'Procedure': 'Use calibration signal generator',
      'Standard': 'IEC 60601-2-25'
    }),
    safetyWarnings: JSON.stringify([
      'Do not use near MRI machines',
      'Ensure proper grounding to prevent electrical hazards',
      'Do not expose to water or extreme temperatures',
      'Check electrode integrity before each use',
      'Defibrillation can damage the device - disconnect if defibrillation is needed'
    ]),
    commonIssues: JSON.stringify([
      {
        problem: 'No signal display',
        solution: 'Check electrode connections, ensure proper skin contact, verify power supply'
      },
      {
        problem: 'Baseline drift',
        solution: 'Replace electrodes, check for patient movement, verify lead placement'
      },
      {
        problem: 'Battery not charging',
        solution: 'Check power adapter, verify charging port connection, contact service'
      }
    ]),
    userManualUrl: 'https://example.com/manuals/ecg-3000-manual.pdf',
    trainingResourcesUrl: 'https://example.com/training/ecg-3000-training.html'
  },
  {
    name: 'Patient Monitor Vital-5000',
    modelNumber: 'VITAL-5000',
    category: 'Monitoring',
    manufacturer: 'Philips Healthcare',
    manufacturerCountry: 'Netherlands',
    manufacturerWebsite: 'https://www.philips.com/healthcare',
    description: 'Multi-parameter patient monitor for continuous vital signs monitoring including ECG, SpO2, BP, and temperature.',
    technicalSpecs: JSON.stringify({
      'Parameters': 'ECG, SpO2, NIBP, Temperature, Respiration',
      'Display': '15-inch TFT color LCD',
      'Recording': 'Internal memory for 48 hours',
      'Power': 'AC/Battery',
      'Battery Life': '4 hours',
      'Weight': '12 kg'
    }),
    usageAreas: JSON.stringify([
      'Hospital wards and ICU',
      'Operating rooms',
      'Recovery rooms',
      'Intensive care units'
    ]),
    userProfiles: JSON.stringify(['Nurse', 'Physician', 'Anesthesiologist', 'ICU Staff']),
    maintenanceIntervals: JSON.stringify({
      'Daily': 'Visual inspection, clean screen',
      'Weekly': 'Check all cables and sensors',
      'Quarterly': 'Battery test',
      'Annually': 'Full certification and service'
    }),
    calibrationRequirements: JSON.stringify({
      'Frequency': 'Quarterly',
      'Procedure': 'Use reference signals and calibration kit',
      'Standard': 'IEC 60601-1-2'
    }),
    safetyWarnings: JSON.stringify([
      'Do not use with pacemakers without proper precautions',
      'Keep away from electrosurgical equipment',
      'Ensure proper ventilation around device',
      'Do not block ventilation ports',
      'Use only approved accessories'
    ]),
    commonIssues: JSON.stringify([
      {
        problem: 'SpO2 reading unstable',
        solution: 'Check probe placement, ensure good perfusion, clean probe window'
      },
      {
        problem: 'NIBP measurement fails',
        solution: 'Check cuff size, verify cuff placement, ensure arm is at heart level'
      }
    ]),
    userManualUrl: 'https://example.com/manuals/vital-5000-manual.pdf',
    trainingResourcesUrl: 'https://example.com/training/vital-5000-training.html'
  },
  {
    name: 'Ultrasound System UltraView-8000',
    modelNumber: 'UV-8000',
    category: 'Imaging',
    manufacturer: 'GE Healthcare',
    manufacturerCountry: 'USA',
    manufacturerWebsite: 'https://www.gehealthcare.com',
    description: 'Portable ultrasound imaging system with advanced imaging modes for abdominal, cardiac, and vascular imaging.',
    technicalSpecs: JSON.stringify({
      'Transducers': '4 included (Convex, Linear, Phased Array, Endocavitary)',
      'Display': '17-inch HD monitor',
      'Imaging Modes': '2D, Doppler, M-mode, 3D/4D',
      'Frequency Range': '2-18 MHz',
      'Weight': '28 kg',
      'Power': 'AC only'
    }),
    usageAreas: JSON.stringify([
      'Radiology departments',
      'Obstetrics and gynecology',
      'Cardiology clinics',
      'Emergency departments',
      'Vascular imaging'
    ]),
    userProfiles: JSON.stringify(['Radiologist', 'Sonographer', 'Cardiologist', 'Obstetrician']),
    maintenanceIntervals: JSON.stringify({
      'Daily': 'Clean transducers and screen',
      'Weekly': 'Check all connections',
      'Monthly': 'Image quality assessment',
      'Annually': 'Full service and calibration'
    }),
    calibrationRequirements: JSON.stringify({
      'Frequency': 'Annually',
      'Procedure': 'Use phantom and quality assurance kit',
      'Standard': 'IEC 60601-2-37'
    }),
    safetyWarnings: JSON.stringify([
      'Do not expose transducers to extreme temperatures',
      'Use only approved gel for transducers',
      'Do not use in presence of flammable anesthetics',
      'Ensure proper grounding',
      'Thermal index should be monitored for obstetric use'
    ]),
    commonIssues: JSON.stringify([
      {
        problem: 'Poor image quality',
        solution: 'Clean transducer, apply adequate gel, check patient positioning'
      },
      {
        problem: 'Transducer not recognized',
        solution: 'Check transducer connection, restart system, verify transducer compatibility'
      }
    ]),
    userManualUrl: 'https://example.com/manuals/uv-8000-manual.pdf',
    trainingResourcesUrl: 'https://example.com/training/uv-8000-training.html'
  },
  {
    name: 'Blood Pressure Monitor BP-Precision-200',
    modelNumber: 'BP-200',
    category: 'Diagnostic',
    manufacturer: 'Omron',
    manufacturerCountry: 'Japan',
    manufacturerWebsite: 'https://www.omron.com',
    description: 'Automatic non-invasive blood pressure monitor for clinical and home use with high accuracy.',
    technicalSpecs: JSON.stringify({
      'Measurement Method': 'Oscillometric',
      'Cuff Sizes': 'Adult, Large Adult, Pediatric',
      'Display': '2.7-inch LCD',
      'Memory': '60 readings',
      'Accuracy': '±3 mmHg',
      'Power': 'AC adapter or 4 AA batteries'
    }),
    usageAreas: JSON.stringify([
      'Clinical examination rooms',
      'Hospital wards',
      'Home monitoring',
      'Screening programs',
      'Ambulatory care'
    ]),
    userProfiles: JSON.stringify(['Nurse', 'Physician', 'Patient', 'Health Technician']),
    maintenanceIntervals: JSON.stringify({
      'Daily': 'Visual inspection',
      'Monthly': 'Check cuff integrity',
      'Annually': 'Calibration and accuracy check'
    }),
    calibrationRequirements: JSON.stringify({
      'Frequency': 'Annually',
      'Procedure': 'Use mercury manometer reference',
      'Standard': 'AAMI SP10'
    }),
    safetyWarnings: JSON.stringify([
      'Do not apply cuff over IV lines or arteriovenous fistulas',
      'Avoid measurement on affected arm after stroke or surgery',
      'Do not use if cuff is damaged',
      'Ensure proper cuff size for accurate readings',
      'Do not use on infants'
    ]),
    commonIssues: JSON.stringify([
      {
        problem: 'Inconsistent readings',
        solution: 'Use correct cuff size, ensure arm is at heart level, rest before measurement'
      },
      {
        problem: 'Error message displayed',
        solution: 'Check cuff connection, remove air bubbles from cuff, restart device'
      }
    ]),
    userManualUrl: 'https://example.com/manuals/bp-200-manual.pdf',
    trainingResourcesUrl: 'https://example.com/training/bp-200-training.html'
  },
  {
    name: 'Pulse Oximeter SpO2-Pro-100',
    modelNumber: 'SPO2-100',
    category: 'Monitoring',
    manufacturer: 'Masimo',
    manufacturerCountry: 'USA',
    manufacturerWebsite: 'https://www.masimo.com',
    description: 'Handheld pulse oximeter with advanced signal processing for accurate SpO2 and heart rate measurement.',
    technicalSpecs: JSON.stringify({
      'SpO2 Range': '70-100%',
      'Accuracy': '±2% (70-100%)',
      'Heart Rate Range': '30-240 bpm',
      'Display': '1.3-inch OLED',
      'Battery Life': '30 hours',
      'Weight': '45 grams'
    }),
    usageAreas: JSON.stringify([
      'Emergency departments',
      'Hospital wards',
      'Ambulatory care',
      'Home monitoring',
      'Sports medicine'
    ]),
    userProfiles: JSON.stringify(['Nurse', 'Physician', 'Paramedic', 'Patient']),
    maintenanceIntervals: JSON.stringify({
      'Daily': 'Clean probe window',
      'Weekly': 'Check battery level',
      'Monthly': 'Accuracy verification',
      'Annually': 'Full calibration'
    }),
    calibrationRequirements: JSON.stringify({
      'Frequency': 'Annually',
      'Procedure': 'Use SpO2 calibration kit',
      'Standard': 'ISO 80601-2-61'
    }),
    safetyWarnings: JSON.stringify([
      'Do not use on patients with carbon monoxide poisoning',
      'Nail polish or artificial nails may affect readings',
      'Do not use on fingers with poor perfusion',
      'Avoid excessive probe pressure',
      'Do not expose to extreme temperatures'
    ]),
    commonIssues: JSON.stringify([
      {
        problem: 'Low signal quality',
        solution: 'Clean probe window, ensure good finger placement, check for nail polish'
      },
      {
        problem: 'No reading displayed',
        solution: 'Check battery, verify probe connection, ensure adequate perfusion'
      }
    ]),
    userManualUrl: 'https://example.com/manuals/spo2-100-manual.pdf',
    trainingResourcesUrl: 'https://example.com/training/spo2-100-training.html'
  }
];

async function seedDevices() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);

    for (const device of sampleDevices) {
      const query = `
        INSERT INTO devices (
          name, modelNumber, category, manufacturer, manufacturerCountry,
          manufacturerWebsite, description, technicalSpecs, usageAreas,
          userProfiles, maintenanceIntervals, calibrationRequirements,
          safetyWarnings, commonIssues, userManualUrl, trainingResourcesUrl
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        device.name,
        device.modelNumber,
        device.category,
        device.manufacturer,
        device.manufacturerCountry,
        device.manufacturerWebsite,
        device.description,
        device.technicalSpecs,
        device.usageAreas,
        device.userProfiles,
        device.maintenanceIntervals,
        device.calibrationRequirements,
        device.safetyWarnings,
        device.commonIssues,
        device.userManualUrl,
        device.trainingResourcesUrl
      ];

      await connection.execute(query, values);
      console.log(`✓ Added: ${device.name}`);
    }

    await connection.end();
    console.log('\n✓ Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDevices();
