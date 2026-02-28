const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const path = require('path');
const methodOverride = require('method-override');

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.set('view engine' , 'ejs');
app.set('views', path.join(__dirname, '/views'));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'delta_app',
    password: '1234567zx'
})

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
}

// home page
app.get('/', (req, res) => {
    let q = `SELECT count(*) from users`;
    try{
    connection.query(q, (err, result) => {
        if(err) throw err;
        let count = result[0]['count(*)'];
    res.render('home.ejs', { count });
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");

}
})

//show all users
app.get('/users', (req, res) => {
    let q = `SELECT * FROM users`;
    try{
    connection.query(q, (err, users) => {
        if(err) throw err;
    res.render('showusers.ejs', { users } );
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");

}
})

//edit user details
app.get('/user/:id/edit', (req, res) => {
    let { id } = req.params;
    let q = `SELECT * FROM users WHERE id = '${id}'`;
    try{
    connection.query(q, (err, result) => {
        if(err) throw err;
        let user = result[0];
    res.render('edit.ejs', { user } );
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");
}
});

//update user details
app.patch('/user/:id', (req, res) => {
    let { id } = req.params;
    let {password: formpass , username: newUsername} = req.body;
    let q = `SELECT * FROM users WHERE id = '${id}'`;
    try{
    connection.query(q, (err, result) => {
        if(err) throw err;
        let user = result[0];
        if(formpass != user.password){
            res.send("Incorrect password");
        }else{
            let q2 = `UPDATE users SET username = '${newUsername}' WHERE id = '${id}'`;
            connection.query(q2, (err, result) => {
                if (err) throw err;
                res.redirect('/users');
            }) 
        }
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");

}
})

//add new user details page
app.get('/users/new', (req, res) => {
    res.render('new.ejs');
});

// adding user in database
app.post('/user/new', (req, res) => {
    let { ID, username, email, password } = req.body;
    let q = `INSERT INTO users (Id, username, email, password) VALUES ('${ID}', '${username}', '${email}', '${password}')`;
    try{
    connection.query(q, (err, result) => {
        if(err) throw err;
    res.redirect('/users');
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");

}
});
//delete user
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM users WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error with DB");
  }
});
app.delete('/user/:id', (req, res) => {
    let { password } = req.body;
    let { id } = req.params;
    let q = `SELECT * FROM users WHERE id = '${id}'`;
        try{
    connection.query(q, (err, result) => {
        if(err) throw err;
        let user = result[0];
        if(password != user.password){
            res.send("Incorrect password and email");
        }else{
            let q2 = `DELETE FROM users WHERE id = '${id}'`;
            connection.query(q2, (err, result) => {
                if (err) throw err;
                else{
                console.log(result);
                console.log("deleted successfully");
                res.redirect('/users');
                }
            });
        }
    });
}catch(err){
    console.log(err);
    res.send("Error fetching in database");

}
});


app.listen(8080, () => {
    console.log('Server is running on port 8080');
});