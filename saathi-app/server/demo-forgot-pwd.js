const Database = require('better-sqlite3');
const path = require('path');

async function runDemo() {
  console.log('--- FORGOT PASSWORD AUTHENTICATION DEMO ---');
  const email = 'auth@example.com';
  
  console.log(`\n1. User submits "Forgot Password" form for ${email}...`);
  const res1 = await fetch('http://127.0.0.1:4000/api/auth/forgot-password', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  console.log('   Server Response:', await res1.json());

  console.log('\n2. Backend generates a 6-digit OTP and emails it via NodeMailer.');
  console.log('   (Simulating user checking inbox by reading OTP from the SQLite database...)');
  const db = new Database(path.join(__dirname, 'data', 'saathi.db'));
  const record = db.prepare('SELECT code FROM password_resets WHERE email = ? ORDER BY id DESC LIMIT 1').get(email);
  const otp = record.code;
  console.log(`   Intercepted OTP Code from mail: ${otp}`);

  console.log('\n3. User enters the OTP in the UI to verify it...');
  const res2 = await fetch('http://127.0.0.1:4000/api/auth/verify-reset-code', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code: otp })
  });
  console.log('   Server Response:', await res2.json());

  console.log('\n4. User submits their new password securely...');
  const res3 = await fetch('http://127.0.0.1:4000/api/auth/reset-password', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code: otp, newPassword: 'newsecurepassword123' })
  });
  console.log('   Server Response:', await res3.json());
  
  console.log('\n5. Attempting to sign in with the NEW password to prove the authentication works...');
  const res4 = await fetch('http://127.0.0.1:4000/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'newsecurepassword123' })
  });
  const data = await res4.json();
  console.log('   Login Successful! JWT Bearer Token received:', data.token.substring(0, 25) + '...');
}

runDemo().catch(console.error);
