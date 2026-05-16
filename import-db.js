const mysql = require('mysql');
const fs = require('fs');
const path = require('path');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
});

const sql = fs.readFileSync(path.join(__dirname, 'db_biblioteca.sql'), 'utf8');

connection.connect((err) => {
  if (err) {
    console.error('Error conectando a MySQL:', err);
    return;
  }
  console.log('✓ Conectado a MySQL');

  const statements = sql.split(';').filter(stmt => stmt.trim());

  let completed = 0;
  statements.forEach((statement, index) => {
    connection.query(statement, (err) => {
      if (err) {
        console.error(`Error en statement ${index + 1}:`, err.message);
      } else {
        console.log(`✓ Ejecutado statement ${index + 1}/${statements.length}`);
      }
      completed++;

      if (completed === statements.length) {
        console.log('\n✓✓✓ Base de datos importada exitosamente ✓✓✓');
        connection.end();
        process.exit(0);
      }
    });
  });
});
