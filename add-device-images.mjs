import mysql from 'mysql2/promise';
import { config } from 'dotenv';

config();

const pool = mysql.createPool({
  connectionLimit: 1,
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'biomedical_device_ai',
});

const deviceImages = [
  // Imaging
  { deviceName: 'MRI Scanner', imageUrl: 'https://via.placeholder.com/400x300?text=MRI+Scanner', category: 'Imaging' },
  { deviceName: 'CT Scanner', imageUrl: 'https://via.placeholder.com/400x300?text=CT+Scanner', category: 'Imaging' },
  { deviceName: 'Ultrasound Machine', imageUrl: 'https://via.placeholder.com/400x300?text=Ultrasound', category: 'Imaging' },
  { deviceName: 'X-Ray Machine', imageUrl: 'https://via.placeholder.com/400x300?text=X-Ray', category: 'Imaging' },
  { deviceName: 'PET Scanner', imageUrl: 'https://via.placeholder.com/400x300?text=PET+Scanner', category: 'Imaging' },
  
  // Monitoring
  { deviceName: 'Patient Monitor', imageUrl: 'https://via.placeholder.com/400x300?text=Patient+Monitor', category: 'Monitoring' },
  { deviceName: 'ECG Machine', imageUrl: 'https://via.placeholder.com/400x300?text=ECG+Machine', category: 'Monitoring' },
  { deviceName: 'Pulse Oximeter', imageUrl: 'https://via.placeholder.com/400x300?text=Pulse+Oximeter', category: 'Monitoring' },
  { deviceName: 'Blood Pressure Monitor', imageUrl: 'https://via.placeholder.com/400x300?text=BP+Monitor', category: 'Monitoring' },
  
  // Therapeutic
  { deviceName: 'Ventilator', imageUrl: 'https://via.placeholder.com/400x300?text=Ventilator', category: 'Therapeutic' },
  { deviceName: 'Dialysis Machine', imageUrl: 'https://via.placeholder.com/400x300?text=Dialysis', category: 'Therapeutic' },
  { deviceName: 'Infusion Pump', imageUrl: 'https://via.placeholder.com/400x300?text=Infusion+Pump', category: 'Therapeutic' },
  { deviceName: 'Anesthesia Machine', imageUrl: 'https://via.placeholder.com/400x300?text=Anesthesia', category: 'Therapeutic' },
  
  // Laboratory
  { deviceName: 'Microscope', imageUrl: 'https://via.placeholder.com/400x300?text=Microscope', category: 'Laboratory' },
  { deviceName: 'Centrifuge', imageUrl: 'https://via.placeholder.com/400x300?text=Centrifuge', category: 'Laboratory' },
  { deviceName: 'Incubator', imageUrl: 'https://via.placeholder.com/400x300?text=Incubator', category: 'Laboratory' },
  { deviceName: 'Spectrophotometer', imageUrl: 'https://via.placeholder.com/400x300?text=Spectrophotometer', category: 'Laboratory' },
  
  // Surgical
  { deviceName: 'Surgical Light', imageUrl: 'https://via.placeholder.com/400x300?text=Surgical+Light', category: 'Surgical' },
  { deviceName: 'Electrosurgical Unit', imageUrl: 'https://via.placeholder.com/400x300?text=ESU', category: 'Surgical' },
  { deviceName: 'Suction Machine', imageUrl: 'https://via.placeholder.com/400x300?text=Suction', category: 'Surgical' },
];

async function addImages() {
  const connection = await pool.getConnection();
  
  try {
    console.log('Adding device images...');
    
    for (const image of deviceImages) {
      // Find device by name
      const [devices] = await connection.query(
        'SELECT id FROM devices WHERE name LIKE ?',
        [`%${image.deviceName}%`]
      );
      
      if (devices.length > 0) {
        const deviceId = devices[0].id;
        
        // Update device with image URL
        await connection.query(
          'UPDATE devices SET imageUrl = ? WHERE id = ?',
          [image.imageUrl, deviceId]
        );
        
        console.log(`✓ Added image for ${image.deviceName}`);
      } else {
        console.log(`✗ Device not found: ${image.deviceName}`);
      }
    }
    
    console.log('\nImage addition completed!');
  } catch (error) {
    console.error('Error adding images:', error);
  } finally {
    await connection.release();
    await pool.end();
  }
}

addImages();
