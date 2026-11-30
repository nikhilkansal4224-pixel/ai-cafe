const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('⚡ Building Solaris Café Suite...');

['consumer', 'barista', 'admin'].forEach(dir => {
  const targetJsDir = path.join(__dirname, dir, 'frontend', 'assets', 'js');
  fs.mkdirSync(targetJsDir, { recursive: true });

  // Synchronize common libraries
  fs.copyFileSync(
    path.join(__dirname, 'common', 'libraries', 'portal-sync.js'),
    path.join(targetJsDir, 'portal-sync.js')
  );
  fs.copyFileSync(
    path.join(__dirname, 'common', 'libraries', 'supabase-client.js'),
    path.join(targetJsDir, 'supabase-client.js')
  );

  // Synchronize bridge
  const targetBridge = path.join(__dirname, dir, 'frontend', 'storage-bridge.html');
  fs.copyFileSync(
    path.join(__dirname, 'common', 'bridge', 'storage-bridge.html'),
    targetBridge
  );

  console.log(`\n📦 Building ${dir}...`);
  execSync(`cd "${dir}" && node build-env.js`, { stdio: 'inherit' });
});

console.log('\n✓ All 3 projects built and assets synchronized successfully.');
