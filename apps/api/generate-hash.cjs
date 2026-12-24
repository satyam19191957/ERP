const argon2 = require('argon2');
const readline = require('node:readline/promises');

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const password = await rl.question('Enter test password: ');

  const hash = await argon2.hash(password);

  console.log('\nGenerated password hash:\n');
  console.log(hash);

  rl.close();
}

main();