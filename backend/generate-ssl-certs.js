//backend\generate-ssl-certs.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔐 Generating SSL Certificates for Development...\n');

// Create certs directory if it doesn't exist
const certsDir = path.join(__dirname, 'certs');
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir, { recursive: true });
  console.log('📁 Created certs directory');
}

// Check if OpenSSL is available
try {
  execSync('openssl version', { stdio: 'pipe' });
  console.log('✅ OpenSSL is available');
} catch (error) {
  console.error('❌ OpenSSL is not installed or not in PATH');
  console.error('Please install OpenSSL:');
  console.error('  Windows: Download from https://slproweb.com/products/Win32OpenSSL.html');
  console.error('  Or use Git Bash which includes OpenSSL');
  process.exit(1);
}

// Generate private key
console.log('🔑 Generating private key...');
try {
  execSync(`openssl genrsa -out "${path.join(certsDir, 'server.key')}" 2048`, { stdio: 'pipe' });
  console.log('✅ Private key generated');
} catch (error) {
  console.error('❌ Failed to generate private key:', error.message);
  process.exit(1);
}

// Generate certificate signing request
console.log('📝 Generating certificate signing request...');
try {
  const csrCommand = `openssl req -new -key "${path.join(certsDir, 'server.key')}" -out "${path.join(certsDir, 'server.csr')}" -subj "/C=US/ST=State/L=City/O=Organization/OU=OrgUnit/CN=localhost"`;
  execSync(csrCommand, { stdio: 'pipe' });
  console.log('✅ CSR generated');
} catch (error) {
  console.error('❌ Failed to generate CSR:', error.message);
  process.exit(1);
}

// Generate self-signed certificate
console.log('📜 Generating self-signed certificate...');
try {
  const certCommand = `openssl x509 -req -days 365 -in "${path.join(certsDir, 'server.csr')}" -signkey "${path.join(certsDir, 'server.key')}" -out "${path.join(certsDir, 'server.crt')}" -extensions v3_req -extfile <(echo "[v3_req]"; echo "subjectAltName=DNS:localhost,DNS:127.0.0.1,IP:127.0.0.1")`;
  execSync(certCommand, { stdio: 'pipe', shell: true });
  console.log('✅ Self-signed certificate generated');
} catch (error) {
  console.error('❌ Failed to generate certificate:', error.message);
  process.exit(1);
}

// Clean up CSR file
try {
  fs.unlinkSync(path.join(certsDir, 'server.csr'));
  console.log('🧹 Cleaned up CSR file');
} catch (error) {
  console.warn('⚠️  Could not clean up CSR file:', error.message);
}

console.log('\n🎉 SSL certificates generated successfully!');
console.log('📁 Location:', certsDir);
console.log('🔑 Private key: server.key');
console.log('📜 Certificate: server.crt');
console.log('\n⚠️  These are self-signed certificates for development only.');
console.log('   Browsers will show a security warning - this is normal for development.');
console.log('   Click "Advanced" and "Proceed to localhost" to continue.');