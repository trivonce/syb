import { createHash, createHmac } from 'crypto';

const BOT_TOKEN = '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11'; // Dummy token

function signData(data: Record<string, string | number>, token: string) {
    const dataCheckString = Object.keys(data)
      .sort()
      .filter((key) => data[key] !== undefined && data[key] !== null)
      .map((key) => `${key}=${data[key]}`)
      .join('\n');

    const secretKey = createHash('sha256')
      .update(token)
      .digest();

    return createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');
}

async function run() {
    // 1. Simulate frontend payload
    const payload = {
        id: '123456789',
        first_name: 'John',
        last_name: 'Doe',
        username: 'johndoe',
        photo_url: 'http://t.me/photo.jpg',
        auth_date: Math.floor(Date.now() / 1000),
    };

    // 2. Sign it
    const hash = signData(payload, BOT_TOKEN);
    const fullPayload = { ...payload, hash };

    console.log('Generated Payload:', fullPayload);

    // 3. Verify it (Simulating Backend Logic)
    const { hash: receivedHash, ...receivedData } = fullPayload;
    
    // Check implementation logic
     const dataCheckString = Object.keys(receivedData)
      .sort()
      .filter((key) => receivedData[key as keyof typeof receivedData] !== undefined && receivedData[key as keyof typeof receivedData] !== null)
      .map((key) => `${key}=${receivedData[key as keyof typeof receivedData]}`)
      .join('\n');

    const secretKey = createHash('sha256')
      .update(BOT_TOKEN)
      .digest();

    const calculatedHash = createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (calculatedHash === receivedHash) {
        console.log('✅ Hash Verification PASSED');
    } else {
        console.error('❌ Hash Verification FAILED');
        console.error('Expected:', receivedHash);
        console.error('Calculated:', calculatedHash);
        process.exit(1);
    }
}

run();
