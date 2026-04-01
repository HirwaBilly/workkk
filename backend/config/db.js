import mysql from 'mysql2';
import colors from '@colors/colors'

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'hospital_db'
});

db.connect((err) => {
    if(err){
        console.log(colors.red('Database connection failded: ', err));
        return;
    }

    console.log(colors.blue('Database Connected Successfully'))
})

export default db;