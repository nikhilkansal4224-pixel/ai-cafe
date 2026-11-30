const { execSync } = require('child_process');

console.log('⚡ Building Solaris Café Suite...');
['consumer', 'barista', 'admin'].forEach(dir => {
  console.log(`\n📦 Building ${dir}...`);
  execSync(`cd "${dir}" && node build-env.js`, { stdio: 'inherit' });
});
console.log('\n✓ All 3 projects built successfully.');
